
import React, { useRef, useState } from 'react';
import { Language, User } from '../../types';
import { TRANSLATIONS, COUNTRIES } from '../../constants';

interface Props {
  lang: Language;
  setLang: (l: Language) => void;
  user: User | null;
  theme: 'light' | 'dark' | 'sepia';
  setTheme: (t: 'light' | 'dark' | 'sepia') => void;
  accentColor: string;
  setAccentColor: (c: string) => void;
  brightness: number;
  setBrightness: (b: number) => void;
  notifications: {
    vitamins: boolean;
    appointments: boolean;
    fertility: boolean;
  };
  setNotifications: (n: any) => void;
  onUpdateUser?: (updated: Partial<User>) => void;
  onLogout?: () => void;
}

const SettingsSection: React.FC<Props> = ({ 
  lang, setLang, user, 
  theme, setTheme, 
  accentColor, setAccentColor,
  brightness, setBrightness,
  notifications, setNotifications,
  onUpdateUser,
  onLogout
}) => {
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  const translations = (TRANSLATIONS[lang] || TRANSLATIONS.en) as any;
  const t = {
    ...translations,
    ar: {
      ...translations,
      title: 'إعدادات التحكم',
      profile: 'الملف الشخصي',
      appearance: 'المظهر والسمات',
      language: 'اللغة',
      theme: 'الوضع',
      accent: 'لون التمييز',
      brightness: 'السطوع',
      notifications: 'التنبيهات والاشعارات',
      vitamins: 'تنبيه الفيتامينات',
      appointments: 'تنبيه المواعيد',
      fertility: 'تنبيهات الخصوبة',
      save: 'حفظ الإعدادات',
      light: 'نهاري',
      dark: 'ليلي',
      sepia: 'حماية العين',
      changePhoto: 'تغيير الصورة',
      camera: 'كاميرا',
      gallery: 'الاستوديو',
      logout: 'تسجيل الخروج'
    },
    en: {
      ...translations,
      title: 'Control Panel',
      profile: 'User Profile',
      appearance: 'Appearance & Themes',
      language: 'Language',
      theme: 'Mode',
      accent: 'Accent Color',
      brightness: 'Brightness',
      notifications: 'Notifications',
      vitamins: 'Vitamins Alert',
      appointments: 'Appointments Alert',
      fertility: 'Fertility Alerts',
      save: 'Save Settings',
      light: 'Light',
      dark: 'Dark',
      sepia: 'Sepia',
      changePhoto: 'Change Photo',
      camera: 'Camera',
      gallery: 'Gallery',
      logout: 'Logout'
    },
    ckb: {
      ...translations,
      title: 'ڕێکخستنەکان',
      language: 'زمان',
      theme: 'شێواز',
      logout: 'چوونە دەرەوە'
    }
  }[lang] || translations;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUpdateUser) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ photo: reader.result as string });
        setShowPhotoPicker(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const langMap: Record<Language, string> = {
    ar: 'العربية', en: 'English', fr: 'Français', es: 'Español', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', ckb: 'کوردی'
  };

  return (
    <div className="max-w-md mx-auto space-y-6 animate-fade-in pb-12">
      <div className="glass bg-white/95 p-6 rounded-[3rem] shadow-xl border-t-8" style={{ borderColor: accentColor }}>
        <h2 className="text-2xl font-black mb-6 text-gray-800 text-center flex items-center justify-center gap-2">
           ⚙️ {t.title}
        </h2>

        <div className="p-5 bg-gray-50 rounded-[2rem] border border-gray-100 flex items-center gap-4 mb-8">
           <div 
            onClick={() => setShowPhotoPicker(!showPhotoPicker)}
            className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 overflow-hidden cursor-pointer relative group"
           >
             {user?.photo ? (
               <img src={user.photo} alt="User" className="w-full h-full object-cover" />
             ) : (
               <span className="text-2xl">👤</span>
             )}
             <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-white text-[8px] font-black uppercase text-center">{t.changePhoto}</span>
             </div>
           </div>
           
           <div>
             <h3 className="font-black text-gray-800 leading-none">{user?.name || 'Guest'}</h3>
             <p className="text-xs font-bold text-gray-400 mt-1" dir="ltr">{user?.countryCode} {user?.phone}</p>
           </div>
        </div>

        {showPhotoPicker && (
          <div className="flex justify-center gap-4 mb-8 animate-slide-up">
            <button onClick={() => cameraInputRef.current?.click()} className="flex-1 py-3 bg-indigo-50 text-indigo-600 rounded-2xl font-bold text-xs">📸 {t.camera}</button>
            <button onClick={() => fileInputRef.current?.click()} className="flex-1 py-3 bg-pink-50 text-pink-600 rounded-2xl font-bold text-xs">🖼️ {t.gallery}</button>
            <input type="file" ref={cameraInputRef} onChange={handlePhotoUpload} accept="image/*" capture="user" className="hidden" />
            <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
          </div>
        )}

        <div className="space-y-6">
          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t.appearance}</h4>
            <div className="flex bg-gray-100 p-1 rounded-2xl">
              {(['light', 'dark', 'sepia'] as const).map((m) => (
                <button key={m} onClick={() => setTheme(m)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${theme === m ? 'bg-white shadow-sm' : 'text-gray-400'}`} style={{ color: theme === m ? accentColor : undefined }}>{t[m]}</button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t.language}</h4>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(langMap) as Language[]).map(l => (
                <button 
                  key={l} 
                  onClick={() => setLang(l)} 
                  className={`flex-1 min-w-[100px] py-3 rounded-2xl font-black text-[10px] transition-all ${lang === l ? 'text-white shadow-lg scale-105' : 'bg-gray-50 text-gray-400'}`} 
                  style={{ backgroundColor: lang === l ? accentColor : undefined }}
                >
                  {langMap[l]}
                </button>
              ))}
            </div>
          </section>

          <section className="p-6 bg-rose-50/50 rounded-[2.5rem] border border-rose-100 text-center space-y-3">
             <button onClick={onLogout} className="w-full py-4 text-rose-600 font-black border-2 border-rose-100 rounded-2xl hover:bg-rose-50 transition active:scale-95">
               {t.logout}
             </button>
          </section>
        </div>

        <button className="w-full mt-8 py-5 text-white rounded-[2rem] font-black shadow-xl hover:scale-[1.02] transition active:scale-95" style={{ backgroundColor: accentColor }}>
          {t.save}
        </button>
      </div>
    </div>
  );
};

export default SettingsSection;
