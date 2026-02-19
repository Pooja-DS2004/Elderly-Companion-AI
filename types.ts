
export interface Reminder {
  id: string;
  title: string;
  time: string;
  completed: boolean;
  category: 'medication' | 'water' | 'walking' | 'mood';
}

export interface TranscriptionEntry {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface AppState {
  reminders: Reminder[];
  isLiveActive: boolean;
  transcriptions: TranscriptionEntry[];
  lastWaterIntake: string | null;
}
