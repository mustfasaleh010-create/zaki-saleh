import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { quranService } from '../services/quranService';
import { UserStats, Ayah } from '../types';
import { BookOpen, Trophy, Flame, ChevronLeft, RefreshCcw, TrendingUp } from 'lucide-react';
import { AQEEDAH_LESSONS } from '../constants';
import { cn } from '../lib/utils';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from 'recharts';

import { useNavigate } from 'react-router-dom';

export default function Home({ userStats }: { userStats: UserStats }) {
  const [dailyAyah, setDailyAyah] = useState<{ text: string, surah: string, number: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Mock data for the chart - based on userStats for the last day
  const chartData = [
    { day: 'س', val: 12 },
    { day: 'ح', val: 15 },
    { day: 'ن', val: 8 },
    { day: 'ث', val: 20 },
    { day: 'ر', val: userStats.ayahsRead },
  ];

  useEffect(() => {
    refreshAyah();
  }, []);

  const refreshAyah = async () => {
    setLoading(true);
    const ayah = await quranService.getDailyAyah();
    setDailyAyah(ayah);
    setLoading(false);
  };

  const todayLesson = AQEEDAH_LESSONS[0]; // Simplified: get lesson based on level/day
  const lastRead = JSON.parse(localStorage.getItem('yaqeen_last_read') || 'null');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <header className="flex justify-between items-center py-4 border-b border-brand-border mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center text-white font-bold text-xl">ي</div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Yaqeen <span className="text-brand-accent text-xs font-medium">v5.0.1</span></h1>
            <p className="text-[10px] text-brand-primary/60 uppercase tracking-widest">Spiritual Companion</p>
          </div>
        </div>
      </header>

      {/* Continue Reading Button */}
      <AnimatePresence>
        {lastRead && (
          <motion.button
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onClick={() => navigate(`/quran/${lastRead.type}/${lastRead.id}`)}
            className="w-full bg-brand-accent text-brand-primary p-4 rounded-3xl flex items-center justify-between shadow-lg overflow-hidden border border-brand-primary/10 group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-primary/10 rounded-xl flex items-center justify-center">
                <BookOpen size={18} className="text-brand-primary" />
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">أكمل القراءة • Resume</p>
                <p className="font-bold text-sm">{lastRead.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
               <span className="text-[10px] font-bold opacity-40">{new Date(lastRead.timestamp).toLocaleDateString()}</span>
               <ChevronLeft size={16} className="group-hover:translate-x-[-4px] transition-transform" />
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-brand-border rounded-3xl p-5 flex flex-col gap-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-brand-primary/60 font-bold">أيام متتالية</span>
            <span className="text-lg">🔥</span>
          </div>
          <span className="text-3xl font-bold text-brand-primary">{userStats.streak}</span>
        </div>
        <div className="bg-white border border-brand-border rounded-3xl p-5 flex flex-col gap-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-brand-primary/60 font-bold">نقاط اليقين</span>
            <span className="text-lg text-brand-accent">⭐</span>
          </div>
          <span className="text-3xl font-bold text-brand-primary">{userStats.points}</span>
        </div>
      </div>

      {/* Progress Chart */}
      <section className="bg-white border border-brand-border rounded-3xl p-6 space-y-4 shadow-sm">
        <div className="flex justify-between items-center">
            <h2 className="text-[10px] uppercase tracking-widest text-brand-primary/60 font-bold">نشاط القراءة</h2>
            <div className="flex items-center gap-1 text-brand-accent text-[10px] font-bold">
                <TrendingUp size={12} />
                <span>+12%</span>
            </div>
        </div>
        <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                    <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                            <Cell 
                                key={`cell-${index}`} 
                                fill={index === chartData.length - 1 ? '#1B4332' : '#F3F0E9'} 
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
      </section>

      {/* Daily Ayah Card */}
      <section className="bg-brand-card border border-[#E9E4DB] rounded-3xl p-8 space-y-6 relative overflow-hidden flex flex-col justify-center min-h-[200px]">
        <div className="flex justify-between items-center">
          <span className="text-[10px] uppercase tracking-widest text-brand-accent font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-accent"></span> آية اليوم • Daily Ayah
          </span>
          <button onClick={refreshAyah} className="text-brand-primary/40 hover:text-brand-primary transition-colors">
            <RefreshCcw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
        
        {dailyAyah ? (
          <div className="space-y-6">
            <p className="text-3xl font-quran leading-loose text-center py-2 italic text-[#2D3A3A]">
               ﴿ {dailyAyah.text} ﴾
            </p>
            <div className="flex justify-between items-center border-t border-[#E9E4DB] pt-4">
              <p className="text-[11px] text-brand-primary/70">سورة {dailyAyah.surah} — آية {dailyAyah.number}</p>
              <div className="flex gap-2">
                 <button className="px-3 py-1.5 bg-white rounded-full text-[10px] font-bold border border-brand-border hover:bg-brand-bg transition-colors">تفسير</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-brand-accent border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </section>

      {/* Islamic AI Call to Action */}
      <section className="bg-brand-primary rounded-3xl p-6 text-white overflow-hidden relative shadow-xl">
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-brand-accent font-bold">Islamic AI Assistant</span>
            <span className="bg-white/10 text-white px-2 py-1 rounded text-[10px] font-bold uppercase transition-transform hover:scale-110 cursor-default">NEW</span>
          </div>
          <h3 className="text-xl font-bold">ياقين AI — مساعدك الذكي</h3>
          <p className="text-white/70 text-sm leading-relaxed">
            اطرح أي سؤال ديني أو فقهي واحصل على إجابات موثوقة مبنية على الكتاب والسنة بلمسة واحدة.
          </p>
          <button 
            onClick={() => navigate('/ai')}
            className="w-full py-3 bg-brand-accent text-brand-primary rounded-xl text-[10px] font-bold uppercase tracking-wider hover:brightness-110 transition-all shadow-lg"
          >
              استشر ياقين AI الآن
          </button>
        </div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
      </section>
      
      {/* Quick Access */}
      <div className="grid grid-cols-4 gap-4 pb-4">
          {[
              { label: 'QURAN', icon: '📖', to: '/quran' },
              { label: 'PRAYER', icon: '🕌', to: '/prayer' },
              { label: 'AZKAR', icon: '🤲', to: '/azkar' },
              { label: 'Yaqeen AI', icon: '✨', to: '/ai' },
          ].map((item) => (
              <div 
                key={item.label} 
                onClick={() => navigate(item.to)}
                className="flex flex-col items-center gap-2 cursor-pointer group"
              >
                  <div className="w-14 h-14 rounded-2xl bg-white border border-brand-border flex items-center justify-center text-xl shadow-sm group-hover:border-brand-primary group-hover:shadow-md transition-all">
                      {item.icon}
                  </div>
                  <span className="text-[9px] font-bold text-brand-primary/60 tracking-tighter sm:tracking-widest uppercase">{item.label}</span>
              </div>
          ))}
      </div>
    </motion.div>
  );
}
