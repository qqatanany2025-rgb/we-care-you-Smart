
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Language } from "../types";

// Always use process.env.API_KEY directly for client initialization as per coding guidelines.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// Handle AI errors with fallback to English for non-Arabic languages
const handleAIError = (err: any, lang: Language) => {
  console.error("Gemini API Error:", err);
  const errorStr = String(err);
  if (errorStr.includes("429") || errorStr.includes("RESOURCE_EXHAUSTED")) {
    return lang === 'ar' 
      ? "⚠️ نفذت حصة الاستخدام المجانية حالياً. يرجى المحاولة مرة أخرى لاحقاً أو استخدام مفتاح API خاص." 
      : "⚠️ API Quota exceeded. Please try again later or use your own API key.";
  }
  return lang === 'ar' 
    ? "❌ حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى." 
    : "❌ An unexpected error occurred. Please try again.";
};

// Basic Text/Chat with Flash - Support full Language type
export const getQuickAdvice = async (prompt: string, lang: Language) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: `You are a friendly AI assistant in a family-oriented app. Language: ${lang}.`,
      },
    });
    return response.text;
  } catch (err) {
    return handleAIError(err, lang);
  }
};

// Search Grounding for Weather/News - Support full Language type
export const getGroundingData = async (query: string, lang: Language = 'ar') => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    const urls = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => chunk.web?.uri).filter(Boolean) || [];
    return { text: response.text, urls };
  } catch (err) {
    return { text: handleAIError(err, lang), urls: [] };
  }
};

// Image Analysis for Calories/Nutrition - Support full Language type
export const analyzeMeal = async (base64Image: string, lang: Language) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
          { text: `Analyze the calories and nutrients in this meal. Provide specific tips about the dish and a healthy alternative suggestion. Language: ${lang}. Format as JSON.` }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            calories: { type: Type.NUMBER },
            nutrients: { type: Type.ARRAY, items: { type: Type.STRING } },
            dishTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            healthyAlternative: { type: Type.STRING },
            advice: { type: Type.STRING }
          },
          required: ["calories", "nutrients", "dishTips", "healthyAlternative", "advice"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (err) {
    return { 
      calories: 0, 
      nutrients: [], 
      dishTips: [],
      healthyAlternative: "",
      advice: handleAIError(err, lang) 
    };
  }
};

// TTS for Welcome Message
export const generateWelcomeSpeech = async (text: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say in a cute young child's voice: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (err) {
    console.error("TTS Error:", err);
    return null;
  }
};

// Image Generation for Romantic/Health/Pregnancy Visuals
export const generateVisual = async (prompt: string, size: '1K' | '2K' | '4K' = '1K', ratio: string = '1:1') => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: ratio as any,
        }
      }
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (err) {
    console.error("Image Gen Error:", err);
  }
  return null;
};
