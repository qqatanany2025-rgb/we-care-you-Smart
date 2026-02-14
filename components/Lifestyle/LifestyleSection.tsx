
import React, { useState } from 'react';
import { Language, User } from '../../types';
import { getQuickAdvice, generateVisual, getGroundingData } from '../../services/geminiService';

interface Props {
  lang: Language;
  user?: User | null;
}

type SubTab = 'menu' | 'marriage' | 'jokes' | 'horoscope' | 'exercise' | 'cooking' | 'intimacy' | 'weather';

const LifestyleSection: React.FC<Props> = ({ lang, user }) => {
  const [activeTab, setActiveTab] = useState<SubTab>('menu');
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [urls, setUrls] = useState<string[]>([]);

  const fetchContentWithImage = async (topic: string, imgSearchTerm: string) => {
    setLoading(true);
    setContent('');
    setUrls([]);
    setGeneratedImg(null);
    try {
      // 1. Fetch Text Advice
      const prompt = `Provide 3 short, helpful and engaging ${topic}. Language: ${lang === 'ar' ? 'Arabic' : 'English'}. Format clearly with emojis.`;
      const res = await getQuickAdvice(prompt, lang);
      setContent(res || '');

      // 2. Generate Supporting Image
      const imgPrompt = `Artistic, high-quality, family-friendly illustration of: ${imgSearchTerm}. Soft lighting, clean aesthetic, pastel colors, white background.`;
      const img = await generateVisual(imgPrompt, '1K', '16:9');
      setGeneratedImg(img);
    } catch (err) { 
      console.error(err);
      setContent(lang === 'ar' ? 'عذراً، حدث خطأ أثناء جلب البيانات.' : 'Sorry, an error occurred while fetching data.');
    } finally { 
      setLoading(false); 
    }
  };

  const fetchWeather = async () => {
    setLoading(true);
    setContent('');
    setUrls([]);
    setGeneratedImg(null);
    try {
      const query = `What is the current weather in ${user?.countryCode || 'the world'} today? Provide a short summary and health advice for pregnant women based on this weather. Language: ${lang === 'ar' ? 'Arabic' : 'English'}.`;
      const data = await getGroundingData(query);
      setContent(data.text || '');
      setUrls(data.urls || []);
      
      const imgPrompt = `Weather artistic icon representation for ${user?.countryCode || 'sunny day'}, soft 3D style, clean background.`;
      const img = await generateVisual(imgPrompt);
      setGeneratedImg(img);
    } catch (err) {
      console.error(err);
      setContent(lang === 'ar' ? 'عذراً، تعذر جلب معلومات الطقس.' : 'Sorry, could not fetch weather info.');
    } finally {
      setLoading(false);
    }
  };

  const t = {
    ar: {
      title: 'نمط الحياة والترفيه',
      subtitle: 'نحن نهتم بابتسامتك وراحتك',
      intimacyTitle: 'الثقافة الزوجية',
      intimacySub: 'نصائح وأوضاع آمنة للحمل',
      marriage: 'نصائح زوجية',
      jokes: 'فرفشة ونكت',
      horoscope: 'برجك اليوم',
      cooking: 'مطبخ الذكاء',
      exercise: 'رياضة الحمل',
      weather: 'حالة الطقس',
      getAdvice: 'احصلي على نصيحة',
      getJokes: 'اضحك معنا',
      getHoroscope: 'استكشف برجك',
      getRecipe: 'وصفة اليوم',
      getExercise: 'تمارين آمنة',
      getWeather: 'تحديث الطقس',
      back: 'رجوع',
      intimacyGuide: 'دليل العلاقة الحميمة الآمنة',
      intimacyDesc: 'نصائح فنية وتصويرية للأوضاع الآمنة خلال فترة الحمل وبداية الزواج.',
      viewPositions: 'رؤية أوضاع الحمل',
      romanceTips: 'نصائح رومانسية',
      sources: 'المصادر:'
    },
    en: {
      title: 'Lifestyle & Fun',
      subtitle: 'We care about your smile and comfort',
      intimacyTitle: 'Marriage Intimacy',
      intimacySub: 'Safe pregnancy positions & tips',
      marriage: 'Marriage Tips',
      jokes: 'Jokes & Fun',
      horoscope: 'Horoscope',
      cooking: 'Smart Kitchen',
      exercise: 'Pregnancy Exercise',
      weather: 'Weather Info',
      getAdvice: 'Get Advice',
      getJokes: 'Laugh with Us',
      getHoroscope: 'Check Horoscope',
      getRecipe: 'Daily Recipe',
      getExercise: 'Safe Exercises',
      getWeather: 'Update Weather',
      back: 'Back',
      intimacyGuide: 'Safe Intimacy Guide',
      intimacyDesc: 'Artistic guidance for safe positions during pregnancy and early marriage.',
      viewPositions: 'Pregnancy Positions',
      romanceTips: 'Romance Tips',
      sources: 'Sources:'
    }
  }[lang];

  return (
    <div className="glass bg-white/95 p-6 rounded-[3rem] shadow-xl max-w-md mx-auto min-h-[600px] border border-gray-100 animate-fade-in pb-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-800 leading-tight">{t.title}</h2>
          <p className="text-indigo-600 font-bold text-[10px] uppercase tracking-widest">{t.subtitle}</p>
        </div>
        {activeTab !== 'menu' && (
          <button 
            onClick={() => { setActiveTab('menu'); setContent(''); setGeneratedImg(null); setUrls([]); }} 
            className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 font-bold hover:bg-indigo-100 transition"
          >
            ✕
          </button>
        )}
      </div>

      {activeTab === 'menu' && (
        <div className="grid grid-cols-2 gap-3 animate-fade-in">
          <button 
            onClick={() => setActiveTab('intimacy')} 
            className="col-span-2 p-6 bg-pink-50 rounded-[2.5rem] flex items-center justify-between border border-pink-100 shadow-sm hover:shadow-md transition group"
          >
            <div className="text-start">
              <span className="block font-black text-pink-800 text-lg group-hover:scale-105 transition-transform">{t.intimacyTitle}</span>
              <span className="text-[10px] text-pink-400 font-bold uppercase">{t.intimacySub}</span>
            </div>
            <span className="text-4xl animate-pulse">🤰❤️</span>
          </button>
          
          <button onClick={() => setActiveTab('marriage')} className="p-5 bg-rose-50 rounded-[2.5rem] flex flex-col items-center gap-2 border border-rose-100 hover:scale-105 transition shadow-sm">
            <span className="text-3xl">💑</span>
            <span className="text-xs font-bold text-rose-800">{t.marriage}</span>
          </button>
          
          <button onClick={() => setActiveTab('jokes')} className="p-5 bg-yellow-50 rounded-[2.5rem] flex flex-col items-center gap-2 border border-yellow-100 hover:scale-105 transition shadow-sm">
            <span className="text-3xl">😂</span>
            <span className="text-xs font-bold text-yellow-800">{t.jokes}</span>
          </button>

          <button onClick={() => setActiveTab('horoscope')} className="p-5 bg-purple-50 rounded-[2.5rem] flex flex-col items-center gap-2 border border-purple-100 hover:scale-105 transition shadow-sm">
            <span className="text-3xl">✨</span>
            <span className="text-xs font-bold text-purple-800">{t.horoscope}</span>
          </button>

          <button onClick={() => setActiveTab('weather')} className="p-5 bg-blue-50 rounded-[2.5rem] flex flex-col items-center gap-2 border border-blue-100 hover:scale-105 transition shadow-sm">
            <span className="text-3xl">🌦️</span>
            <span className="text-xs font-bold text-blue-800">{t.weather}</span>
          </button>

          <button onClick={() => setActiveTab('cooking')} className="p-5 bg-orange-50 rounded-[2.5rem] flex flex-col items-center gap-2 border border-orange-100 hover:scale-105 transition shadow-sm">
            <span className="text-3xl">🍳</span>
            <span className="text-xs font-bold text-orange-800">{t.cooking}</span>
          </button>

          <button onClick={() => setActiveTab('exercise')} className="p-5 bg-teal-50 rounded-[2.5rem] flex flex-col items-center gap-2 border border-teal-100 hover:scale-105 transition shadow-sm">
            <span className="text-3xl">🧘‍♀️</span>
            <span className="text-xs font-bold text-teal-800">{t.exercise}</span>
          </button>
        </div>
      )}

      {/* Content View Sections */}
      {activeTab !== 'menu' && (
        <div className="space-y-6 animate-slide-up">
          <div className="text-center space-y-2">
            <span className="text-5xl block">
              {activeTab === 'intimacy' ? '❤️' : 
               activeTab === 'marriage' ? '💑' : 
               activeTab === 'jokes' ? '😂' : 
               activeTab === 'horoscope' ? '✨' : 
               activeTab === 'weather' ? '🌦️' :
               activeTab === 'cooking' ? '🍳' : '🧘‍♀️'}
            </span>
            <h3 className="text-xl font-black text-gray-800">{t[activeTab]}</h3>
          </div>

          <div className="space-y-4">
            {activeTab === 'intimacy' ? (
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => fetchContentWithImage('safe intimacy positions during pregnancy', 'safe intimacy positions for pregnant couples artistic illustration')} 
                  className="p-4 bg-pink-100 text-pink-700 rounded-2xl text-[10px] font-black hover:bg-pink-200 transition"
                >
                  {t.viewPositions}
                </button>
                <button 
                  onClick={() => fetchContentWithImage('romantic advice for married couples during pregnancy', 'romantic pregnant couple candle light dinner artistic')} 
                  className="p-4 bg-indigo-50 text-indigo-700 rounded-2xl text-[10px] font-black hover:bg-indigo-100 transition"
                >
                  {t.romanceTips}
                </button>
              </div>
            ) : activeTab === 'weather' ? (
              <button 
                onClick={fetchWeather}
                disabled={loading}
                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg hover:bg-blue-700 transition active:scale-95 disabled:opacity-50"
              >
                {loading ? '...' : t.getWeather}
              </button>
            ) : (
              <button 
                onClick={() => fetchContentWithImage(
                  activeTab === 'marriage' ? 'short marriage relationship success tips' :
                  activeTab === 'jokes' ? 'clean hilarious family jokes' :
                  activeTab === 'horoscope' ? 'uplifting daily horoscope insights' :
                  activeTab === 'cooking' ? 'healthy pregnancy-safe recipes' :
                  'safe pregnancy yoga poses and light stretches',
                  activeTab === 'marriage' ? 'happy married couple artistic' :
                  activeTab === 'jokes' ? 'smiley face fun colors' :
                  activeTab === 'horoscope' ? 'stars and moon magic' :
                  activeTab === 'cooking' ? 'delicious healthy meal top view' :
                  'pregnancy yoga pose safe'
                )} 
                disabled={loading}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg hover:bg-indigo-700 transition active:scale-95 disabled:opacity-50"
              >
                {loading ? '...' : 
                 activeTab === 'jokes' ? t.getJokes : 
                 activeTab === 'horoscope' ? t.getHoroscope :
                 activeTab === 'cooking' ? t.getRecipe :
                 activeTab === 'exercise' ? t.getExercise :
                 t.getAdvice}
              </button>
            )}
          </div>

          {loading && (
            <div className="space-y-4 animate-pulse">
              <div className="h-48 bg-gray-100 rounded-[2.5rem] w-full"></div>
              <div className="h-4 bg-gray-100 rounded-full w-3/4 mx-auto"></div>
              <div className="h-4 bg-gray-100 rounded-full w-1/2 mx-auto"></div>
            </div>
          )}

          {generatedImg && (
            <div className="animate-fade-in mt-4">
              <img src={generatedImg} className="w-full rounded-[2.5rem] shadow-2xl border-4 border-white object-cover aspect-video" alt="Visual Guide" />
            </div>
          )}

          {content && (
            <div className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-inner animate-slide-up">
              <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-wrap font-medium">
                {content}
              </p>
              {urls.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-50">
                   <p className="text-[10px] font-black text-gray-400 uppercase mb-2">{t.sources}</p>
                   <div className="flex flex-col gap-1">
                      {urls.map((url, i) => (
                        <a key={i} href={url} target="_blank" rel="noreferrer" className="text-[10px] text-blue-500 underline truncate">
                          {url}
                        </a>
                      ))}
                   </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LifestyleSection;
