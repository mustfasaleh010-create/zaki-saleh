export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  page: number;
}

export interface PrayerTimes {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Sunset: string;
  Maghrib: string;
  Isha: string;
  Imsak: string;
  Midnight: string;
}

export interface Zikr {
  id: string;
  text: string;
  count: number;
  description?: string;
  category: 'morning' | 'evening';
}

export interface AqeedahLesson {
  id: string;
  title: string;
  level: number;
  content: string;
  practicalApplication: string;
  category: string;
}

export type Theme = 'dark' | 'light' | 'paper' | 'amoled';

export interface UserStats {
  streak: number;
  ayahsRead: number;
  azkarCompleted: number;
  points: number;
  lastVisit: string;
}
