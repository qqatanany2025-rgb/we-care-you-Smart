
import React, { useState, useEffect } from 'react';
import { Language } from '../../types';
import { getQuickAdvice } from '../../services/geminiService';

const MedicalTips: React.FC<{ lang: Language }> = ({ lang }) => {
  const [tips, setTips] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTips = async () => {
      try {
        const res = await getQuickAdvice("Give me 3 bulleted short medical tips for a healthy pregnancy. Keep them scientifically accurate but easy to understand.", lang);
        if (res) {
          setTips(res.split('\n').filter(line => line.trim().length > 5));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchTips();
  }, [lang]);

  return (
    <div className="glass bg-white p-6 rounded-[2.5rem] shadow-xl border border-white max-w-md mx-auto animate-fade-in">
      <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
         <span className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center text-xl">❓</span>
         {lang === 'ar' ? 'نصائح طبية' : 'Medical Tips'}
      </h2>
      
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-50 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : (
        <div className="space-y-3">
          {tips.map((tip, i) => (
            <div key={i} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex gap-3 shadow-sm">
               <span className="text-indigo-400 font-black">0{i+1}</span>
               <p className="text-xs text-gray-700 font-medium leading-relaxed">{tip.replace(/^[*-]\s*/, '')}</p>
            </div>
          ))}
        </div>
      )}
      
      <p className="text-[9px] text-gray-400 mt-6 text-center italic">
        {lang === 'ar' ? '* هذه المعلومات طبية عامة، لا تغني عن استشارة الطبيب المختص' : '* General information only, not a substitute for professional medical advice.'}
      </p>
    </div>
  );
};

export default MedicalTips;
