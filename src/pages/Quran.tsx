import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { quranService } from '../services/quranService';
import { Surah, Ayah } from '../types';
import { Search, ChevronLeft, Settings, Play, Pause, ArrowDown } from 'lucide-react';
import { cn } from '../lib/utils';

function SurahList() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [view, setView] = useState<'surah' | 'juz' | 'page'>('surah');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    quranService.getSurahs().then(setSurahs);
  }, []);

  const filteredSurahs = surahs.filter(s => 
    s.name.includes(searchTerm) || 
    s.englishName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex bg-brand-card rounded-2xl p-1 border border-brand-border">
          {([
              { id: 'surah', label: 'السور' },
              { id: 'juz', label: 'الأجزاء' },
              { id: 'page', label: 'الصفحات' }
          ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setView(tab.id)}
                className={cn(
                    "flex-1 py-2 text-xs font-bold transition-all rounded-[14px]",
                    view === tab.id ? "bg-brand-primary text-brand-accent shadow-sm" : "text-brand-primary/40"
                )}
              >
                  {tab.label}
              </button>
          ))}
      </div>

      <div className="relative">
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-primary/40" size={18} />
        <input
          type="text"
          placeholder={view === 'surah' ? "بحث عن سورة..." : "البحث..."}
          className="w-full bg-white border border-brand-border rounded-2xl py-3 pr-12 pl-4 text-sm focus:outline-none focus:border-brand-primary transition-colors shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-3">
        {view === 'surah' && filteredSurahs.map((surah) => (
          <button
            key={surah.number}
            onClick={() => navigate(`/quran/surah/${surah.number}`)}
            className="flex items-center justify-between p-4 bg-white border border-brand-border rounded-3xl hover:border-brand-primary transition-all group shadow-sm"
          >
            <div className="flex items-center gap-4">
              <span className="w-10 h-10 rounded-2xl bg-brand-card text-brand-primary flex items-center justify-center font-bold text-sm border border-brand-border group-hover:bg-brand-primary group-hover:text-brand-accent transition-colors">
                {surah.number}
              </span>
              <div className="text-right">
                <p className="font-bold text-lg font-quran">{surah.name}</p>
                <p className="text-brand-primary/40 text-[9px] uppercase font-bold tracking-widest">{surah.englishName}</p>
              </div>
            </div>
            <div className="text-left text-brand-primary/40 text-[10px] font-bold uppercase tracking-widest">
                {surah.numberOfAyahs} ayahs
            </div>
          </button>
        ))}

        {view === 'juz' && Array.from({ length: 30 }, (_, i) => i + 1).map((num) => (
            <button
                key={num}
                onClick={() => navigate(`/quran/juz/${num}`)}
                className="flex items-center justify-between p-5 bg-white border border-brand-border rounded-3xl hover:border-brand-primary transition-all group shadow-sm"
            >
                <div className="flex items-center gap-4">
                    <span className="text-xl">🕌</span>
                    <div className="text-right">
                        <p className="font-bold text-lg">الجزء {num}</p>
                        <p className="text-brand-primary/40 text-[9px] uppercase font-bold tracking-widest">Juz {num}</p>
                    </div>
                </div>
                <ChevronLeft size={18} className="text-brand-primary/20" />
            </button>
        ))}

        {view === 'page' && Array.from({ length: 604 }, (_, i) => i + 1)
          .filter(num => searchTerm === "" ? (num <= 50 || num % 50 === 0) : num.toString().includes(searchTerm))
          .map((num) => (
            <button
                key={num}
                onClick={() => navigate(`/quran/page/${num}`)}
                className="flex items-center justify-between p-4 bg-white border border-brand-border rounded-2xl hover:border-brand-primary transition-all group shadow-sm text-sm"
            >
                <span className="font-bold">صفحة {num}</span>
                <span className="text-brand-primary/20 font-mono text-xs">P. {num}</span>
            </button>
        ))}
      </div>
    </div>
  );
}

function SurahReader({ onAyahRead }: { onAyahRead: () => void }) {
  const { type, id } = useParams();
  const [data, setData] = useState<{ ayahs: Ayah[], info: any } | null>(null);
  const [fontSize, setFontSize] = useState(26);
  const [autoScroll, setAutoScroll] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(5);
  const [isHolding, setIsHolding] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (id && type) {
       const fetchQuranData = async () => {
         let url = `https://api.alquran.cloud/v1/${type}/${id}`;
         if (type === 'page' || type === 'juz') url += '/quran-simple-clean';
         const response = await fetch(url);
         const json = await response.json();
         setData({ 
           ayahs: json.data.ayahs, 
           info: json.data 
         });
       };
       fetchQuranData();
    }
  }, [id, type]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoScroll && !isHolding) {
      interval = setInterval(() => {
        window.scrollBy(0, 1);
      }, 100 / scrollSpeed);
    }
    return () => clearInterval(interval);
  }, [autoScroll, scrollSpeed, isHolding]);

  useEffect(() => {
    if (id && type && data) {
      const lastRead = JSON.parse(localStorage.getItem('yaqeen_last_read') || '{}');
      localStorage.setItem('yaqeen_last_read', JSON.stringify({
        ...lastRead,
        type,
        id,
        title: getTitle(),
        timestamp: Date.now()
      }));
    }
  }, [id, type, data]);

  // Precise scroll position tracking
  useEffect(() => {
    const handleScroll = () => {
      if (!data || isHolding) return;
      const lastRead = JSON.parse(localStorage.getItem('yaqeen_last_read') || '{}');
      if (lastRead.id === id && lastRead.type === type) {
        localStorage.setItem('yaqeen_last_read', JSON.stringify({
          ...lastRead,
          scrollY: window.scrollY
        }));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [id, type, data, isHolding]);

  // Restore scroll position
  useEffect(() => {
    if (data) {
      const lastRead = JSON.parse(localStorage.getItem('yaqeen_last_read') || 'null');
      if (lastRead && lastRead.id === id && lastRead.type === type && lastRead.scrollY) {
        // Delay to ensure layout is ready
        const timer = setTimeout(() => {
          window.scrollTo({ top: lastRead.scrollY, behavior: 'instant' as ScrollBehavior });
        }, 300);
        return () => clearTimeout(timer);
      }
    }
  }, [data, id, type]);

  if (!data) return <div className="h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></div></div>;

  const getTitle = () => {
      if (type === 'surah') return data.info.name;
      if (type === 'juz') return `الجزء ${id}`;
      if (type === 'page') return `صفحة ${id}`;
      return '';
  };

  return (
    <div 
      className="space-y-6 pb-40 select-none"
      onMouseDown={() => setIsHolding(true)}
      onMouseUp={() => setIsHolding(false)}
      onTouchStart={() => setIsHolding(true)}
      onTouchEnd={() => setIsHolding(false)}
    >
      <header className="fixed top-0 left-0 right-0 z-40 px-4 py-4 bg-brand-bg/90 backdrop-blur-md border-b border-brand-border flex justify-between items-center max-w-md mx-auto">
        <button onClick={() => navigate('/quran')} className="p-2 bg-brand-card rounded-full text-brand-primary">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
            <h2 className="font-quran text-2xl text-brand-primary">{getTitle()}</h2>
            <p className="text-[9px] uppercase tracking-widest text-brand-primary/40 font-bold">Mushaf Al-Madina</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={(e) => { e.stopPropagation(); setAutoScroll(!autoScroll); }} 
                className={cn("p-2 rounded-full transition-all shadow-sm", autoScroll ? "bg-brand-primary text-white scale-110" : "bg-brand-card text-brand-primary")}
            >
                {autoScroll ? <Pause size={18} /> : <Play size={18} />}
            </button>
        </div>
      </header>

      <div className="pt-24 px-4 text-center">
        {type === 'surah' && data.info.number !== 1 && data.info.number !== 9 && (
            <div className="mb-8 text-3xl font-quran text-brand-primary opacity-80">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
        )}

        <div 
          className="font-quran leading-[2.8] text-brand-primary text-justify space-x-reverse"
          dir="rtl"
          style={{ fontSize: `${fontSize}px`, textAlignLast: 'center' }}
        >
          {data.ayahs.map((ayah, idx) => {
            const nextPage = data.ayahs[idx + 1]?.page;
            const isEndOfPage = nextPage && nextPage !== ayah.page;
            
            return (
              <span key={ayah.number} className="inline group">
                <span className="hover:text-brand-accent transition-colors">
                  {ayah.text.replace('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', '')} 
                </span>
                <span className="inline-flex items-center justify-center w-8 h-8 mx-1 text-sm font-sans border-2 border-brand-accent/30 rounded-full text-brand-accent font-bold align-middle bg-brand-card/50">
                  {ayah.numberInSurah}
                </span>
                {isEndOfPage && (
                    <div className="flex items-center gap-4 my-8 text-brand-primary/20 w-full" dir="rtl">
                        <div className="flex-1 h-px bg-current"></div>
                        <div className="px-4 py-1 border border-current rounded-lg text-[10px] font-bold text-brand-primary/60 bg-brand-card whitespace-nowrap">صفحة {ayah.page}</div>
                        <div className="flex-1 h-px bg-current"></div>
                    </div>
                )}
              </span>
            );
          })}
          
          {/* Always show the marker for the very last ayah of the current set if it's the end of a page context or Juz */}
          {data.ayahs.length > 0 && (
              <div className="flex items-center gap-4 my-8 text-brand-primary/20 w-full" dir="rtl">
                  <div className="flex-1 h-px bg-current"></div>
                  <div className="px-4 py-1 border border-current rounded-lg text-[10px] font-bold text-brand-primary/60 bg-brand-card whitespace-nowrap">صفحة {data.ayahs[data.ayahs.length - 1].page}</div>
                  <div className="flex-1 h-px bg-current"></div>
              </div>
          )}
        </div>
      </div>

      {/* Mushaf Info Sidebar Hint */}
      <div className={cn(
        "fixed left-4 top-1/2 -translate-y-1/2 p-2 bg-brand-primary text-brand-accent rounded-full opacity-20 transition-opacity",
        isHolding && "opacity-100"
      )}>
        <ArrowDown size={14} className={autoScroll && !isHolding ? "animate-bounce" : ""} />
      </div>

      {/* Floating Controls */}
      <div className={cn(
          "fixed bottom-28 left-4 right-4 bg-white/95 border border-brand-border rounded-3xl p-5 shadow-2xl backdrop-blur-xl space-y-4 max-w-[calc(100%-2rem)] mx-auto transition-all duration-500",
          isHolding ? "opacity-20 scale-95 pointer-events-none" : "opacity-100"
      )}>
          <div className="flex justify-between items-center gap-6">
              <span className="text-[10px] font-bold text-brand-primary/40 uppercase tracking-widest">Font Size</span>
              <input 
                type="range" min="20" max="42" step="1" 
                value={fontSize} 
                onPointerDown={(e) => e.stopPropagation()}
                onChange={(e) => setFontSize(parseInt(e.target.value))}
                className="flex-1 accent-brand-primary h-1 bg-brand-border rounded-full appearance-none cursor-pointer"
              />
          </div>
          {autoScroll && (
              <div className="flex justify-between items-center gap-6">
                  <span className="text-[10px] font-bold text-brand-primary/40 uppercase tracking-widest">Scroll Speed</span>
                  <input 
                    type="range" min="1" max="15" step="1" 
                    value={scrollSpeed} 
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => setScrollSpeed(parseInt(e.target.value))}
                    className="flex-1 accent-brand-accent h-1 bg-brand-border rounded-full appearance-none cursor-pointer"
                  />
              </div>
          )}
          <p className="text-[9px] text-center text-brand-primary/30 font-bold uppercase tracking-[0.2em]">Hold screen to pause reading</p>
      </div>
    </div>
  );
}

export default function Quran({ onAyahRead }: { onAyahRead: () => void }) {
  return (
    <Routes>
      <Route index element={<SurahList />} />
      <Route path=":type/:id" element={<SurahReader onAyahRead={onAyahRead} />} />
    </Routes>
  );
}
