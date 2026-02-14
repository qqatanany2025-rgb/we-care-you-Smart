
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Language } from '../../types';

interface Props {
  lang: Language;
}

interface Message {
  role: 'user' | 'model';
  parts: { text?: string; inlineData?: { data: string; mimeType: string } }[];
}

const ChatSection: React.FC<Props> = ({ lang }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachedImage, setAttachedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [attachedAudio, setAttachedAudio] = useState<{ data: string; mimeType: string } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setAttachedImage({ data: base64, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          setAttachedAudio({ data: base64, mimeType: 'audio/webm' });
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !attachedImage && !attachedAudio) || loading) return;

    const userParts: any[] = [];
    if (input.trim()) userParts.push({ text: input.trim() });
    if (attachedImage) userParts.push({ inlineData: attachedImage });
    if (attachedAudio) userParts.push({ inlineData: attachedAudio });

    const newUserMessage: Message = { role: 'user', parts: userParts };
    setMessages(prev => [...prev, newUserMessage]);
    
    setInput('');
    setAttachedImage(null);
    setAttachedAudio(null);
    setLoading(true);

    try {
      // Use process.env.API_KEY directly for initialization as per guidelines.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const history = messages.map(m => ({
        role: m.role,
        parts: m.parts.map(p => {
          if (p.text) return { text: p.text };
          if (p.inlineData) return { inlineData: p.inlineData };
          return p;
        })
      }));

      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: [...history, { role: 'user', parts: userParts }],
        config: {
          systemInstruction: lang === 'ar' 
            ? 'أنت مساعد ذكي ودود في تطبيق We Care Smart. مهمتك مساعدة العائلات والأمهات بنصائح ذكية حول الصحة والتربية ونمط الحياة. يمكنك تحليل النصوص والصور والمقاطع الصوتية التي يرسلها المستخدم. اجعل إجاباتك مختصرة ومفيدة.'
            : 'You are a friendly smart assistant in the We Care Smart app. Your mission is to help families and mothers with smart advice on health, parenting, and lifestyle. You can analyze text, images, and audio clips sent by the user. Keep your answers concise and helpful.',
        }
      });

      let fullText = '';
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: '' }] }]);

      for await (const chunk of responseStream) {
        // Correctly handle chunk from GenerateContentResponse as per extract output guidelines
        const c = chunk as GenerateContentResponse;
        fullText += c.text;
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1].parts = [{ text: fullText }];
          return updated;
        });
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: lang === 'ar' ? 'عذراً، حدث خطأ في معالجة طلبك.' : 'Sorry, an error occurred processing your request.' }] }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass bg-white/95 rounded-[2.5rem] shadow-2xl flex flex-col h-[650px] max-w-md mx-auto overflow-hidden border border-white animate-fade-in">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 bg-indigo-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xl">💬</div>
          <div>
            <h2 className="font-black text-indigo-900 leading-tight">{lang === 'ar' ? 'تواصل ذكي' : 'Smart Chat'}</h2>
            <p className="text-[10px] text-indigo-600 font-bold uppercase">{lang === 'ar' ? 'تحليل نصوص، صور وأصوات' : 'Text, Image & Audio Analysis'}</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/30">
        {messages.length === 0 && (
          <div className="text-center py-20 opacity-50 flex flex-col items-center">
            <span className="text-5xl mb-4">✨</span>
            <p className="text-sm font-bold text-indigo-800 max-w-[200px]">
              {lang === 'ar' ? 'اسألني أي شيء، أو أرسل صورة لوجبتك، أو رسالة صوتية لتحليلها' : 'Ask me anything, or send a meal photo or voice note for analysis'}
            </p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
            <div className={`max-w-[85%] p-4 rounded-3xl shadow-sm space-y-2 ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-white text-gray-800 rounded-bl-none border border-indigo-50'
            }`}>
              {m.parts.map((part, pi) => (
                <div key={pi}>
                  {part.text && <p className="text-sm leading-relaxed whitespace-pre-wrap">{part.text}</p>}
                  {part.inlineData && part.inlineData.mimeType.startsWith('image/') && (
                    <img 
                      src={`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`} 
                      className="rounded-xl max-w-full h-auto mt-2 border-2 border-white/20" 
                      alt="Attachment"
                    />
                  )}
                  {part.inlineData && part.inlineData.mimeType.startsWith('audio/') && (
                    <div className="bg-black/10 p-2 rounded-xl flex items-center gap-2 mt-2">
                      <span className="text-lg">🎵</span>
                      <span className="text-xs">{lang === 'ar' ? 'رسالة صوتية' : 'Voice Message'}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {loading && messages[messages.length-1]?.role === 'user' && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white p-4 rounded-3xl rounded-bl-none border border-indigo-50 text-indigo-300">
              {lang === 'ar' ? 'جاري التفكير...' : 'Thinking...'}
            </div>
          </div>
        )}
      </div>

      {/* Attachment Previews */}
      {(attachedImage || attachedAudio) && (
        <div className="p-2 px-4 bg-indigo-50/50 flex gap-3 border-t border-gray-100">
          {attachedImage && (
            <div className="relative group">
              <img src={`data:${attachedImage.mimeType};base64,${attachedImage.data}`} className="w-16 h-16 object-cover rounded-xl border-2 border-white shadow-md" />
              <button onClick={() => setAttachedImage(null)} className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs shadow-lg">✕</button>
            </div>
          )}
          {attachedAudio && (
            <div className="relative flex items-center gap-2 bg-white p-2 rounded-xl border border-indigo-100 shadow-sm">
              <span className="text-xl">🎙️</span>
              <span className="text-xs font-bold text-indigo-600">{lang === 'ar' ? 'صوت جاهز' : 'Audio Ready'}</span>
              <button onClick={() => setAttachedAudio(null)} className="ml-2 text-red-500">✕</button>
            </div>
          )}
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <form onSubmit={sendMessage} className="flex flex-col gap-3">
          <div className="flex gap-2">
            <input 
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={lang === 'ar' ? 'اكتب رسالتك هنا...' : 'Type your message...'}
              className="flex-1 p-4 bg-gray-50 rounded-2xl text-gray-900 border-2 border-transparent focus:border-indigo-400 outline-none transition shadow-inner"
            />
            <button 
              type="submit"
              disabled={loading || (!input.trim() && !attachedImage && !attachedAudio)}
              className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-indigo-700 active:scale-95 disabled:opacity-50 transition"
            >
              {lang === 'ar' ? '⌫' : '→'}
            </button>
          </div>
          
          <div className="flex justify-between items-center px-1">
            <div className="flex gap-3">
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 text-indigo-600 font-bold text-sm bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 transition"
              >
                <span>📷</span>
                <span>{lang === 'ar' ? 'صورة' : 'Image'}</span>
              </button>
              <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />

              <button 
                type="button"
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onTouchStart={startRecording}
                onTouchEnd={stopRecording}
                className={`flex items-center gap-2 font-bold text-sm px-4 py-2 rounded-xl transition ${
                  isRecording 
                    ? 'bg-red-500 text-white animate-pulse shadow-inner' 
                    : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                }`}
              >
                <span>{isRecording ? '⏹' : '🎤'}</span>
                <span>{isRecording ? (lang === 'ar' ? 'سجل...' : 'Recording...') : (lang === 'ar' ? 'صوت' : 'Voice')}</span>
              </button>
            </div>
            
            <p className="text-[10px] text-gray-400 italic">
              {lang === 'ar' ? 'اضغط مع الاستمرار للتسجيل' : 'Hold to record'}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatSection;
