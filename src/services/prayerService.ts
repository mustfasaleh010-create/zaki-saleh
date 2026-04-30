/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PrayerTimes } from '../types';

const BASE_URL = 'https://api.aladhan.com/v1';

export const prayerService = {
  async getPrayerTimes(lat: number, lng: number): Promise<PrayerTimes> {
    const response = await fetch(`${BASE_URL}/timings?latitude=${lat}&longitude=${lng}&method=4`);
    const data = await response.json();
    return data.data.timings;
  },

  calculateQibla(lat: number, lng: number): number {
    const kaabaLat = 21.4225;
    const kaabaLng = 39.8262;
    
    const φ1 = lat * Math.PI / 180;
    const φ2 = kaabaLat * Math.PI / 180;
    const Δλ = (kaabaLng - lng) * Math.PI / 180;

    const y = Math.sin(Δλ);
    const x = Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(Δλ);
    let qibla = Math.atan2(y, x) * 180 / Math.PI;
    
    return (qibla + 360) % 360;
  }
};
