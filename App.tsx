
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User, AppSection, Language, Child } from './types';
import { TRANSLATIONS, COUNTRIES } from './constants';
import VoiceWelcome from './components/Shared/VoiceWelcome';
import BMISection from './components/Health/BMISection';
import PregnancyTracker from './components/Pregnancy/PregnancyTracker';
import CalorieCam from './components/Nutrition/CalorieCam';
import LifestyleSection from './components/Lifestyle/LifestyleSection';
import FertilityTracker from './components/Lifestyle/FertilityTracker';
import ParentingHub from './components/Parenting/ParentingHub';
import ChatSection from './components/Chats/ChatSection';
import MoodTracker from './components/Mood/MoodTracker';
import MedicalTips from './components/Medical/MedicalTips';
import SettingsSection from './components/Settings/SettingsSection';
import StoriesSection from './components/Stories/StoriesSection';

interface LoginLog {
  userName: string;
  phone: string;
  timestamp: string;
  id: string;
}

const AdminLoginForm = ({ lang, onLogin, onBack, accentColor }: { 
  lang: Language, 
  onLogin: () => void, 
  onBack: () => void,
  accentColor: string 
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin@123') {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="glass w-full max-w-md p-8 rounded-[3rem] shadow-2xl space-y-8 bg-white/90 border border-white animate-fade-in">
      <div className="text-center">
        <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center shadow-lg mb-4 text-white text-3xl">
          🔒
        </div>
        <h2 className="text-2xl font-black text-gray-800">{lang === 'ar' ? 'دخول المسؤول' : 'Admin Login'}</h2>
        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">{lang === 'ar' ? 'أدخل بيانات الاعتماد' : 'Enter Credentials'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input 
          type="text" 
          placeholder={lang === 'ar' ? 'اسم المستخدم' : 'Username'} 
          className="w-full p-4 rounded-2xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-indigo-400 transition text-gray-900"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
        <input 
          type="password" 
          placeholder={lang === 'ar' ? 'كلمة المرور' : 'Password'} 
          className="w-full p-4 rounded-2xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-indigo-400 transition text-gray-900"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        {error && <p className="text-red-500 text-center text-xs font-bold animate-bounce">{lang === 'ar' ? 'خطأ في البيانات!' : 'Invalid Credentials!'}</p>}
        <button 
          type="submit" 
          className="w-full py-4 text-white rounded-2xl font-black shadow-lg transition active:scale-95"
          style={{ backgroundColor: accentColor }}
        >
          {lang === 'ar' ? 'دخول' : 'Login'}
        </button>
      </form>
      <button onClick={onBack} className="w-full text-indigo-400 text-[10px] font-black uppercase underline decoration-2 underline-offset-4 tracking-widest text-center">
        {lang === 'ar' ? 'العودة لتسجيل المستخدم' : 'Back to User Login'}
      </button>
    </div>
  );
};

const LoginForm = ({ lang, setLang, onLogin, onAdminClick, accentColor }: { 
  lang: Language, 
  setLang: (l: Language) => void,
  onLogin: (u: User) => void,
  onAdminClick: () => void,
  accentColor: string
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [country, setCountry] = useState(COUNTRIES[0].code);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [isCountryPickerOpen, setIsCountryPickerOpen] = useState(false);
  
  // OTP States
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [timer, setTimer] = useState(0);
  const [otpError, setOtpError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const translations = (TRANSLATIONS[lang] || TRANSLATIONS.en) as any;
  const t = translations;

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const generateAndSendOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setIsVerifying(true);
    setTimer(60);
    setOtpError(false);
    
    setTimeout(() => {
      alert(lang === 'ar' 
        ? `[We Care Smart] رمز التحقق الخاص بك هو: ${code}` 
        : `[We Care Smart] Your verification code is: ${code}`);
    }, 1000);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
        setShowPhotoPicker(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && phone) {
      generateAndSendOtp();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput === generatedOtp) {
      onLogin({ name, phone, countryCode: country, birthDate, photo, children: [] });
    } else {
      setOtpError(true);
      setTimeout(() => setOtpError(false), 2000);
    }
  };

  const langNames: Record<Language, string> = {
    ar: 'AR', en: 'EN', fr: 'FR', es: 'ES', tr: 'TR', ru: 'RU', uk: 'UA', ckb: 'کوردی'
  };

  const selectedCountry = COUNTRIES.find(c => c.code === country);

  if (isVerifying) {
    return (
      <div className="glass w-full max-w-md p-8 rounded-[3rem] shadow-2xl space-y-8 bg-white/90 border border-white animate-fade-in">
        <div className="text-center">
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center shadow-lg mb-4 text-white text-3xl">
            📲
          </div>
          <h2 className="text-2xl font-black text-gray-800">{lang === 'ar' ? 'التحقق من الرقم' : 'Phone Verification'}</h2>
          <p className="text-gray-400 text-xs font-bold leading-relaxed px-4">
            {lang === 'ar' 
              ? `لقد أرسلنا رمزاً مكوناً من 6 أرقام إلى ${country} ${phone}` 
              : `We sent a 6-digit code to ${country} ${phone}`}
          </p>
        </div>

        <form onSubmit={handleVerifyOtp} className="space-y-6">
          <input 
            type="text" 
            maxLength={6}
            placeholder="000000"
            className="w-full p-5 text-center text-3xl font-black tracking-[0.5em] rounded-2xl bg-gray-50 border-none outline-none focus:ring-4 focus:ring-indigo-100 transition text-gray-900"
            value={otpInput}
            onChange={e => setOtpInput(e.target.value.replace(/\D/g, ''))}
          />
          
          {otpError && <p className="text-red-500 text-center text-xs font-bold animate-bounce">{lang === 'ar' ? 'رمز التحقق غير صحيح!' : 'Incorrect verification code!'}</p>}

          <button 
            type="submit" 
            className="w-full py-4 text-white rounded-2xl font-black shadow-lg transition active:scale-95 flex items-center justify-center gap-2"
            style={{ backgroundColor: accentColor }}
          >
            {t.verify}
          </button>
        </form>

        <div className="text-center space-y-4">
          {timer > 0 ? (
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              {lang === 'ar' ? `إعادة الإرسال خلال ${timer} ثانية` : `Resend in ${timer}s`}
            </p>
          ) : (
            <button 
              onClick={generateAndSendOtp}
              className="text-indigo-600 text-[10px] font-black uppercase underline decoration-2 underline-offset-4"
            >
              {lang === 'ar' ? 'إعادة إرسال الرمز' : 'Resend Verification Code'}
            </button>
          )}
          
          <button 
            onClick={() => setIsVerifying(false)}
            className="block w-full text-gray-400 text-[10px] font-black uppercase tracking-widest"
          >
            {lang === 'ar' ? 'تعديل رقم الهاتف' : 'Edit Phone Number'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass w-full max-w-md p-8 rounded-[3rem] shadow-2xl space-y-6 bg-white/90 border border-white animate-fade-in relative">
      <div className="flex justify-center gap-2 mb-2 flex-wrap">
        {(Object.keys(langNames) as Language[]).map(l => (
          <button 
            key={l} 
            onClick={() => setLang(l)}
            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border transition-all ${lang === l ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-100 text-gray-400'}`}
          >
            {langNames[l]}
          </button>
        ))}
      </div>

      <div className="text-center">
        <div 
          onClick={() => setShowPhotoPicker(true)}
          className="w-24 h-24 bg-indigo-50 rounded-full mx-auto flex items-center justify-center shadow-inner overflow-hidden mb-4 border-2 border-white cursor-pointer relative group"
        >
          {photo ? (
            <img src={photo} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <img src="https://images.unsplash.com/photo-1555252333-9f8e92e65df9?q=80&w=500&auto=format&fit=crop" alt="Logo" className="w-full h-full object-cover opacity-80" />
          )}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <span className="text-white text-[10px] font-black uppercase">{lang === 'ar' ? 'إضافة صورة' : 'Add Photo'}</span>
          </div>
        </div>
        
        {showPhotoPicker && (
          <div className="flex justify-center gap-4 mb-4 animate-fade-in">
            <button onClick={() => cameraInputRef.current?.click()} className="p-3 bg-indigo-100 rounded-2xl text-indigo-600 hover:bg-indigo-200 transition">📸 {lang === 'ar' ? 'كاميرا' : 'Camera'}</button>
            <button onClick={() => fileInputRef.current?.click()} className="p-3 bg-pink-100 rounded-2xl text-pink-600 hover:bg-pink-200 transition">🖼️ {lang === 'ar' ? 'الاستوديو' : 'Gallery'}</button>
            <input type="file" ref={cameraInputRef} onChange={handlePhotoUpload} accept="image/*" capture="user" className="hidden" />
            <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
          </div>
        )}
        
        <h1 className="text-3xl font-black text-gray-800 leading-tight">We Care Smart</h1>
        <p className="text-gray-500 font-medium">{lang === 'ar' ? 'نحن نهتم بك بذكاء' : 'We care about you smartly'}</p>
      </div>

      <form onSubmit={handleInitialSubmit} className="space-y-4">
        <input 
          type="text" required placeholder={t.name} 
          className="w-full p-4 rounded-2xl border-none bg-gray-50 text-gray-900 focus:ring-4 outline-none transition font-bold" 
          style={{ '--tw-ring-color': accentColor + '20' } as React.CSSProperties} 
          value={name} onChange={e => setName(e.target.value)} 
        />
        <input 
          type="date" 
          className="w-full p-4 rounded-2xl border-none bg-gray-50 text-gray-900 focus:ring-4 outline-none transition font-bold" 
          value={birthDate} onChange={e => setBirthDate(e.target.value)} 
        />
        
        {/* IMPROVED COUNTRY SELECTOR: Strictly LTR and far left */}
        <div className="flex items-stretch bg-gray-50 rounded-2xl overflow-visible shadow-sm border border-gray-100 relative" dir="ltr">
          <button 
            type="button"
            onClick={() => setIsCountryPickerOpen(!isCountryPickerOpen)}
            className="flex items-center gap-2 px-4 bg-white rounded-l-2xl border-r border-gray-100 min-w-[100px] hover:bg-gray-50 transition active:scale-95"
          >
            <span className="text-xl">{selectedCountry?.flag}</span>
            <span className="text-sm font-black text-gray-700">{country}</span>
            <span className="text-[8px] text-gray-400 ml-auto">▼</span>
          </button>
          
          <input 
            type="tel" 
            required 
            placeholder={t.phone} 
            className="flex-1 p-4 bg-transparent text-gray-900 focus:outline-none font-bold placeholder:text-gray-300" 
            value={phone} 
            onChange={e => setPhone(e.target.value)} 
          />

          {/* CUSTOM DROPDOWN TO FIX THE BLACK SCREEN ISSUE */}
          {isCountryPickerOpen && (
            <div className="absolute top-full left-0 mt-2 w-64 max-h-64 overflow-y-auto bg-white border border-gray-100 shadow-2xl rounded-2xl z-[100] animate-slide-up p-2">
              {COUNTRIES.map(c => (
                <button 
                  key={c.code}
                  type="button"
                  onClick={() => { setCountry(c.code); setIsCountryPickerOpen(false); }}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl hover:bg-indigo-50 transition text-left ${country === c.code ? 'bg-indigo-50 border border-indigo-100' : ''}`}
                >
                  <span className="text-xl">{c.flag}</span>
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-gray-800">{c.code}</span>
                    <span className="text-[10px] font-bold text-gray-400">{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                  </div>
                  {country === c.code && <span className="ml-auto text-indigo-600 font-bold">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <button type="submit" className="w-full py-4 text-white rounded-2xl font-black shadow-lg hover:scale-[1.02] transition active:scale-95" style={{ backgroundColor: accentColor }}>{lang === 'ar' ? 'إرسال رمز التحقق' : 'Send Code'}</button>
      </form>

      <button onClick={onAdminClick} className="w-full text-indigo-400 text-[10px] font-black uppercase underline decoration-2 underline-offset-4 tracking-widest text-center">
        {lang === 'ar' ? 'دخول لوحة التحكم (للمسؤول فقط)' : 'Admin Dashboard (Admin Only)'}
      </button>

      {isCountryPickerOpen && (
        <div className="fixed inset-0 z-[90]" onClick={() => setIsCountryPickerOpen(false)}></div>
      )}
    </div>
  );
};

const AdminPanel = ({ lang, users, logs, onBackToDashboard }: { lang: Language, users: User[], logs: LoginLog[], onBackToDashboard: () => void }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'logs'>('users');
  const translations = (TRANSLATIONS[lang] || TRANSLATIONS.en) as any;
  const t = {
    ...translations,
    ar: {
      ...translations,
      title: 'مركز إدارة المستخدمين الشامل',
      subtitle: 'جميع بيانات وصور الأعضاء المسجلين',
      identity: 'الهوية الشخصية',
      contact: 'معلومات الاتصال',
      family: 'سجل العائلة والأطفال',
      noChildren: 'لم يتم إضافة أطفال بعد',
      unrated: 'لم يتم التقييم',
      userPhoto: 'صورة المستخدم',
      birthDate: 'تاريخ الميلاد',
      country: 'الدولة',
      phone: 'رقم الهاتف',
      rating: 'تقييم التطبيق',
      usersTab: 'قائمة المستخدمين',
      logsTab: 'سجل الدخول الأخير',
      loggedAt: 'وقت الدخول'
    },
    en: {
      ...translations,
      title: 'Comprehensive User Admin',
      subtitle: 'All data and photos of registered members',
      identity: 'Personal Identity',
      contact: 'Contact Information',
      family: 'Family & Children Record',
      noChildren: 'No children added yet',
      unrated: 'Not rated yet',
      userPhoto: 'User Photo',
      birthDate: 'Birth Date',
      country: 'Country',
      phone: 'Phone Number',
      rating: 'App Rating',
      usersTab: 'User List',
      logsTab: 'Recent Logins',
      loggedAt: 'Logged At'
    }
  }[lang] || translations;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-10 animate-fade-in pt-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-8">
        <div className="space-y-2 text-center md:text-start">
          <h2 className="text-4xl font-black text-gray-800 tracking-tight">{t.title}</h2>
          <p className="text-indigo-500 font-bold text-sm uppercase tracking-widest">{t.subtitle}</p>
        </div>
        <div className="flex gap-4 items-center">
           <div className="bg-indigo-600 p-4 px-8 rounded-[2rem] shadow-xl text-center flex items-center gap-4 text-white">
            <span className="text-4xl font-black">{users.length}</span>
            <div className="text-start leading-none">
              <span className="block text-[10px] font-black uppercase opacity-70">{lang === 'ar' ? 'إجمالي' : 'Total'}</span>
              <span className="text-sm font-black uppercase">{lang === 'ar' ? 'المسجلين' : 'Users'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex bg-white/50 p-1 rounded-2xl max-w-sm mx-auto shadow-sm border border-white">
        <button onClick={() => setActiveTab('users')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${activeTab === 'users' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400'}`}>
          {t.usersTab}
        </button>
        <button onClick={() => setActiveTab('logs')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${activeTab === 'logs' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400'}`}>
          {t.logsTab} {logs.length > 0 && `(${logs.length})`}
        </button>
      </div>

      {activeTab === 'users' ? (
        <div className="grid grid-cols-1 gap-12 animate-fade-in">
          {users.length === 0 ? (
            <div className="py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-gray-200">
               <span className="text-4xl block mb-4">Empty</span>
               <p className="text-gray-400 font-bold">{lang === 'ar' ? 'لا يوجد مستخدمين مسجلين حالياً' : 'No registered users yet'}</p>
            </div>
          ) : users.map((u, i) => {
            const countryInfo = COUNTRIES.find(c => c.code === u.countryCode);
            return (
              <div key={i} className="bg-white rounded-[3.5rem] shadow-2xl border border-gray-100 overflow-hidden flex flex-col md:flex-row transition-all hover:scale-[1.01]">
                <div className="w-full md:w-80 bg-gray-50 border-r border-gray-50 flex flex-col items-center justify-center p-8 space-y-4">
                  <div className="w-48 h-48 rounded-[3rem] shadow-2xl border-8 border-white overflow-hidden bg-white">
                    {u.photo ? (
                      <img src={u.photo} className="w-full h-full object-cover" alt={u.name} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-indigo-100 text-7xl bg-gray-50">👤</div>
                    )}
                  </div>
                  <div className="text-center">
                     <h3 className="text-2xl font-black text-gray-800">{u.name}</h3>
                     <span className="bg-indigo-100 text-indigo-600 text-[10px] font-black px-4 py-1 rounded-full uppercase">
                       {u.rating ? `⭐ ${u.rating}/5` : t.unrated}
                     </span>
                  </div>
                </div>

                <div className="flex-1 p-8 md:p-12 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                         <span className="w-2 h-2 rounded-full bg-indigo-400"></span> {t.identity}
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                          <span className="text-xs font-bold text-gray-400">{t.birthDate}</span>
                          <span className="text-sm font-black text-gray-800">{u.birthDate || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                          <span className="text-xs font-bold text-gray-400">{t.country}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{countryInfo?.flag}</span>
                            <span className="text-sm font-black text-gray-800">{lang === 'ar' ? countryInfo?.nameAr : countryInfo?.nameEn}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                         <span className="w-2 h-2 rounded-full bg-green-400"></span> {t.contact}
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                          <span className="text-xs font-bold text-gray-400">{t.phone}</span>
                          <span className="text-sm font-black text-indigo-600" dir="ltr">{u.countryCode} {u.phone}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                          <span className="text-xs font-bold text-indigo-400">{t.rating}</span>
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(s => (
                              <span key={s} className={`text-sm ${u.rating && s <= u.rating ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-gray-100 space-y-4">
                     <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-400"></span> {t.family}
                     </h4>
                     {u.children && u.children.length > 0 ? (
                       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {u.children.map((c, ci) => (
                            <div key={ci} className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                               <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-xl">👶</div>
                               <div className="leading-tight">
                                  <p className="text-xs font-black text-gray-800">{c.name}</p>
                                  <p className="text-[10px] font-bold text-blue-400">{c.age} {lang === 'ar' ? 'سنوات' : 'Years Old'}</p>
                               </div>
                            </div>
                          ))}
                       </div>
                     ) : (
                       <div className="p-8 text-center bg-gray-50 rounded-[2.5rem] border border-dashed border-gray-200">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t.noChildren}</p>
                       </div>
                     )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4 animate-fade-in">
          {logs.length === 0 ? (
            <div className="py-20 text-center opacity-30">
               <span className="text-5xl block mb-4">🔕</span>
               <p className="text-sm font-bold">{lang === 'ar' ? 'لا توجد تنبيهات دخول جديدة' : 'No new login notifications'}</p>
            </div>
          ) : logs.map(log => (
            <div key={log.id} className="bg-white p-6 rounded-[2rem] border border-indigo-50 shadow-sm flex items-center justify-between group hover:border-indigo-200 transition-all">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">📲</div>
                  <div className="leading-tight">
                     <h5 className="font-black text-gray-800">{log.userName} <span className="text-[10px] text-indigo-400 font-bold ml-2">{lang === 'ar' ? 'دخل للتطبيق الآن' : 'just logged in'}</span></h5>
                     <p className="text-[10px] font-bold text-gray-400" dir="ltr">{log.phone}</p>
                  </div>
               </div>
               <div className="text-end">
                  <span className="text-[10px] font-black text-indigo-600 block">{t.loggedAt}</span>
                  <span className="text-[10px] font-bold text-gray-400">{log.timestamp}</span>
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('ar');
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthAdminMode, setIsAuthAdminMode] = useState(false);
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);
  const [loginLogs, setLoginLogs] = useState<LoginLog[]>([]);
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.AUTH);
  const [theme, setTheme] = useState<'light' | 'dark' | 'sepia'>('light');
  const [accentColor, setAccentColor] = useState('#4f46e5');
  const [brightness, setBrightness] = useState(100);
  const [notifications, setNotifications] = useState({ vitamins: true, appointments: true, fertility: true });
  const [tempRating, setTempRating] = useState(0);
  const [hasBooted, setHasBooted] = useState(false);

  // Load state on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('we_care_user');
    const savedList = localStorage.getItem('we_care_registered_users');
    const savedLogs = localStorage.getItem('we_care_login_logs');
    
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setActiveSection(AppSection.DASHBOARD);
    }
    if (savedList) setRegisteredUsers(JSON.parse(savedList));
    if (savedLogs) setLoginLogs(JSON.parse(savedLogs));
    
    setHasBooted(true);
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    if (hasBooted) {
      if (user) localStorage.setItem('we_care_user', JSON.stringify(user));
      else localStorage.removeItem('we_care_user');
      
      localStorage.setItem('we_care_registered_users', JSON.stringify(registeredUsers));
      localStorage.setItem('we_care_login_logs', JSON.stringify(loginLogs));
    }
  }, [user, registeredUsers, loginLogs, hasBooted]);

  const handleUpdateUser = (updated: Partial<User>) => {
    setUser(prev => {
      if (!prev) return null;
      const newUser = { ...prev, ...updated };
      setRegisteredUsers(prevList => prevList.map(u => u.phone === prev.phone ? newUser : u));
      return newUser;
    });
  };

  const logout = () => {
    setUser(null);
    setActiveSection(AppSection.AUTH);
    localStorage.removeItem('we_care_user');
  };

  const getThemeStyles = () => {
    switch(theme) {
      case 'dark': return 'bg-[#121212] text-white';
      case 'sepia': return 'bg-[#f4ecd8] text-[#5b4636]';
      default: return 'bg-gradient-to-tr from-[#f8faff] to-[#fff1f4] text-gray-900';
    }
  };

  const handleShare = async () => {
    const t = TRANSLATIONS[lang];
    const currentUrl = window.location.href;
    const shareUrl = (currentUrl.startsWith('http') && !currentUrl.includes('srcdoc')) 
      ? currentUrl 
      : 'https://wecaresmart.app';
    
    const shareData = { title: 'We Care Smart', text: t.share_text, url: shareUrl };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') alert(`${t.share_text} ${shareUrl}`);
      }
    } else {
      alert(`${t.share_text} ${shareUrl}`);
    }
  };

  const submitRating = (val: number) => {
    setTempRating(val);
    setTimeout(() => {
      handleUpdateUser({ rating: val });
    }, 500);
  };

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  return (
    <div className={`min-h-screen transition-all duration-500 pb-28 ${getThemeStyles()}`} style={{ filter: `brightness(${brightness}%)` }}>
      {user && !isAdmin && <VoiceWelcome lang={lang} userName={user.name} />}
      
      {activeSection === AppSection.AUTH ? (
        <div className="min-h-screen flex items-center justify-center p-4">
          {isAuthAdminMode ? (
            <AdminLoginForm 
              lang={lang} 
              accentColor={accentColor}
              onLogin={() => {
                setIsAdmin(true);
                setActiveSection(AppSection.ADMIN);
              }}
              onBack={() => setIsAuthAdminMode(false)}
            />
          ) : (
            <LoginForm 
              lang={lang} 
              setLang={setLang}
              accentColor={accentColor}
              onLogin={u => { 
                setUser(u); 
                setIsAdmin(false);
                setRegisteredUsers(prev => {
                  const exists = prev.find(existing => existing.phone === u.phone);
                  return exists ? prev : [...prev, u];
                });
                // Send Login Log for Admin
                setLoginLogs(prev => [{
                  id: Date.now().toString(),
                  userName: u.name,
                  phone: u.phone,
                  timestamp: new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US')
                }, ...prev].slice(0, 20)); // Keep only last 20
                
                setActiveSection(AppSection.DASHBOARD); 
              }} 
              onAdminClick={() => setIsAuthAdminMode(true)}
            />
          )}
        </div>
      ) : (
        <>
          {!isAdmin && (
            <nav className={`fixed bottom-0 inset-x-0 border-t p-4 px-6 z-50 rounded-t-[2.5rem] shadow-xl ${theme === 'dark' ? 'bg-[#1a1a1a] border-white/10' : 'bg-white/95 border-gray-100'}`}>
              <div className="max-w-md mx-auto flex justify-between items-center">
                {[{ id: AppSection.DASHBOARD, icon: '🏠' }, { id: AppSection.STORIES, icon: '📖' }, { id: AppSection.MEDICAL, icon: '❓' }, { id: AppSection.SETTINGS, icon: '⚙️' }].map(item => (
                  <button key={item.id} onClick={() => setActiveSection(item.id)} className="flex flex-col items-center gap-1">
                    <div className={`p-2 rounded-xl transition-all ${activeSection === item.id ? 'shadow-sm' : 'text-gray-300'}`} style={{ backgroundColor: activeSection === item.id ? accentColor + '10' : undefined, color: activeSection === item.id ? accentColor : undefined }}>
                      <span className="text-xl">{item.icon}</span>
                    </div>
                  </button>
                ))}
              </div>
            </nav>
          )}

          <main className="animate-fade-in relative">
            {activeSection === AppSection.DASHBOARD && (
              <div className="p-6 text-center animate-fade-in pt-12 max-w-md mx-auto space-y-8">
                <div className="w-56 h-56 bg-white rounded-full mx-auto p-1 shadow-2xl border-4 border-white overflow-hidden relative group">
                  <img src={user?.photo || "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?q=80&w=800&auto=format&fit=crop"} className="w-full h-full object-cover rounded-full" />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-3xl font-black text-gray-800">
                    {lang === 'ar' ? 'أهلاً بك،' : 'Welcome,'} {user?.name}
                  </h2>
                  <p className="text-indigo-600 font-bold text-xs uppercase tracking-widest">{t.welcome_mommy.split('،')[1]?.trim() || t.welcome}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: AppSection.STORIES, icon: '📖', label: t.stories, color: 'bg-indigo-600' },
                    { id: AppSection.PARENTING, icon: '🧸', label: lang === 'ar' ? 'التربية' : 'Parenting', color: 'bg-blue-500' },
                    { id: AppSection.NUTRITION, icon: '🍲', label: lang === 'ar' ? 'التغذية' : 'Nutrition', color: 'bg-green-500' },
                    { id: AppSection.LIFESTYLE, icon: '🏠', label: lang === 'ar' ? 'نمط الحياة' : 'Lifestyle', color: 'bg-indigo-400' },
                    { id: AppSection.PREGNANCY, icon: '🤰', label: lang === 'ar' ? 'الحمل' : 'Pregnancy', color: 'bg-pink-400' },
                    { id: AppSection.FERTILITY, icon: '📅', label: lang === 'ar' ? 'الخصوبة' : 'Fertility', color: 'bg-rose-400' },
                    { id: AppSection.HEALTH, icon: '⚖️', label: lang === 'ar' ? 'الصحة' : 'Health', color: 'bg-teal-500' },
                    { id: AppSection.CHATS, icon: '💬', label: lang === 'ar' ? 'المساعد' : 'Chat AI', color: 'bg-indigo-600' }
                  ].map(item => (
                    <button key={item.id} onClick={() => setActiveSection(item.id)} className={`${item.color} p-6 rounded-[2.5rem] text-white flex flex-col items-center gap-2 shadow-lg hover:scale-105 transition`}>
                      <span className="text-3xl">{item.icon}</span>
                      <span className="text-[10px] font-black uppercase">{item.label}</span>
                    </button>
                  ))}
                </div>

                <div className="p-8 bg-white/70 rounded-[3rem] border border-white space-y-6 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-110 transition-transform"></div>
                  
                  <div className="space-y-3 relative z-10">
                    <h3 className="text-sm font-black text-gray-700 uppercase tracking-widest">{t.rate_app}</h3>
                    {user?.rating ? (
                      <div className="p-4 bg-green-50 rounded-2xl border border-green-100 animate-fade-in">
                        <p className="text-xs font-bold text-green-700">✨ {t.thank_you_rating}</p>
                        <div className="flex justify-center gap-1 mt-2">
                          {[1,2,3,4,5].map(s => <span key={s} className={`text-xl ${user.rating && s <= user.rating ? 'grayscale-0' : 'grayscale'}`}>⭐</span>)}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold text-gray-400">{t.rate_us}</p>
                        <div className="flex justify-center gap-2">
                          {[1,2,3,4,5].map(star => (
                            <button 
                              key={star}
                              onClick={() => submitRating(star)}
                              className={`text-3xl transition-all hover:scale-125 ${tempRating >= star ? 'scale-110 grayscale-0' : 'grayscale opacity-30'}`}
                            >
                              ⭐
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="h-px bg-gray-100 w-1/2 mx-auto"></div>

                  <div className="space-y-4 relative z-10">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t.consultation_center}</h3>
                    <div className="flex flex-wrap gap-4">
                      <a href="https://wa.me/380947109430" target="_blank" rel="noopener noreferrer" className="flex-1 py-4 bg-[#25D366] text-white rounded-2xl font-black shadow-lg hover:scale-105 transition flex items-center justify-center gap-2">
                        <span className="text-xl">💬</span> {t.whatsapp}
                      </a>
                      <a href="https://www.facebook.com/share/17nS8WhnsW/" target="_blank" rel="noopener noreferrer" className="flex-1 py-4 bg-[#1877F2] text-white rounded-2xl font-black shadow-lg hover:scale-105 transition flex items-center justify-center gap-2">
                        <span className="text-xl">🌐</span> {t.facebook}
                      </a>
                      <button onClick={handleShare} className="w-full py-4 bg-indigo-500 text-white rounded-2xl font-black shadow-lg hover:scale-105 transition flex items-center justify-center gap-2">
                        <span className="text-xl">📤</span> {t.share_app}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeSection === AppSection.ADMIN && <AdminPanel lang={lang} users={registeredUsers} logs={loginLogs} onBackToDashboard={() => setActiveSection(AppSection.AUTH)} />}
            {activeSection === AppSection.STORIES && <div className="p-6"><StoriesSection lang={lang} /></div>}
            {activeSection === AppSection.PARENTING && <div className="p-6"><ParentingHub lang={lang} user={user!} onUpdateChildren={c => handleUpdateUser({ children: c })} onNavigate={setActiveSection} /></div>}
            {activeSection === AppSection.PREGNANCY && <div className="p-6"><PregnancyTracker lang={lang} /></div>}
            {activeSection === AppSection.LIFESTYLE && <div className="p-6"><LifestyleSection lang={lang} user={user} /></div>}
            {activeSection === AppSection.CHATS && <div className="p-6"><ChatSection lang={lang} /></div>}
            {activeSection === AppSection.MOOD && <div className="p-6"><MoodTracker lang={lang} /></div>}
            {activeSection === AppSection.MEDICAL && <div className="p-6"><MedicalTips lang={lang} /></div>}
            {activeSection === AppSection.SETTINGS && <div className="p-6"><SettingsSection lang={lang} setLang={setLang} user={user} theme={theme} setTheme={setTheme} accentColor={accentColor} setAccentColor={setAccentColor} brightness={brightness} setBrightness={setBrightness} notifications={notifications} setNotifications={setNotifications} onUpdateUser={handleUpdateUser} onLogout={logout} /></div>}
            {activeSection === AppSection.NUTRITION && <div className="p-6"><CalorieCam lang={lang} /></div>}
            {activeSection === AppSection.FERTILITY && <div className="p-6"><FertilityTracker lang={lang} /></div>}
            {activeSection === AppSection.HEALTH && <div className="p-6"><BMISection lang={lang} /></div>}
          </main>
          
          <button 
            onClick={() => {
              if (isAdmin) {
                setIsAdmin(false);
                setIsAuthAdminMode(false);
                setActiveSection(AppSection.AUTH);
              } else {
                setActiveSection(AppSection.DASHBOARD);
              }
            }} 
            className="fixed top-8 left-8 w-10 h-10 glass bg-white/95 rounded-full flex items-center justify-center shadow-lg z-50 hover:bg-white transition-colors"
          >
            ✕
          </button>
        </>
      )}
    </div>
  );
};

export default App;
