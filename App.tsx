
import React, { useState, useEffect, useCallback } from 'react';
import { Reminder, TranscriptionEntry } from './types';
import { INITIAL_REMINDERS } from './constants';
import ReminderCard from './components/ReminderCard';
import AssistantInterface from './components/AssistantInterface';

const App: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('serenity-reminders');
    return saved ? JSON.parse(saved) : INITIAL_REMINDERS;
  });
  
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [transcriptions, setTranscriptions] = useState<TranscriptionEntry[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('serenity-reminders', JSON.stringify(reminders));
  }, [reminders]);

  const toggleReminder = (id: string) => {
    setReminders(prev => prev.map(r => 
      r.id === id ? { ...r, completed: !r.completed } : r
    ));
  };

  const addTranscription = useCallback((entry: TranscriptionEntry) => {
    setTranscriptions(prev => [entry, ...prev].slice(0, 10));
  }, []);

  const completedCount = reminders.filter(r => r.completed).length;

  return (
    <div className="min-h-screen flex flex-col max-w-2xl mx-auto bg-slate-50 shadow-xl overflow-hidden">
      {/* Header Section */}
      <header className="bg-white p-6 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Hello there!</h1>
          <p className="text-gray-500 font-medium">
            {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-blue-600">
            {currentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Welcome Section */}
        <section className="bg-blue-600 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl font-bold mb-3">Ready for a chat?</h2>
            <p className="text-blue-100 text-lg mb-6 max-w-[240px]">
              Serenity is here to keep you company and help with your day.
            </p>
            <button
              onClick={() => setIsAssistantOpen(true)}
              className="bg-white text-blue-600 px-8 py-4 rounded-2xl font-bold text-xl shadow-xl hover:bg-blue-50 transition-all active:scale-95"
            >
              Start Chatting 🗣️
            </button>
          </div>
          <div className="absolute right-[-20px] bottom-[-20px] text-[160px] opacity-20 select-none">
            👵
          </div>
        </section>

        {/* Daily Progress */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-bold text-gray-800">Today's Routine</h3>
            <span className="text-sm font-bold text-gray-500 bg-gray-200 px-3 py-1 rounded-full">
              {completedCount} / {reminders.length} Done
            </span>
          </div>
          
          <div className="space-y-4">
            {reminders.map(reminder => (
              <ReminderCard 
                key={reminder.id} 
                reminder={reminder} 
                onToggle={toggleReminder} 
              />
            ))}
          </div>
        </section>

        {/* Recent Conversation */}
        {transcriptions.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800 px-2">Recent Talk</h3>
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-4">
              {transcriptions.map((t, i) => (
                <div key={i} className={`flex ${t.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl ${
                    t.role === 'user' 
                      ? 'bg-blue-50 text-blue-800 rounded-tr-none' 
                      : 'bg-gray-50 text-gray-800 rounded-tl-none border border-gray-100'
                  }`}>
                    <p className="text-lg leading-relaxed">{t.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Emergency Info */}
        <section className="pt-4">
          <button 
            onClick={() => alert("This button would trigger a call to your designated Emergency Contact or 911 in a real app.")}
            className="w-full bg-rose-50 text-rose-600 border-2 border-rose-100 p-6 rounded-3xl font-bold text-xl flex items-center justify-center gap-3 hover:bg-rose-100 transition-all"
          >
            <span>🚨</span> Emergency Contact
          </button>
        </section>

        <div className="h-4" />
      </main>

      {/* Assistant Modal Overlay */}
      {isAssistantOpen && (
        <AssistantInterface 
          onClose={() => setIsAssistantOpen(false)} 
          addTranscription={addTranscription}
        />
      )}
    </div>
  );
};

export default App;
