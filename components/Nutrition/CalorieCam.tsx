
import React, { useState, useRef } from 'react';
import { analyzeMeal } from '../../services/geminiService';
import { Language } from '../../types';

interface Props {
  lang: Language;
}

const CalorieCam: React.FC<Props> = ({ lang }) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setImage(reader.result as string);
        processImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (base64: string) => {
    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeMeal(base64, lang);
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const t = {
    ar: {
      title: 'تحليل السعرات بالذكاء الاصطناعي',
      subtitle: 'صوري وجبتك لنخبركِ بمحتواها الصحي',
      camera: 'الكاميرا',
      gallery: 'الاستوديو',
      calories: 'السعرات الحرارية المقدرة',
      nutrients: 'المكونات الغذائية',
      dishTips: 'نصائح حول الطبق',
      alternative: 'البديل الصحي المقترح',
      analyzeAgain: 'تحليل وجبة أخرى',
      analyzing: 'جاري تحليل وجبتك بذكاء...',
      error: 'حدث خطأ في التحليل'
    },
    en: {
      title: 'AI Calorie Analysis',
      subtitle: 'Photo your meal for healthy insights',
      camera: 'Camera',
      gallery: 'Gallery',
      calories: 'Estimated Calories',
      nutrients: 'Nutrients',
      dishTips: 'Dish Insights',
      alternative: 'Healthy Alternative',
      analyzeAgain: 'Analyze another meal',
      analyzing: 'Smartly analyzing your meal...',
      error: 'Analysis error occurred'
    }
  }[lang];

  return (
    <div className="glass bg-white/95 p-6 rounded-[3rem] shadow-xl max-w-md mx-auto animate-fade-in border border-white pb-10 min-h-[500px]">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-black text-green-800 leading-tight">{t.title}</h2>
        <p className="text-green-600 font-bold text-[10px] uppercase tracking-widest">{t.subtitle}</p>
      </div>

      {!image ? (
        <div className="space-y-6">
          <div className="border-4 border-dashed border-green-100 rounded-[2.5rem] h-64 flex flex-col items-center justify-center bg-green-50/30 transition shadow-inner">
            <span className="text-6xl mb-4 animate-bounce">🥗</span>
            <p className="text-gray-400 text-xs font-bold uppercase">{lang === 'ar' ? 'بانتظار وجبتك' : 'Awaiting your meal'}</p>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={() => cameraInputRef.current?.click()}
              className="flex-1 py-4 bg-green-600 text-white rounded-2xl font-black shadow-lg hover:bg-green-700 transition active:scale-95 flex items-center justify-center gap-2"
            >
              <span>📸</span> {t.camera}
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-4 bg-white text-green-600 border-2 border-green-600 rounded-2xl font-black shadow-sm hover:bg-green-50 transition active:scale-95 flex items-center justify-center gap-2"
            >
              <span>🖼️</span> {t.gallery}
            </button>
          </div>

          <input type="file" accept="image/*" capture="environment" className="hidden" ref={cameraInputRef} onChange={handleCapture} />
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleCapture} />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="relative">
            <img src={image} alt="Meal" className="w-full h-56 object-cover rounded-[2.5rem] shadow-2xl border-4 border-white" />
            {loading && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm rounded-[2.5rem] flex flex-col items-center justify-center animate-fade-in">
                <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-green-800 font-black text-xs uppercase tracking-tighter">{t.analyzing}</p>
              </div>
            )}
          </div>
          
          {result && (
            <div className="space-y-4 animate-slide-up">
              <div className="p-5 bg-green-50 rounded-[2rem] border border-green-100 flex justify-between items-center shadow-inner">
                <span className="text-xs font-black text-green-800 uppercase">{t.calories}</span>
                <span className="text-3xl font-black text-green-600">{result.calories} <span className="text-xs">KCAL</span></span>
              </div>

              <div className="p-5 bg-white rounded-[2rem] border border-gray-100 shadow-sm space-y-3">
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  🦴 {t.nutrients}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.nutrients?.map((n: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-green-50 text-green-700 text-[10px] font-bold rounded-full border border-green-100">{n}</span>
                  ))}
                </div>
              </div>

              <div className="p-5 bg-blue-50/50 rounded-[2rem] border border-blue-100 shadow-sm space-y-3">
                <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                  💡 {t.dishTips}
                </h3>
                <ul className="space-y-1">
                  {result.dishTips?.map((tip: string, i: number) => (
                    <li key={i} className="text-[11px] text-gray-700 font-medium flex gap-2">
                      <span className="text-blue-400">•</span> {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 bg-gradient-to-br from-green-600 to-emerald-500 rounded-[2.5rem] text-white shadow-xl space-y-2">
                <h3 className="text-[10px] font-black uppercase opacity-80 tracking-widest">{t.alternative}</h3>
                <p className="text-sm font-bold leading-relaxed">✨ {result.healthyAlternative}</p>
              </div>

              <p className="text-[10px] text-gray-400 italic text-center px-4 leading-relaxed">
                "{result.advice}"
              </p>

              <button 
                onClick={() => { setImage(null); setResult(null); }}
                className="w-full py-4 text-green-600 font-black border-2 border-green-100 rounded-2xl hover:bg-green-50 transition active:scale-95"
              >
                {t.analyzeAgain}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CalorieCam;
