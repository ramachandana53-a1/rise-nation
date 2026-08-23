import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  CalendarDays,
  ShieldAlert, 
  Trophy, 
  BarChart3, 
  Palette 
} from 'lucide-react';
import { useFocus } from '../context/FocusContext';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, currentTheme, profile } = useFocus();
  const theme = THEMES[currentTheme];

  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'schedule', label: 'Routine', icon: Calendar },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'distraction', label: 'Anti-Reels', icon: ShieldAlert },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'leaderboard', label: 'Squad', icon: Trophy },
  ];

  return (
    <nav 
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl bg-black/85 border-t border-white/10 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.5)] transition-all"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`bottom-nav-${tab.id}`}
              onClick={() => {
                if (profile.soundEnabled) playSound('click');
                setActiveTab(tab.id);
              }}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 relative ${
                isActive
                  ? 'text-emerald-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span className="absolute -top-1 w-8 h-1 bg-emerald-400 rounded-full shadow-[0_0_8px_#34d399]" />
              )}
              <div className={`p-1 rounded-lg transition-transform ${isActive ? 'scale-110 bg-emerald-500/15' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
