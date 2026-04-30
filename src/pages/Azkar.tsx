import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Hand, Plus, CheckCircle2, ChevronRight, Moon, Sun } from 'lucide-react';
import { MORNING_AZKAR, EVENING_AZKAR } from '../constants';
import { Zikr } from '../types';
import { cn } from '../lib/utils';

export default function Azkar({ onZikrComplete }: { onZikrComplete: () => void }) {
  const [tab, setTab] = useState<'morning' | 'evening'>('morning');
  const [counts, setCounts] = useState<Record<string, number>>({});

  const list = tab === 'morning' ? MORNING_AZKAR : EVENING_AZKAR;

  const handleIncrement = (zikr: Zikr) => {
    const current = counts[zikr.id] || 0;
    if (current < zikr.count) {
      setCounts(prev => ({ ...prev, [zikr.id]: current + 1 }));
      if (current + 1 === zikr.count) {
        onZikrComplete();
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <header className="flex justify-between items-center bg-zinc-900 border border-zinc-800 p-1.5 rounded-2xl">
          <button 
            onClick={() => setTab('morning')}
            className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all",
                tab === 'morning' ? "bg-emerald-500 text-white shadow-lg" : "text-zinc-500"
            )}
          >
              <Sun size={18} />
              <span className="font-bold text-sm">أذكار الصباح</span>
          </button>
          <button 
            onClick={() => setTab('evening')}
            className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all",
                tab === 'evening' ? "bg-indigo-500 text-white shadow-lg" : "text-zinc-500"
            )}
          >
              <Moon size={18} />
              <span className="font-bold text-sm">أذكار المساء</span>
          </button>
      </header>

      <div className="space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
                key={tab}
                initial={{ x: tab === 'morning' ? -20 : 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: tab === 'morning' ? 20 : -20, opacity: 0 }}
                className="space-y-3"
            >
                {list.map((zikr) => {
                    const current = counts[zikr.id] || 0;
                    const isDone = current >= zikr.count;

                    return (
                        <button
                            key={zikr.id}
                            disabled={isDone}
                            onClick={() => handleIncrement(zikr)}
                            className={cn(
                                "w-full text-right p-6 rounded-3xl border transition-all relative overflow-hidden group",
                                isDone 
                                    ? "bg-zinc-800/20 border-zinc-800/50 grayscale opacity-50" 
                                    : "bg-zinc-900 border-zinc-800 hover:border-emerald-500/50"
                            )}
                        >
                            <div className="relative z-10 flex flex-col gap-4">
                                <p className="text-xl leading-loose font-quran">{zikr.text}</p>
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] uppercase font-bold text-zinc-500">التكرار</span>
                                        <div className="flex gap-1">
                                            <span className={cn("text-lg font-bold", isDone ? "text-emerald-500" : "text-white")}>
                                                {current}
                                            </span>
                                            <span className="text-zinc-500 text-lg">/ {zikr.count}</span>
                                        </div>
                                    </div>
                                    <div className={cn(
                                        "w-12 h-12 rounded-full flex items-center justify-center transition-all",
                                        isDone ? "bg-emerald-500" : "bg-zinc-800 group-active:scale-90"
                                    )}>
                                        {isDone ? <CheckCircle2 size={24} className="text-white" /> : <Plus size={24} className="text-emerald-500" />}
                                    </div>
                                </div>
                            </div>
                            
                            {/* Progress bar background */}
                            {!isDone && (
                                <div 
                                    className="absolute bottom-0 right-0 left-0 h-1 bg-emerald-500/20 transition-all"
                                    style={{ width: `${(current / zikr.count) * 100}%` }}
                                />
                            )}
                        </button>
                    )
                })}
            </motion.div>
          </AnimatePresence>
      </div>
    </motion.div>
  );
}
