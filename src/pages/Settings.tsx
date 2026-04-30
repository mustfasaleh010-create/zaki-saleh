import { motion } from 'motion/react';
import { User, Shield, Bell, Share2, Info, Moon, Sun, Monitor, Palette } from 'lucide-react';
import { Theme, UserStats } from '../types';
import { THEMES } from '../constants';
import { cn } from '../lib/utils';

export default function Settings({ theme, setTheme, userStats }: { theme: Theme, setTheme: (t: Theme) => void, userStats: UserStats }) {
  const themeOptions: { id: Theme, label: string, icon: any }[] = [
    { id: 'dark', label: 'ليلي', icon: Moon },
    { id: 'light', label: 'نهاري', icon: Sun },
    { id: 'paper', label: 'ورق', icon: Shield },
    { id: 'amoled', label: 'أسود مطفي', icon: Monitor },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-10"
    >
      <header className="text-center space-y-4">
        <div className="w-24 h-24 rounded-full bg-emerald-500 mx-auto flex items-center justify-center text-4xl shadow-2xl border-4 border-emerald-500/20">
          👤
        </div>
        <div>
          <h1 className="text-2xl font-bold">زائر اليقين</h1>
          <p className="text-zinc-500 text-sm">ياقين 5.0.1 - مُحدث</p>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 px-2 flex items-center gap-2">
            <Palette size={14} /> المظهر والثيمات
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {themeOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setTheme(opt.id)}
              className={cn(
                "p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all",
                theme === opt.id ? "bg-emerald-500 border-emerald-500 text-white" : "bg-zinc-900 border-zinc-800 text-zinc-500"
              )}
            >
              <opt.icon size={20} />
              <span className="text-xs font-bold">{opt.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 px-2 flex items-center gap-2">
            <User size={14} /> الخصوصية والأمان
        </h2>
        {[
          { label: 'إشعارات الصلاة', icon: Bell },
          { label: 'تذكير الأذكار', icon: Share2 },
          { label: 'سياسة الخصوصية', icon: Shield },
          { label: 'عن التطبيق', icon: Info },
        ].map((item) => (
          <button
            key={item.label}
            className="w-full flex items-center justify-between p-5 bg-zinc-900 border border-zinc-800 rounded-2xl hover:border-zinc-700 transition-all group"
          >
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    <item.icon size={18} />
                </div>
                <span className="font-bold text-sm tracking-tight">{item.label}</span>
            </div>
            <div className="w-12 h-6 bg-zinc-800 rounded-full relative">
                <div className="absolute left-1 top-1 w-4 h-4 bg-zinc-600 rounded-full"></div>
            </div>
          </button>
        ))}
      </section>

      <footer className="text-center py-6 space-y-4">
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest">صُنع بكل حُب ليقين المسلم</p>
        <div className="flex justify-center gap-6">
            <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-500 cursor-pointer">📸</div>
            <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-500 cursor-pointer">🐦</div>
            <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-500 cursor-pointer">🌐</div>
        </div>
      </footer>
    </motion.div>
  );
}
