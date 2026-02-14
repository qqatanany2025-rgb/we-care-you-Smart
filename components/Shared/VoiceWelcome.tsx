
import React, { useEffect } from 'react';
import { generateWelcomeSpeech } from '../../services/geminiService';
import { TRANSLATIONS } from '../../constants';
import { Language } from '../../types';

interface Props {
  lang: Language;
  userName?: string;
}

const VoiceWelcome: React.FC<Props> = ({ lang, userName }) => {
  useEffect(() => {
    const playWelcome = async () => {
      try {
        const template = TRANSLATIONS[lang].welcome_mommy;
        const text = template.replace('{name}', userName || '');
        const base64Audio = await generateWelcomeSpeech(text);
        if (base64Audio) {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          const binary = atob(base64Audio);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          const dataInt16 = new Int16Array(bytes.buffer);
          const buffer = audioCtx.createBuffer(1, dataInt16.length, 24000);
          const channelData = buffer.getChannelData(0);
          for (let i = 0; i < dataInt16.length; i++) {
            channelData[i] = dataInt16[i] / 32768.0;
          }
          const source = audioCtx.createBufferSource();
          source.buffer = buffer;
          source.connect(audioCtx.destination);
          source.start();
        }
      } catch (err) {
        console.error("Speech error", err);
      }
    };

    const trigger = () => {
      playWelcome();
      window.removeEventListener('click', trigger);
    };
    window.addEventListener('click', trigger);
    
    return () => window.removeEventListener('click', trigger);
  }, [lang, userName]);

  return null;
};

export default VoiceWelcome;
