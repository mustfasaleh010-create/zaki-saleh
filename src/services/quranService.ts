/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Surah, Ayah } from '../types';

const BASE_URL = 'https://api.alquran.cloud/v1';

export const quranService = {
  async getSurahs(): Promise<Surah[]> {
    const response = await fetch(`${BASE_URL}/surah`);
    const data = await response.json();
    return data.data;
  },

  async getSurahDetails(number: number): Promise<{ ayahs: Ayah[], info: Surah }> {
    const response = await fetch(`${BASE_URL}/surah/${number}`);
    const data = await response.json();
    return { ayahs: data.data.ayahs, info: data.data };
  },

  async getDailyAyah(): Promise<{ text: string, surah: string, number: number }> {
    // Standard random ayah or random number between 1 and 6236
    const randomAyah = Math.floor(Math.random() * 6236) + 1;
    const response = await fetch(`${BASE_URL}/ayah/${randomAyah}/editions/quran-simple-clean`);
    const data = await response.json();
    const ayah = data.data[0];
    return {
      text: ayah.text,
      surah: ayah.surah.name,
      number: ayah.numberInSurah
    };
  }
};
