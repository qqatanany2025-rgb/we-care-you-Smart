
export type Language = 'ar' | 'en' | 'fr' | 'es' | 'tr' | 'ru' | 'uk' | 'ckb';

export interface Child {
  id: string;
  name: string;
  age: number;
  photo?: string;
  traits?: string[];
}

export interface User {
  name: string;
  phone: string;
  countryCode: string;
  birthDate?: string;
  photo?: string;
  children?: Child[];
  rating?: number;
}

export interface HealthStats {
  age: number;
  weight: number;
  height: number;
  gender: 'male' | 'female';
}

export enum AppSection {
  AUTH = 'auth',
  DASHBOARD = 'dashboard',
  HEALTH = 'health',
  PREGNANCY = 'pregnancy',
  NUTRITION = 'nutrition',
  LIFESTYLE = 'lifestyle',
  CHATS = 'chats',
  SETTINGS = 'settings',
  MOOD = 'mood',
  MEDICAL = 'medical',
  ADMIN = 'admin',
  FERTILITY = 'fertility',
  PARENTING = 'parenting',
  STORIES = 'stories'
}
