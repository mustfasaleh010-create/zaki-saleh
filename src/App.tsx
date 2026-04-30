/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home as HomeIcon, 
  BookOpen, 
  Clock, 
  Hand, 
  GraduationCap, 
  Settings as SettingsIcon,
  Moon,
  Sun
} from 'lucide-react';
import { Theme, UserStats } from './types';
import { THEMES } from './constants';
import { cn } from './lib/utils';

// Pages - to be implemented
import Home from './pages/Home';
import Quran from './pages/Quran';
import Prayer from './pages/Prayer';
import Azkar from './pages/Azkar';
import AiAssistant from './pages/AiAssistant';
import Settings from './pages/Settings';

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) || 'light');
  const [userStats, setUserStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('userStats');
    return saved ? JSON.parse(saved) : {
      streak: 0,
      ayahsRead: 0,
      azkarCompleted: 0,
      points: 0,
      lastVisit: new Date().toISOString().split('T')[0]
    };
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('userStats', JSON.stringify(userStats));
  }, [userStats]);

  const navItems = [
    { to: '/', icon: HomeIcon, label: 'الرئيسية' },
    { to: '/quran', icon: BookOpen, label: 'القرآن' },
    { to: '/prayer', icon: Clock, label: 'الصلاة' },
    { to: '/azkar', icon: Hand, label: 'الأذكار' },
    { to: '/ai', icon: GraduationCap, label: 'ياقين AI' },
    { to: '/settings', icon: SettingsIcon, label: 'الإعدادات' },
  ];

  return (
    <Router>
      <div className={cn("min-h-screen pb-24 transition-colors duration-500", THEMES[theme])} dir="rtl">
        <main className="max-w-md mx-auto px-4 pt-6">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Home userStats={userStats} />} />
              <Route path="/quran/*" element={<Quran onAyahRead={() => setUserStats(s => ({ ...s, ayahsRead: s.ayahsRead + 1 }))} />} />
              <Route path="/prayer" element={<Prayer />} />
              <Route path="/azkar" element={<Azkar onZikrComplete={() => setUserStats(s => ({ ...s, azkarCompleted: s.azkarCompleted + 1, points: s.points + 5 }))} />} />
              <Route path="/ai" element={<AiAssistant />} />
              <Route path="/settings" element={<Settings theme={theme} setTheme={setTheme} userStats={userStats} />} />
            </Routes>
          </AnimatePresence>
        </main>

        <nav className={cn(
          "fixed bottom-0 left-0 right-0 z-50 border-t backdrop-blur-xl px-2 py-3 flex justify-between items-end",
          theme === 'light' || theme === 'paper' ? "bg-white/90 border-brand-border" : "bg-brand-primary/90 border-white/10"
        )}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => cn(
                "flex flex-col items-center gap-1.5 flex-1 transition-all",
                isActive 
                  ? (theme === 'light' || theme === 'paper' ? "text-brand-primary scale-110" : "text-brand-accent scale-110")
                  : (theme === 'light' || theme === 'paper' ? "text-brand-primary/40" : "text-white/40")
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
                  {window.location.pathname === item.to && (
                    <motion.div 
                      layoutId="activeTab"
                      className={cn("w-1 h-1 rounded-full", theme === 'light' || theme === 'paper' ? "bg-brand-primary" : "bg-brand-accent")}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </Router>
  );
}
