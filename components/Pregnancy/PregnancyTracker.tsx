
import React, { useState, useEffect } from 'react';
import { Language } from '../../types';
import { getQuickAdvice, generateVisual } from '../../services/geminiService';

interface Props {
  lang: Language;
}

interface PregnancyInfo {
  fetalSize: string;
  fetalWeight: string;
  fetalLength: string;
  hygieneTip: string;
  intimacyAdvice: string;
  dischargeAdvice: string;
  mainTip: string;
  recommendedVitamins: string[];
  recommendedMinerals: string[];
  doctorVisitUrgency: string;
}

const PregnancyTracker: React.FC<Props> = ({ lang }) => {
  const [lastPeriod, setLastPeriod] = useState<string>('');
  const [prevBirths, setPrevBirths] = useState<number>(0);
  const [weeks, setWeeks] = useState<number | null>(null);
  const [info, setInfo] = useState<PregnancyInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [fetalImage, setFetalImage] = useState<string | null>(null);
  const [reminders, setReminders] = useState({
    vitamins: false,
    minerals: false,
    doctor: false
  });
  const [dailyMood, setDailyMood] = useState<string | null>(null);
  const [moodAdvice, setMoodAdvice] = useState<string | null>(null);
  const [moodLoading, setMoodLoading] = useState(false);

  const calculate = async () => {
    if (!lastPeriod) return;
    const lmp = new Date(lastPeriod);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - lmp.getTime()) / (1000 * 60 * 60 * 24));
    const calculatedWeeks = Math.floor(diffDays / 7);
    
    if (calculatedWeeks < 0 || calculatedWeeks > 42) {
      alert(lang === 'ar' ? 'يرجى إدخال تاريخ صحيح' : 'Please enter a valid date');
      return;
    }

    setWeeks(calculatedWeeks);
    setLoading(true);
    setImgLoading(true);
    setFetalImage(null);
    setInfo(null);
    
    try {
      const textPrompt = `Provide pregnancy info for week ${calculatedWeeks}. 
      The mother has had ${prevBirths} previous births.
      Include: fetal size (fruit comparison), weight (grams), length (cm), hygiene, intimacy, discharge advice, and a main tip.
      EXTREMELY IMPORTANT: List specific Vitamins and Minerals needed for THIS specific week and considering she had ${prevBirths} previous births (e.g. Iron/Calcium/Folic Acid levels).
      Also mention if a doctor visit is typical for this week.
      Language: ${lang === 'ar' ? 'Arabic' : 'English'}. 
      Format strictly as JSON: { 
        "fetalSize": "...", 
        "fetalWeight": "...", 
        "fetalLength": "...", 
        "hygieneTip": "...", 
        "intimacyAdvice": "...", 
        "dischargeAdvice": "...", 
        "mainTip": "...",
        "recommendedVitamins": ["...", "..."],
        "recommendedMinerals": ["...", "..."],
        "doctorVisitUrgency": "..."
      }`;

      const response = await getQuickAdvice(textPrompt, lang);
      const jsonStr = response.match(/\{[\s\S]*\}/)?.[0];
      if (jsonStr) {
        setInfo(JSON.parse(jsonStr));
      }

      const imgPrompt = `Human fetus development stage at ${calculatedWeeks} weeks, realistic ultrasound-style artistic illustration, soft lighting, professional medical visualization. White background, clinical style.`;
      const img = await generateVisual(imgPrompt);
      setFetalImage(img);

    } catch (err) {
      console.error("Error fetching pregnancy details", err);
    } finally {
      setLoading(false);
      setImgLoading(false);
    }
  };

  const handleMoodSelect = async (mood: string) => {
    setDailyMood(mood);
    setMoodLoading(true);
    setMoodAdvice(null);
    try {
      const prompt = `I am a pregnant woman in my week ${weeks}. I am feeling ${mood} today. Give me a very short, warm, and comforting advice. Language: ${lang === 'ar' ? 'Arabic' : 'English'}.`;
      const advice = await getQuickAdvice(prompt, lang);
      setMoodAdvice(advice);
    } catch (err) {
      console.error(err);
    } finally {
      setMoodLoading(false);
    }
  };

  const getDueDate = () => {
    if (!lastPeriod) return '';
    const date = new Date(lastPeriod);
    date.setDate(date.getDate() + 280);
    return date.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="glass bg-white/90 p-6 rounded-[2.5rem] shadow-xl border-t-8 border-pink-400">
        <h2 className="text-2xl font-black mb-6 text-pink-800 text-center">
          {lang === 'ar' ? 'رحلة الأمومة الذكية' : 'Smart Pregnancy Journey'}
        </h2>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black text-pink-400 mb-1 uppercase tracking-tighter">
                {lang === 'ar' ? 'تاريخ آخر دورة شهرية' : 'Last Period Date'}
              </label>
              <input 
                type="date" 
                value={lastPeriod} 
                onChange={e => setLastPeriod(e.target.value)}
                className="w-full p-4 rounded-2xl border border-pink-100 bg-white text-gray-900 focus:ring-4 focus:ring-pink-100 outline-none transition shadow-inner"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-pink-400 mb-1 uppercase tracking-tighter">
                {lang === 'ar' ? 'عدد الولادات السابقة' : 'Previous Births'}
              </label>
              <select 
                value={prevBirths} 
                onChange={e => setPrevBirths(Number(e.target.value))}
                className="w-full p-4 rounded-2xl border border-pink-100 bg-white text-gray-900 focus:ring-4 focus:ring-pink-100 outline-none transition shadow-inner appearance-none"
              >
                {[0,1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>

          <button 
            onClick={calculate}
            className="w-full py-4 bg-gradient-to-r from-pink-500 to-rose-400 text-white rounded-2xl font-black shadow-lg hover:scale-[1.02] transition active:scale-95 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? (lang === 'ar' ? 'جاري التحليل...' : 'Analyzing...') : (lang === 'ar' ? 'ابدئي المتابعة الذكية' : 'Start Smart Tracking')}
          </button>
        </div>
      </div>

      {weeks !== null && (
        <div className="space-y-6 animate-slide-up">
          {/* Fetal Growth Card */}
          <div className="glass bg-white p-6 rounded-[2.5rem] shadow-xl border border-pink-50">
            <h3 className="text-lg font-black text-pink-700 mb-4 flex items-center gap-2">
              👶 {lang === 'ar' ? 'نمو طفلك' : 'Fetal Growth'}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="relative group overflow-hidden rounded-3xl aspect-square bg-white border-4 border-pink-50 shadow-inner flex items-center justify-center">
                {imgLoading ? (
                  <div className="text-center animate-pulse">
                    <span className="text-4xl block mb-2">📸</span>
                    <p className="text-[10px] font-black text-pink-300 uppercase">{lang === 'ar' ? 'جاري توليد الصورة...' : 'Generating image...'}</p>
                  </div>
                ) : fetalImage ? (
                  <img src={fetalImage} alt="Fetal growth" className="w-full h-full object-contain p-2 transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="text-center opacity-30">
                    <span className="text-4xl block mb-2">⌛</span>
                  </div>
                )}
                <div className="absolute bottom-4 inset-x-4 bg-white/80 backdrop-blur-sm p-3 rounded-2xl text-center shadow-sm">
                  <p className="text-[10px] font-black text-pink-500 uppercase">{lang === 'ar' ? 'الحجم التقريبي' : 'Estimated Size'}</p>
                  <p className="text-sm font-bold text-gray-800">{info?.fetalSize || '...'}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between p-4 bg-pink-50 rounded-2xl">
                  <div>
                    <p className="text-[10px] font-black text-pink-400 uppercase">{lang === 'ar' ? 'الوزن' : 'Weight'}</p>
                    <p className="text-lg font-bold text-pink-700">{info?.fetalWeight || '...'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-pink-400 uppercase">{lang === 'ar' ? 'الطول' : 'Length'}</p>
                    <p className="text-lg font-bold text-pink-700">{info?.fetalLength || '...'}</p>
                  </div>
                </div>
                
                <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                  <p className="text-[10px] font-black text-indigo-400 uppercase mb-2">{lang === 'ar' ? 'كيف تشعرين اليوم؟' : 'How are you feeling?'}</p>
                  <div className="flex justify-between">
                    {['😊','😔','😴','🤢','🥰'].map(emoji => (
                      <button 
                        key={emoji}
                        onClick={() => handleMoodSelect(emoji)}
                        className={`text-2xl p-2 rounded-xl transition-all ${dailyMood === emoji ? 'bg-white scale-125 shadow-md border border-indigo-200' : 'opacity-40 hover:opacity-100 hover:scale-110'}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {(moodLoading || moodAdvice) && (
                  <div className="p-4 bg-white rounded-2xl border border-indigo-50 shadow-sm animate-slide-up">
                    {moodLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                        <p className="text-[10px] font-bold text-indigo-300 uppercase">{lang === 'ar' ? 'جاري كتابة نصيحة...' : 'Writing advice...'}</p>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <span className="text-xl">✨</span>
                        <p className="text-[11px] text-gray-700 font-medium italic leading-relaxed">"{moodAdvice}"</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* NEW: Personalized Supplements & Medical Reminders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-green-50">
               <div className="flex items-center justify-between mb-4">
                 <h4 className="text-sm font-black text-green-700 uppercase flex items-center gap-2">
                    💊 {lang === 'ar' ? 'المكملات الموصى بها' : 'Supplements Guide'}
                 </h4>
                 <span className="bg-green-100 text-green-600 text-[8px] font-black px-2 py-1 rounded-full uppercase">
                   {lang === 'ar' ? 'حسب الأسبوع' : 'Weekly Base'}
                 </span>
               </div>
               <div className="space-y-2">
                 {info?.recommendedVitamins.map((v, i) => (
                   <div key={i} className="flex items-center gap-2 p-3 bg-green-50 rounded-2xl border border-green-100">
                     <span className="text-green-500">✔</span>
                     <span className="text-xs font-bold text-green-800">{v}</span>
                   </div>
                 ))}
                 {info?.recommendedMinerals.map((m, i) => (
                   <div key={i} className="flex items-center gap-2 p-3 bg-blue-50 rounded-2xl border border-blue-100">
                     <span className="text-blue-500">🔹</span>
                     <span className="text-xs font-bold text-blue-800">{m}</span>
                   </div>
                 ))}
               </div>
               {prevBirths > 1 && (
                 <p className="mt-4 text-[9px] text-orange-600 font-bold bg-orange-50 p-2 rounded-xl">
                    ⚠️ {lang === 'ar' ? 'نظراً لعدد ولاداتك السابقة، قد تحتاجين لجرعات أكبر من الكالسيوم والحديد.' : 'Due to multiple previous births, you may need higher calcium and iron intake.'}
                 </p>
               )}
             </div>

             <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-indigo-50">
               <h4 className="text-sm font-black text-indigo-700 mb-4 uppercase flex items-center gap-2">
                  ⏰ {lang === 'ar' ? 'التنبيهات والمواعيد' : 'Reminders & Appointments'}
               </h4>
               <div className="space-y-3">
                 {[
                   { id: 'vitamins', label: lang === 'ar' ? 'تذكير الفيتامينات اليومي' : 'Daily Vitamins Reminder', icon: '☀️' },
                   { id: 'minerals', label: lang === 'ar' ? 'تذكير المعادن' : 'Minerals Reminder', icon: '🥛' },
                   { id: 'doctor', label: lang === 'ar' ? 'موعد فحص السونار' : 'Ultrasound Appt', icon: '👨‍⚕️' },
                 ].map(item => (
                   <div 
                    key={item.id} 
                    onClick={() => setReminders(prev => ({ ...prev, [item.id]: !prev[item.id as keyof typeof prev] }))}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${reminders[item.id as keyof typeof reminders] ? 'bg-indigo-600 border-indigo-700 text-white' : 'bg-gray-50 border-gray-100 text-gray-500'}`}
                   >
                     <div className="flex items-center gap-3">
                       <span className="text-xl">{item.icon}</span>
                       <span className="text-xs font-bold">{item.label}</span>
                     </div>
                     <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${reminders[item.id as keyof typeof reminders] ? 'bg-white text-indigo-600 border-white' : 'border-gray-200 text-transparent'}`}>
                       ✓
                     </div>
                   </div>
                 ))}
               </div>
               <div className="mt-4 p-4 bg-yellow-50 rounded-2xl border border-yellow-100">
                  <p className="text-[10px] font-black text-yellow-700 uppercase mb-1">{lang === 'ar' ? 'حالة مراجعة الطبيب:' : 'Doctor Visit Status:'}</p>
                  <p className="text-[11px] text-yellow-900 font-medium">{info?.doctorVisitUrgency || '...'}</p>
               </div>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass bg-white p-6 rounded-[2.5rem] shadow-xl border border-blue-50">
              <h4 className="text-sm font-black text-blue-800 mb-3 flex items-center gap-2 uppercase">
                🚿 {lang === 'ar' ? 'النظافة والافرازات' : 'Hygiene & Discharge'}
              </h4>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-2xl">
                  <p className="text-xs font-black text-blue-600 mb-1">{lang === 'ar' ? 'العناية الشخصية:' : 'Personal Care:'}</p>
                  <p className="text-[11px] text-gray-700 leading-relaxed font-medium">{info?.hygieneTip || '...'}</p>
                </div>
                <div className="p-4 bg-indigo-50 rounded-2xl">
                  <p className="text-xs font-black text-indigo-600 mb-1">{lang === 'ar' ? 'حول الافرازات المهبلية:' : 'About Discharge:'}</p>
                  <p className="text-[11px] text-gray-700 leading-relaxed font-medium">{info?.dischargeAdvice || '...'}</p>
                </div>
              </div>
            </div>

            <div className="glass bg-white p-6 rounded-[2.5rem] shadow-xl border border-purple-50">
              <h4 className="text-sm font-black text-purple-800 mb-3 flex items-center gap-2 uppercase">
                ❤️ {lang === 'ar' ? 'نصائح العلاقة الزوجية' : 'Intimacy Advice'}
              </h4>
              <div className="p-4 bg-purple-50 rounded-2xl h-full">
                <p className="text-xs font-black text-purple-600 mb-1">{lang === 'ar' ? 'العلاقة في هذا الوقت:' : 'Intimacy at this stage:'}</p>
                <p className="text-[11px] text-gray-700 leading-relaxed font-medium">{info?.intimacyAdvice || '...'}</p>
              </div>
            </div>
          </div>

          <div className="p-8 bg-gradient-to-br from-pink-500 to-rose-400 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-40 h-40 bg-white/20 rounded-full -mr-20 -mt-20 blur-3xl"></div>
             <div className="relative z-10 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">{lang === 'ar' ? 'نصيحة الأسبوع الذهبية' : 'Golden Weekly Advice'}</p>
                <p className="text-lg font-bold italic leading-relaxed">"{info?.mainTip || '...'}"</p>
                <div className="pt-4 flex justify-between items-end">
                   <div>
                     <p className="text-[10px] opacity-70 uppercase font-bold">{lang === 'ar' ? 'الموعد المتوقع للولادة' : 'Estimated Due Date'}</p>
                     <p className="text-xl font-black">{getDueDate()}</p>
                   </div>
                   <div className="bg-white/20 px-4 py-2 rounded-full font-black text-xs">
                     W{weeks}
                   </div>
                </div>
             </div>
          </div>

          <p className="text-[9px] text-gray-400 italic text-center px-6 pb-6">
            {lang === 'ar' 
              ? '* المعلومات المقدمة هي للإرشاد فقط. يرجى دائماً مراجعة طبيبك المختص قبل اتخاذ أي قرارات صحية.' 
              : '* Information provided is for guidance only. Always consult your medical specialist before making health decisions.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default PregnancyTracker;
