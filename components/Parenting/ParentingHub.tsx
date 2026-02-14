
import React, { useState, useRef } from 'react';
import { Language, User, Child, AppSection } from '../../types';
import { getQuickAdvice } from '../../services/geminiService';

interface Props {
  lang: Language;
  user: User;
  onUpdateChildren: (children: Child[]) => void;
  onNavigate: (section: AppSection) => void;
}

const ParentingHub: React.FC<Props> = ({ lang, user, onUpdateChildren, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'personality' | 'qa'>('profile');
  const [loading, setLoading] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [newChildAge, setNewChildAge] = useState(5);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(user.children?.[0]?.id || null);
  
  const [advice, setAdvice] = useState<string | null>(null);
  const [personalityProfile, setPersonalityProfile] = useState<string | null>(null);

  const selectedChild = user.children?.find(c => c.id === selectedChildId);

  const addChild = () => {
    if (!newChildName.trim()) return;
    const newChild: Child = {
      id: Date.now().toString(),
      name: newChildName,
      age: newChildAge,
      traits: []
    };
    onUpdateChildren([...(user.children || []), newChild]);
    setNewChildName('');
    setSelectedChildId(newChild.id);
  };

  const getSmartAdvice = async () => {
    if (!selectedChild) return;
    setLoading(true);
    setAdvice(null);
    const res = await getQuickAdvice(`Provide 3 smart parenting tips for my child ${selectedChild.name} who is ${selectedChild.age} years old. Include developmental focus. Language: ${lang === 'ar' ? 'Arabic' : 'English'}.`, lang);
    setAdvice(res || '');
    setLoading(false);
  };

  const analyzePersonality = async (traits: string) => {
    if (!traits.trim()) return;
    setLoading(true);
    setPersonalityProfile(null);
    const res = await getQuickAdvice(`Analyze child personality based on these behaviors: ${traits}. Provide positive traits and actionable advice for parents. Language: ${lang === 'ar' ? 'Arabic' : 'English'}.`, lang);
    setPersonalityProfile(res || '');
    setLoading(false);
  };

  const inputStyle = {
    backgroundColor: 'white',
    color: '#111827', // text-gray-900
    border: '1px solid #e5e7eb' // border-gray-200
  };

  return (
    <div className="max-w-md mx-auto space-y-6 animate-fade-in pb-10">
      <div className="glass bg-white/95 p-6 rounded-[3rem] shadow-xl border-t-8 border-blue-400 overflow-hidden">
        <h2 className="text-2xl font-black mb-6 text-blue-900 text-center flex items-center justify-center gap-2">🧸 {lang === 'ar' ? 'مركز التربية الذكي' : 'Parenting Hub'}</h2>

        <div className="flex bg-blue-50/50 p-1 rounded-2xl mb-6">
          {[{ id: 'profile', label: lang === 'ar' ? 'الملف' : 'Profile', icon: '👶' }, { id: 'personality', label: lang === 'ar' ? 'التحليل' : 'Smart Quiz', icon: '🧠' }, { id: 'qa', label: lang === 'ar' ? 'تساؤلات' : 'QA', icon: '❓' }].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex-1 py-3 px-1 rounded-xl text-[10px] font-black uppercase transition-all flex flex-col items-center gap-1 ${activeTab === tab.id ? 'bg-white text-blue-600 shadow-sm' : 'text-blue-300'}`}>
              <span className="text-xl">{tab.icon}</span>{tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'profile' && <div className="space-y-6 animate-slide-up">
          <div className="space-y-3">
            <h3 className="text-xs font-black text-gray-400 uppercase">{lang === 'ar' ? 'أطفالك' : 'Your Children'}</h3>
            {user.children?.length === 0 ? (
              <p className="text-[10px] text-gray-400 italic text-center py-2">{lang === 'ar' ? 'لا يوجد ملفات أطفال بعد. أضيفي طفلك الأول بالأسفل' : 'No child profiles yet. Add your first child below.'}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {user.children?.map(c => (
                  <button key={c.id} onClick={() => setSelectedChildId(c.id)} className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${selectedChildId === c.id ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-blue-100 text-blue-400 hover:bg-blue-50'}`}>{c.name}</button>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 bg-blue-50/50 rounded-[2.5rem] border border-blue-100 space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-blue-400 uppercase ml-2">{lang === 'ar' ? 'اسم الطفل' : 'Child Name'}</label>
              <input 
                type="text"
                value={newChildName} 
                onChange={e => setNewChildName(e.target.value)} 
                placeholder={lang === 'ar' ? 'أدخلي الاسم هنا' : 'Enter name here'} 
                className="w-full p-4 rounded-2xl border-none outline-none text-sm shadow-sm focus:ring-2 focus:ring-blue-200" 
                style={inputStyle}
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-black text-blue-400 uppercase ml-2">{lang === 'ar' ? 'العمر (بالسنوات)' : 'Age (Years)'}</label>
              <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-gray-100" style={{ backgroundColor: 'white' }}>
                 <button onClick={() => setNewChildAge(Math.max(0, newChildAge - 1))} className="w-10 h-10 bg-blue-50 rounded-xl text-blue-600 font-black">-</button>
                 <span className="flex-1 text-center font-black text-gray-800">{newChildAge}</span>
                 <button onClick={() => setNewChildAge(newChildAge + 1)} className="w-10 h-10 bg-blue-50 rounded-xl text-blue-600 font-black">+</button>
              </div>
            </div>

            <button onClick={addChild} className="w-full py-4 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase shadow-lg hover:bg-blue-700 transition active:scale-95">{lang === 'ar' ? 'إضافة طفل للمتابعة' : 'Add Child to Track'}</button>
          </div>

          {selectedChild && (
            <div className="mt-4 p-6 bg-white rounded-[2.5rem] border border-blue-50 shadow-sm animate-slide-up">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-sm font-black text-blue-900">{selectedChild.name} ({selectedChild.age} {lang === 'ar' ? 'سنوات' : 'Years'})</h4>
                <button onClick={getSmartAdvice} disabled={loading} className="text-[10px] font-black text-blue-500 uppercase underline decoration-2 underline-offset-4 disabled:opacity-50">
                   {loading ? '...' : (lang === 'ar' ? 'تحديث النصائح' : 'Update Tips')}
                </button>
              </div>
              {advice && <p className="text-[11px] text-gray-600 leading-relaxed whitespace-pre-wrap font-medium">{advice}</p>}
            </div>
          )}
        </div>}

        {activeTab === 'personality' && <div className="space-y-4 animate-slide-up">
          <div className="space-y-2">
             <label className="text-[10px] font-black text-indigo-400 uppercase ml-2">{lang === 'ar' ? 'وصف السلوك' : 'Behavior Description'}</label>
             <textarea 
               placeholder={lang === 'ar' ? 'مثال: طفلي خجول ولكنه يحب الرسم كثيراً...' : 'Example: My child is shy but loves drawing...'} 
               className="w-full p-4 h-36 rounded-2xl border-none outline-none text-sm shadow-sm focus:ring-2 focus:ring-indigo-200 resize-none" 
               id="traitInput" 
               style={inputStyle}
             />
          </div>
          <button 
            onClick={() => analyzePersonality((document.getElementById('traitInput') as HTMLTextAreaElement).value)} 
            disabled={loading}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg hover:bg-indigo-700 transition active:scale-95 disabled:opacity-50"
          >
            {loading ? (lang === 'ar' ? 'جاري التحليل...' : 'Analyzing...') : (lang === 'ar' ? 'بدء التحليل الذكي' : 'Start Smart Analysis')}
          </button>
          {personalityProfile && (
            <div className="p-6 bg-indigo-50/80 rounded-[2.5rem] border border-indigo-100 text-[11px] font-medium text-indigo-900 leading-relaxed shadow-inner">
              <span className="text-xl block mb-2">🧠</span>
              {personalityProfile}
            </div>
          )}
        </div>}

        {activeTab === 'qa' && (
          <div className="space-y-6 animate-slide-up py-10 text-center">
             <span className="text-5xl block mb-4">👶💬</span>
             <p className="text-xs font-bold text-gray-500 max-w-[200px] mx-auto">
               {lang === 'ar' ? 'هل لديكِ تساؤلات حول تربية أطفالك؟ اسأليني في قسم المحادثة الذكية وسأجيبك فوراً!' : 'Have questions about parenting? Ask me in the Smart Chat and I will answer instantly!'}
             </p>
             <button onClick={() => onNavigate(AppSection.CHATS)} className="text-blue-500 text-[10px] font-black uppercase underline decoration-2">{lang === 'ar' ? 'انتقال للمحادثة' : 'Go to Chat'}</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentingHub;
