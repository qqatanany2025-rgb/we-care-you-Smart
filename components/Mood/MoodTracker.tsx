
import React, { useState } from 'react';
import { Language } from '../../types';
import { getQuickAdvice } from '../../services/geminiService';

const MoodTracker: React.FC<{ lang: Language }> = ({ lang }) => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [advice, setAdvice] = useState('');
  const [loading, setLoading] = useState(false);

  const moods = [
    { emoji: '😊', label: lang === 'ar' ? 'سعيد' : 'Happy', color: 'bg-yellow-100' },
    { emoji: '🤰', label: lang === 'ar' ? 'متحمس' : 'Excited', color: 'bg-pink-100' },
    { emoji: '😴', label: lang === 'ar' ? 'متعب' : 'Tired', color: 'bg-blue-100' },
    { emoji: '🥺', label: lang === 'ar' ? 'قلق' : 'Anxious', color: 'bg-purple-100' },
    { emoji: '😕', label: lang === 'ar' ? 'مرتبك' : 'Confused', color: 'bg-gray-100' },
  ];

  const handleMoodSelect = async (mood: string) => {
    setSelectedMood(mood);
    setLoading(true);
    try {
      const res = await getQuickAdvice(`I am a pregnant mother feeling ${mood} today. Give me a short comforting or encouraging message in ${lang === 'ar' ? 'Arabic' : 'English'}.`, lang);
      setAdvice(res || '');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass bg-white p-6 rounded-[2.5rem] shadow-xl border border-white max-w-md mx-auto animate-fade-in">
      <h2 className="text-xl font-black text-gray-800 mb-6 text-center">{lang === 'ar' ? 'تتبع المزاج' : 'Mood Tracker'}</h2>
      
      <div className="flex justify-between gap-2 mb-8">
        {moods.map(m => (
          <button 
            key={m.emoji}
            onClick={() => handleMoodSelect(m.label)}
            className={`flex-1 aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 transition-all ${selectedMood === m.label ? 'ring-4 ring-indigo-400 scale-110 shadow-lg' : 'opacity-60'} ${m.color}`}
          >
            <span className="text-2xl">{m.emoji}</span>
          </button>
        ))}
      </div>

      {loading && (
        <div className="text-center py-4 animate-pulse">
           <div className="h-4 bg-indigo-50 rounded w-3/4 mx-auto mb-2"></div>
           <div className="h-4 bg-indigo-50 rounded w-1/2 mx-auto"></div>
        </div>
      )}

      {advice && !loading && (
        <div className="p-6 bg-indigo-50 rounded-[2rem] border border-indigo-100 animate-slide-up">
          <p className="text-sm font-medium text-indigo-900 leading-relaxed italic text-center">"{advice}"</p>
        </div>
      )}
    </div>
  );
};

export default MoodTracker;
