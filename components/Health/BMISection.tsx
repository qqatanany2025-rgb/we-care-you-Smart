
import React, { useState } from 'react';
import { HealthStats, Language } from '../../types';
import { TRANSLATIONS } from '../../constants';

interface Props {
  lang: Language;
}

const BMISection: React.FC<Props> = ({ lang }) => {
  const [stats, setStats] = useState<HealthStats>({ age: 25, weight: 70, height: 170, gender: 'female' });
  const [result, setResult] = useState<number | null>(null);

  const calculate = () => {
    const bmi = stats.weight / ((stats.height / 100) ** 2);
    setResult(parseFloat(bmi.toFixed(1)));
  };

  const getStatus = (bmi: number) => {
    if (bmi < 18.5) return lang === 'ar' ? 'نقص وزن' : 'Underweight';
    if (bmi < 25) return lang === 'ar' ? 'وزن مثالي' : 'Normal';
    if (bmi < 30) return lang === 'ar' ? 'زيادة وزن' : 'Overweight';
    return lang === 'ar' ? 'سمنة' : 'Obese';
  };

  const t = TRANSLATIONS[lang];

  return (
    <div className="glass bg-white/90 p-6 rounded-3xl shadow-xl max-w-md mx-auto animate-fade-in border border-indigo-50">
      <h2 className="text-2xl font-bold mb-6 text-indigo-800 text-center">{t.bmi_calc}</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{lang === 'ar' ? 'العمر' : 'Age'}</label>
          <input 
            type="number" 
            value={stats.age} 
            onChange={e => setStats({...stats, age: Number(e.target.value)})}
            className="w-full p-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-400 outline-none transition"
          />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">{lang === 'ar' ? 'الوزن (كجم)' : 'Weight (kg)'}</label>
            <input 
              type="number" 
              value={stats.weight} 
              onChange={e => setStats({...stats, weight: Number(e.target.value)})}
              className="w-full p-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-400 outline-none transition"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">{lang === 'ar' ? 'الطول (سم)' : 'Height (cm)'}</label>
            <input 
              type="number" 
              value={stats.height} 
              onChange={e => setStats({...stats, height: Number(e.target.value)})}
              className="w-full p-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-400 outline-none transition"
            />
          </div>
        </div>
        
        <button 
          onClick={calculate}
          className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg active:scale-95"
        >
          {lang === 'ar' ? 'احسب الآن' : 'Calculate'}
        </button>

        {result && (
          <div className="mt-6 p-4 bg-indigo-50 rounded-2xl border border-indigo-100 text-center animate-slide-up">
            <p className="text-gray-600 text-sm font-medium">{lang === 'ar' ? 'مؤشر كتلة الجسم:' : 'Your BMI:'}</p>
            <p className="text-4xl font-black text-indigo-600 my-1">{result}</p>
            <p className="font-bold text-indigo-800">{getStatus(result)}</p>
            <p className="text-xs text-gray-500 mt-2">
              {lang === 'ar' ? 'الوزن المثالي لطولك هو تقريباً ' : 'Ideal weight for your height is ~'}
              {Math.round(22 * ((stats.height / 100) ** 2))} كجم
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BMISection;
