import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation, Clock, ChevronDown } from 'lucide-react';
import { prayerService } from '../services/prayerService';
import { PrayerTimes } from '../types';
import { cn } from '../lib/utils';

export default function Prayer() {
  const [times, setTimes] = useState<PrayerTimes | null>(null);
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(
    { lat: 31.9453666, lng: 35.9283716 } // Default to Amman, Jordan
  );
  const [error, setError] = useState<string | null>(null);
  const [nextPrayer, setNextPrayer] = useState<{ name: string, time: string, remaining: string } | null>(null);
  const [qibla, setQibla] = useState<number | null>(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setError("يرجى تفعيل الموقع لعرض أوقات الصلاة")
      );
    }
  }, []);

  useEffect(() => {
    if (location) {
      prayerService.getPrayerTimes(location.lat, location.lng).then(setTimes);
      setQibla(prayerService.calculateQibla(location.lat, location.lng));
    }
  }, [location]);

  useEffect(() => {
    const updateNextPrayer = () => {
      if (!times) return;
      const now = new Date();
      const prayers = [
        { id: 'Fajr', name: 'الفجر', time: times.Fajr },
        { id: 'Sunrise', name: 'الشروق', time: times.Sunrise },
        { id: 'Dhuhr', name: 'الظهر', time: times.Dhuhr },
        { id: 'Asr', name: 'العصر', time: times.Asr },
        { id: 'Maghrib', name: 'المغرب', time: times.Maghrib },
        { id: 'Isha', name: 'العشاء', time: times.Isha },
      ];

      for (const prayer of prayers) {
        const [hours, minutes] = prayer.time.split(':').map(Number);
        const pDate = new Date();
        pDate.setHours(hours, minutes, 0);

        if (pDate > now) {
          const diff = pDate.getTime() - now.getTime();
          const h = Math.floor(diff / (1000 * 60 * 60));
          const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          setNextPrayer({ 
            name: prayer.name, 
            time: prayer.time,
            remaining: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
          });
          return;
        }
      }
      // If none found today, next is Fajr tomorrow
      setNextPrayer({ name: 'الفجر', time: times.Fajr, remaining: '--:--' });
    };

    updateNextPrayer();
    const interval = setInterval(updateNextPrayer, 60000);
    return () => clearInterval(interval);
  }, [times]);

  const prayerNames: Record<string, string> = {
    Fajr: 'الفجر',
    Sunrise: 'الشروق',
    Dhuhr: 'الظهر',
    Asr: 'العصر',
    Maghrib: 'المغرب',
    Isha: 'العشاء'
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <header className="text-center space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Prayer Times</h1>
        {location ? (
           <div className="flex items-center justify-center gap-1 text-brand-primary/60 text-[10px] font-bold uppercase tracking-widest">
              <MapPin size={10} />
              <span>Cairo, Egypt</span>
           </div>
        ) : error ? (
            <div className="text-red-500 text-[10px] uppercase font-bold tracking-widest">{error}</div>
        ) : (
            <div className="text-brand-primary/40 animate-pulse text-[10px] uppercase font-bold tracking-widest">Locating...</div>
        )}
      </header>

      {/* Main Prayer Card */}
      <div className="bg-brand-primary rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full"></div>
          <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] uppercase tracking-widest text-brand-accent font-bold">Next Prayer</span>
                  <div className="text-[10px] bg-white/10 px-2 py-1 rounded">
                      {nextPrayer ? `${nextPrayer.name} in ${nextPrayer.remaining}` : '---'}
                  </div>
              </div>
              <div className="space-y-1">
                  <h2 className="text-4xl font-bold italic font-quran">{nextPrayer?.name || '---'}</h2>
              </div>
              <div className="flex items-end gap-2">
                  <span className="text-3xl font-black">{nextPrayer?.time || '--:--'}</span>
                  <span className="text-white/40 text-[10px] mb-1 uppercase font-bold">PM</span>
              </div>
          </div>
          <Navigation className="absolute -bottom-10 -right-10 w-48 h-48 opacity-10 rotate-45" />
      </div>

      {/* Times List */}
      <div className="bg-white border border-brand-border rounded-3xl overflow-hidden shadow-sm">
        {times ? Object.entries(prayerNames).map(([key, label], idx) => (
            <div 
                key={key}
                className={cn(
                    "flex justify-between items-center p-5 transition-all text-sm",
                    key === 'Asr' ? "bg-brand-card text-brand-primary" : "text-brand-primary/60",
                    idx !== 0 && "border-t border-brand-border/50"
                )}
            >
                <div className="flex items-center gap-3">
                    <span className={cn("font-bold", key === 'Asr' && "text-brand-primary")}>{label}</span>
                </div>
                <span className="font-mono">{times[key as keyof PrayerTimes]}</span>
            </div>
        )) : (
            [1,2,3,4,5,6].map(i => <div key={i} className="h-14 border-b border-brand-border/30 last:border-0 bg-white animate-pulse"></div>)
        )}
      </div>

      {/* Qibla Section */}
      <section className="bg-brand-card border border-[#E9E4DB] rounded-3xl p-6 text-center space-y-4 shadow-sm">
        <h3 className="text-[10px] uppercase tracking-widest text-brand-primary/60 font-bold">Qibla Direction</h3>
        <div className="relative w-36 h-36 mx-auto">
            <div className="absolute inset-0 rounded-full border border-brand-border border-dashed"></div>
            <motion.div 
                animate={{ rotate: qibla || 0 }}
                className="absolute inset-0 flex items-center justify-center"
            >
                <Navigation size={32} className="text-brand-primary fill-brand-primary" />
            </motion.div>
        </div>
        <p className="text-[10px] text-brand-primary/40 font-bold uppercase tracking-widest">Align your device</p>
      </section>
    </motion.div>
  );
}
