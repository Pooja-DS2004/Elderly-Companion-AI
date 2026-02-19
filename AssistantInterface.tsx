
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { SYSTEM_PROMPT } from '../constants';
import { encode, decode, decodeAudioData } from '../services/audio';
import { TranscriptionEntry } from '../types';

interface AssistantInterfaceProps {
  onClose: () => void;
  addTranscription: (entry: TranscriptionEntry) => void;
}

const AssistantInterface: React.FC<AssistantInterfaceProps> = ({ onClose, addTranscription }) => {
  const [isConnecting, setIsConnecting] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  const currentInputTransRef = useRef('');
  const currentOutputTransRef = useRef('');

  const cleanup = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close?.();
    }
    activeSourcesRef.current.forEach(source => source.stop());
    activeSourcesRef.current.clear();
    if (audioContextRef.current) audioContextRef.current.close();
    if (outputAudioContextRef.current) outputAudioContextRef.current.close();
  }, []);

  useEffect(() => {
    const initSession = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        const sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-12-2025',
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
            systemInstruction: SYSTEM_PROMPT,
            inputAudioTranscription: {},
            outputAudioTranscription: {},
          },
          callbacks: {
            onopen: () => {
              setIsConnecting(false);
              const source = audioContextRef.current!.createMediaStreamSource(stream);
              const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
              
              scriptProcessor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const l = inputData.length;
                const int16 = new Int16Array(l);
                for (let i = 0; i < l; i++) {
                  int16[i] = inputData[i] * 32768;
                }
                const pcmBlob: Blob = {
                  data: encode(new Uint8Array(int16.buffer)),
                  mimeType: 'audio/pcm;rate=16000',
                };
                sessionPromise.then(session => {
                  session.sendRealtimeInput({ media: pcmBlob });
                });
              };
              
              source.connect(scriptProcessor);
              scriptProcessor.connect(audioContextRef.current!.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
              // Handle Transcriptions
              if (message.serverContent?.inputTranscription) {
                currentInputTransRef.current += message.serverContent.inputTranscription.text;
              }
              if (message.serverContent?.outputTranscription) {
                currentOutputTransRef.current += message.serverContent.outputTranscription.text;
                setIsSpeaking(true);
              }

              if (message.serverContent?.turnComplete) {
                if (currentInputTransRef.current) {
                  addTranscription({ role: 'user', text: currentInputTransRef.current, timestamp: Date.now() });
                  currentInputTransRef.current = '';
                }
                if (currentOutputTransRef.current) {
                  addTranscription({ role: 'assistant', text: currentOutputTransRef.current, timestamp: Date.now() });
                  currentOutputTransRef.current = '';
                }
                setIsSpeaking(false);
              }

              // Handle Audio Output
              const audioBase64 = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (audioBase64 && outputAudioContextRef.current) {
                const ctx = outputAudioContextRef.current;
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                
                const buffer = await decodeAudioData(decode(audioBase64), ctx, 24000, 1);
                const source = ctx.createBufferSource();
                source.buffer = buffer;
                source.connect(ctx.destination);
                
                source.onended = () => {
                  activeSourcesRef.current.delete(source);
                };
                
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += buffer.duration;
                activeSourcesRef.current.add(source);
              }

              if (message.serverContent?.interrupted) {
                activeSourcesRef.current.forEach(s => s.stop());
                activeSourcesRef.current.clear();
                nextStartTimeRef.current = 0;
                setIsSpeaking(false);
              }
            },
            onerror: (e) => {
              console.error('Gemini Live Error:', e);
              setError("Oh dear, I had a little trouble connecting. Shall we try again?");
            },
            onclose: () => {
              console.log('Session closed');
            }
          }
        });

        sessionRef.current = await sessionPromise;
      } catch (err) {
        console.error('Initialization Error:', err);
        setError("I couldn't start my voice just yet. Please make sure your microphone is ready.");
      }
    };

    initSession();
    return cleanup;
  }, [addTranscription, cleanup]);

  return (
    <div className="fixed inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="relative">
          <div className={`w-40 h-40 mx-auto rounded-full bg-blue-100 flex items-center justify-center transition-all duration-500 ${isSpeaking ? 'scale-110 shadow-2xl shadow-blue-200' : 'scale-100 shadow-lg'}`}>
            <span className="text-6xl">👵</span>
            {isSpeaking && (
              <div className="absolute inset-0 rounded-full border-4 border-blue-400 animate-ping opacity-25" />
            )}
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {isConnecting ? 'Waking up Serenity...' : 'Listening to you...'}
          </h2>
          <p className="text-lg text-gray-600">
            {isSpeaking ? 'Serenity is speaking' : 'Go ahead, tell me about your day'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100">
            {error}
          </div>
        )}

        <div className="flex gap-4 justify-center">
          <button
            onClick={onClose}
            className="px-8 py-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-2xl transition-all text-xl"
          >
            Goodbye for now
          </button>
        </div>

        <p className="text-sm text-gray-400 italic">
          Tip: You can talk to me just like a friend. I'm here to listen.
        </p>
      </div>
    </div>
  );
};

export default AssistantInterface;
