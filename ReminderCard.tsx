
import React from 'react';
import { Reminder } from '../types';

interface ReminderCardProps {
  reminder: Reminder;
  onToggle: (id: string) => void;
}

const ReminderCard: React.FC<ReminderCardProps> = ({ reminder, onToggle }) => {
  const getIcon = () => {
    switch (reminder.category) {
      case 'medication': return '💊';
      case 'water': return '💧';
      case 'walking': return '🚶‍♂️';
      case 'mood': return '😊';
      default: return '🔔';
    }
  };

  const getBgColor = () => {
    if (reminder.completed) return 'bg-green-50 border-green-200';
    switch (reminder.category) {
      case 'medication': return 'bg-rose-50 border-rose-100';
      case 'water': return 'bg-blue-50 border-blue-100';
      case 'walking': return 'bg-orange-50 border-orange-100';
      case 'mood': return 'bg-purple-50 border-purple-100';
      default: return 'bg-white border-gray-100';
    }
  };

  return (
    <div 
      onClick={() => onToggle(reminder.id)}
      className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-4 ${getBgColor()} shadow-sm hover:shadow-md active:scale-[0.98]`}
    >
      <div className="text-3xl bg-white w-14 h-14 flex items-center justify-center rounded-full shadow-inner">
        {getIcon()}
      </div>
      <div className="flex-1">
        <h3 className={`text-xl font-semibold ${reminder.completed ? 'text-green-700 line-through opacity-70' : 'text-gray-800'}`}>
          {reminder.title}
        </h3>
        <p className="text-gray-500 font-medium">{reminder.time}</p>
      </div>
      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${reminder.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
        {reminder.completed && (
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </div>
  );
};

export default ReminderCard;
