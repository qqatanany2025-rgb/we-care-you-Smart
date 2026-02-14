
import React, { useState, useMemo } from 'react';
import { Language } from '../../types';
import { generateWelcomeSpeech } from '../../services/geminiService';

interface Props {
  lang: Language;
}

interface DayPhase {
  day: number;
  date: Date;
  type: 'menses' | 'safe' | 'fertile' | 'peak';
  color: string;
}

const FertilityTracker: React.FC<Props> = ({ lang }) => {
  const [lastPeriod, setLastPeriod] = useState('');
  const [cycleLength, setCycleLength] = useState(28);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(null);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [activePlanningTab, setActivePlanningTab] = useState<'boy' | 'girl' | 'nutrition' | null>(null);

  // Core calculation logic
  const calendarData = useMemo(() => {
    if (!lastPeriod) return [];
    const phases: DayPhase[] = [];
    const lmp = new Date(lastPeriod);
    const ovulationDay = cycleLength - 14;
    const fertileStart = ovulationDay - 4;
    const fertileEnd = ovulationDay + 1;

    for (let i = 0; i < cycleLength; i++) {
      const currentDate = new Date(lmp);
      currentDate.setDate(lmp.getDate() + i);
      
      const dayOfCycle = i + 1;
      let type: DayPhase['type'] = 'safe';
      if (dayOfCycle <= 5) type = 'menses';
      else if (dayOfCycle === ovulationDay) type = 'peak';
      else if (dayOfCycle >= fertileStart && dayOfCycle <= fertileEnd) type = 'fertile';

      phases.push({
        day: dayOfCycle,
        date: currentDate,
        type,
        color: type === 'menses' ? '#ff6b6b' : 
               type === 'fertile' ? '#f06292' : 
               type === 'peak' ? '#7986cb' : '#81c784'
      });
    }
    return phases;
  }, [lastPeriod, cycleLength]);

  const currentDayIndex = useMemo(() => {
    if (!lastPeriod) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lmp = new Date(lastPeriod);
    const diff = Math.floor((today.getTime() - lmp.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0 || diff >= cycleLength) return null;
    return diff;
  }, [lastPeriod, cycleLength]);

  const activeIndex = selectedDayIndex !== null ? selectedDayIndex : (currentDayIndex !== null ? currentDayIndex : 0);
  const activeDay = calendarData[activeIndex];

  const playVoiceAlert = async (phaseType: DayPhase['type']) => {
    if (isPlayingVoice) return;
    setIsPlayingVoice(true);
    try {
      let message = '';
      if (lang === 'ar') {
        if (phaseType === 'peak') message = "مامي، اليوم هو ذروة التبويض، فرصة الحمل عالية جداً!";
        else if (phaseType === 'fertile') message = "مامي، أنتِ في أيام الخصوبة الآن، كوني مستعدة!";
        else if (phaseType === 'menses') message = "مامي، فترة الدورة بدأت، اهتمي بنفسك جيداً وارتاحي.";
        else message = "مامي، هذه أيام آمنة والخصوبة منخفضة.";
      } else {
        if (phaseType === 'peak') message = "Mommy, today is ovulation peak! Pregnancy chance is very high.";
        else if (phaseType === 'fertile') message = "Mommy, you are in the fertile window now!";
        else if (phaseType === 'menses') message = "Mommy, period started. Take good care of yourself and rest.";
        else message = "Mommy, these are safe days with low fertility.";
      }

      const base64Audio = await generateWelcomeSpeech(message);
      if (base64Audio) {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const dataInt16 = new Int16Array(bytes.buffer);
        const buffer = audioCtx.createBuffer(1, dataInt16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(audioCtx.destination);
        source.onended = () => setIsPlayingVoice(false);
        source.start();
      }
    } catch (e) {
      console.error(e);
      setIsPlayingVoice(false);
    }
  };

  const formatDate = (d: Date) => d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' });

  // SVG Drawing Helpers
  const size = 340;
  const center = size / 2;
  const radius = 100;
  const labelRadius = 135; // Radius for date text labels
  const strokeWidth = 24;

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="text-center space-y-1">
        <h3 className="text-2xl font-black text-indigo-900">{lang === 'ar' ? 'تقويم الخصوبة الدائري' : 'Circular Fertility Ring'}</h3>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{lang === 'ar' ? 'تواريخ فعلية وذكاء اصطناعي' : 'Real Dates & AI Insights'}</p>
      </div>

      <div className="bg-white/60 p-5 rounded-[2.5rem] border border-white shadow-sm space-y-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-[9px] font-black text-indigo-400 mb-1 uppercase">{lang === 'ar' ? 'تاريخ البداية' : 'Start Date'}</label>
            <input 
              type="date" 
              value={lastPeriod} 
              onChange={e => setLastPeriod(e.target.value)}
              className="w-full p-3 rounded-2xl bg-white border border-indigo-50 text-xs outline-none shadow-inner"
            />
          </div>
          <div className="w-24">
            <label className="block text-[9px] font-black text-indigo-400 mb-1 uppercase">{lang === 'ar' ? 'طول الدورة' : 'Cycle'}</label>
            <select 
              value={cycleLength} 
              onChange={e => setCycleLength(Number(e.target.value))}
              className="w-full p-3 rounded-2xl bg-white border border-indigo-50 text-xs outline-none"
            >
              {[21,24,28,30,32,35].map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        </div>
      </div>

      {!lastPeriod ? (
        <div className="py-20 text-center space-y-4 bg-indigo-50/30 rounded-[3rem] border border-dashed border-indigo-200">
           <span className="text-5xl block animate-bounce">📅</span>
           <p className="text-sm font-bold text-indigo-400">{lang === 'ar' ? 'أدخلي التاريخ لمشاهدة الدائرة التفاعلية' : 'Enter date to see the interactive ring'}</p>
        </div>
      ) : (
        <div className="space-y-8 animate-slide-up">
          {/* Circular UI with Actual Dates */}
          <div className="relative flex justify-center py-6">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
              {calendarData.map((day, i) => {
                const anglePerSegment = 360 / cycleLength;
                const startAngle = i * anglePerSegment;
                const endAngle = (i + 1) * anglePerSegment;
                const midAngle = (startAngle + endAngle) / 2;
                
                const radStart = (startAngle * Math.PI) / 180;
                const radEnd = (endAngle * Math.PI) / 180;
                const radMid = (midAngle * Math.PI) / 180;
                
                // Path points
                const x1 = center + radius * Math.cos(radStart);
                const y1 = center + radius * Math.sin(radStart);
                const x2 = center + radius * Math.cos(radEnd);
                const y2 = center + radius * Math.sin(radEnd);
                
                // Label points (slightly further out)
                const lx = center + labelRadius * Math.cos(radMid);
                const ly = center + labelRadius * Math.sin(radMid);
                
                const largeArcFlag = anglePerSegment > 180 ? 1 : 0;
                const d = `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
                
                const isSelected = activeIndex === i;
                const isToday = currentDayIndex === i;

                return (
                  <g key={i} onClick={() => setSelectedDayIndex(i)} className="cursor-pointer group">
                    <path
                      d={d}
                      fill="none"
                      stroke={day.color}
                      strokeWidth={isSelected ? strokeWidth + 8 : strokeWidth}
                      strokeLinecap="round"
                      className="transition-all duration-300"
                      style={{ opacity: isToday || isSelected ? 1 : 0.4 }}
                    />
                    {/* Date Label - show every 3-4 days to avoid clutter, or on selection */}
                    {(i % 4 === 0 || isSelected) && (
                      <text 
                        x={lx} y={ly} 
                        textAnchor="middle" 
                        alignmentBaseline="middle"
                        transform={`rotate(90 ${lx} ${ly})`}
                        className={`text-[8px] font-black ${isSelected ? 'fill-indigo-600 scale-125' : 'fill-gray-300'}`}
                      >
                        {day.date.getDate()} {day.date.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { month: 'short' })}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Central Circle */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="w-32 h-32 bg-white rounded-full shadow-xl flex flex-col items-center justify-center p-2 border-2 border-indigo-50">
                <span className="text-[9px] font-black text-gray-300 uppercase">{lang === 'ar' ? 'اليوم' : 'Day'}</span>
                <span className="text-4xl font-black text-indigo-600 leading-none">{activeDay.day}</span>
                <span className="text-[10px] font-bold text-gray-400 mt-1">{formatDate(activeDay.date)}</span>
              </div>
            </div>
          </div>

          {/* Detailed Phase Card */}
          <div 
            className="p-6 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden transition-all duration-300"
            style={{ backgroundColor: activeDay.color }}
            onClick={() => playVoiceAlert(activeDay.type)}
          >
            <div className="relative z-10 flex items-center justify-between">
               <div className="flex items-center gap-4">
                  <span className="text-4xl">
                    {activeDay.type === 'menses' ? '🩸' : 
                     activeDay.type === 'fertile' ? '✨' : 
                     activeDay.type === 'peak' ? '🎯' : '✅'}
                  </span>
                  <div>
                    <h4 className="text-xl font-black">
                      {lang === 'ar' ? 
                        (activeDay.type === 'menses' ? 'فترة الدورة' : 
                         activeDay.type === 'fertile' ? 'نافذة الخصوبة' : 
                         activeDay.type === 'peak' ? 'ذروة التبويض' : 'أيام آمنة') 
                        : activeDay.type.toUpperCase()}
                    </h4>
                    <p className="text-[10px] font-bold opacity-80 uppercase">{lang === 'ar' ? 'اضغطي للتنبيه الصوتي' : 'Tap for Voice Alert'}</p>
                  </div>
               </div>
               {isPlayingVoice && <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin"></div>}
            </div>
          </div>

          {/* NEW: Planning & Gender Tips Section */}
          <div className="space-y-4">
            <h4 className="text-sm font-black text-indigo-900 px-2">{lang === 'ar' ? 'مركز التخطيط الذكي' : 'Smart Planning Hub'}</h4>
            <div className="flex gap-2 px-1">
              {[
                { id: 'boy', label: lang === 'ar' ? 'مولود ذكر' : 'Boy Tips', emoji: '👦', color: 'bg-blue-500' },
                { id: 'girl', label: lang === 'ar' ? 'مولودة أنثى' : 'Girl Tips', emoji: '👧', color: 'bg-pink-500' },
                { id: 'nutrition', label: lang === 'ar' ? 'التغذية' : 'Nutrition', emoji: '🥗', color: 'bg-green-500' },
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => setActivePlanningTab(activePlanningTab === tab.id ? null : tab.id as any)}
                  className={`flex-1 p-3 rounded-2xl flex flex-col items-center gap-1 transition-all ${activePlanningTab === tab.id ? tab.color + ' text-white shadow-lg' : 'bg-gray-50 text-gray-400'}`}
                >
                  <span className="text-lg">{tab.emoji}</span>
                  <span className="text-[10px] font-bold">{tab.label}</span>
                </button>
              ))}
            </div>

            {activePlanningTab && (
              <div className="p-5 bg-white rounded-3xl border border-gray-100 shadow-sm animate-slide-up space-y-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-xs">💡</span>
                  <p className="text-xs font-black text-indigo-900">
                    {activePlanningTab === 'boy' ? (lang === 'ar' ? 'نصائح للحمل بولد (نظريات)' : 'Tips for a Boy (Theories)') :
                     activePlanningTab === 'girl' ? (lang === 'ar' ? 'نصائح للحمل ببنت (نظريات)' : 'Tips for a Girl (Theories)') :
                     (lang === 'ar' ? 'دليل التغذية المثالي' : 'Ideal Nutrition Guide')}
                  </p>
                </div>
                
                <div className="text-[11px] text-gray-600 leading-relaxed space-y-2">
                  {activePlanningTab === 'boy' && (
                    <>
                      <p>• {lang === 'ar' ? 'ينصح بالعلاقة في يوم التبويض أو بعده بقليل (الكروموسومات الذكرية أسرع).' : 'Relationship timing on or right after ovulation (Male chromosomes are faster).'}</p>
                      <p>• {lang === 'ar' ? 'التركيز على الأطعمة القلوية: موز، بطاطس، ولحوم حمراء.' : 'Focus on alkaline foods: bananas, potatoes, and red meat.'}</p>
                    </>
                  )}
                  {activePlanningTab === 'girl' && (
                    <>
                      <p>• {lang === 'ar' ? 'ينصح بالعلاقة قبل التبويض بـ 2-3 أيام (الكروموسومات الأنثوية تعيش أطول).' : 'Relationship 2-3 days before ovulation (Female chromosomes live longer).'}</p>
                      <p>• {lang === 'ar' ? 'التركيز على الأطعمة الحمضية والغنية بالكالسيوم: حليب، جبن، وبيض.' : 'Focus on acidic & calcium-rich foods: milk, cheese, and eggs.'}</p>
                    </>
                  )}
                  {activePlanningTab === 'nutrition' && (
                    <>
                      <p>• {lang === 'ar' ? 'حمض الفوليك: أساسي جداً قبل الحمل بـ 3 أشهر للوقاية من التشوهات.' : 'Folic Acid: Essential 3 months before pregnancy to prevent defects.'}</p>
                      <p>• {lang === 'ar' ? 'الأوميجا 3 والخضروات الورقية تعزز جودة الخصوبة للجسم.' : 'Omega-3 and leafy greens boost overall fertility quality.'}</p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <p className="text-[9px] text-gray-400 italic text-center px-6 leading-tight">
            {lang === 'ar' 
              ? '* الحسابات والنصائح تقديرية وتعتمد على نظريات عامة. استشيري طبيبك دائماً.' 
              : '* Calculations and tips are based on general theories. Always consult your doctor.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default FertilityTracker;
