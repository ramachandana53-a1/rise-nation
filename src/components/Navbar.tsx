import React, { useState } from 'react';
import { 
  Flame, 
  Zap, 
  Palette, 
  Volume2, 
  VolumeX, 
  Award,
  Sparkles,
  Clock,
  Star,
  LayoutDashboard,
  Calendar,
  ShieldAlert,
  Trophy,
  BarChart3,
  CalendarDays,
  ChevronDown,
  Settings
} from 'lucide-react';
import { UserProfile, ThemeId } from '../types';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';

interface NavbarProps {
  profile: UserProfile;
  currentTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  onToggleSound: () => void;
  onOpenProfile: () => void;
  onOpenBadges: () => void;
  onOpenSettings?: () => void;
  todayMarks: number;
  totalXp: number;
  streak: number;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  profile,
  currentTheme,
  onSelectTheme,
  onToggleSound,
  onOpenProfile,
  onOpenBadges,
  onOpenSettings,
  todayMarks,
  totalXp,
  streak,
  activeTab,
  setActiveTab,
}) => {
  const theme = THEMES[currentTheme];
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [showStreakTooltip, setShowStreakTooltip] = useState(false);

  const getMarksBadgeTheme = (score: number) => {
    if (score >= 90) {
      return {
        bg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400',
        glow: 'shadow-[0_0_12px_rgba(52,211,153,0.3)]',
        grade: 'A+',
        starColor: 'text-amber-400 fill-amber-400',
      };
    }
    if (score >= 75) {
      return {
        bg: 'bg-cyan-500/15 border-cyan-500/40 text-cyan-400',
        glow: 'shadow-[0_0_12px_rgba(34,211,238,0.3)]',
        grade: 'A',
        starColor: 'text-cyan-400 fill-cyan-400',
      };
    }
    if (score >= 60) {
      return {
        bg: 'bg-amber-500/15 border-amber-500/40 text-amber-400',
        glow: 'shadow-[0_0_12px_rgba(251,191,36,0.3)]',
        grade: 'B',
        starColor: 'text-amber-400 fill-amber-400',
      };
    }
    if (score >= 40) {
      return {
        bg: 'bg-orange-500/15 border-orange-500/40 text-orange-400',
        glow: 'shadow-[0_0_12px_rgba(251,146,60,0.3)]',
        grade: 'C',
        starColor: 'text-orange-400 fill-orange-400',
      };
    }
    return {
      bg: 'bg-rose-500/15 border-rose-500/40 text-rose-400',
      glow: 'shadow-[0_0_12px_rgba(244,63,94,0.3)]',
      grade: 'F',
      starColor: 'text-rose-400 fill-rose-400',
    };
  };

  const marksTheme = getMarksBadgeTheme(todayMarks);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'schedule', label: 'Daily Routine', icon: Calendar },
    { id: 'calendar', label: 'Consistency Calendar', icon: CalendarDays },
    { id: 'analytics', label: 'Analytics Graphs', icon: BarChart3 },
    { id: 'leaderboard', label: 'Squad Leaderboard', icon: Trophy },
    { id: 'distraction', label: 'Anti-Reels Tracker', icon: ShieldAlert },
    { id: 'themes', label: 'Themes', icon: Palette },
  ];

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-black/80 border-b border-white/10 shadow-xl transition-all duration-300">
      
      {/* 1. Primary Persistent Top Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">
          
          {/* Brand Logo & Name (Left) */}
          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            <button 
              id="brand-logo-btn"
              onClick={() => {
                if (profile.soundEnabled) playSound('click');
                setActiveTab('dashboard');
              }}
              className="flex items-center space-x-2 sm:space-x-2.5 text-left group focus:outline-none"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-emerald-500 via-cyan-500 to-purple-600 p-[2px] shadow-md group-hover:scale-105 transition-transform flex-shrink-0">
                <div className="w-full h-full bg-[#0a0c14] rounded-[9px] flex items-center justify-center">
                  <Zap className="w-4 h-4 text-emerald-400 group-hover:text-cyan-300 transition-colors" />
                </div>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-sm sm:text-base tracking-tight text-white group-hover:text-emerald-300 transition-colors">
                    RiseNation
                  </span>
                  <span className="text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold border border-emerald-500/30">
                    PRO
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 hidden xl:block leading-none mt-0.5">
                  Youth Habit & Routine Tracker
                </p>
              </div>
            </button>
          </div>

          {/* DUOLINGO-STYLE GAMIFIED METRICS (Center & Dynamic Real-Time Pills) */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5">
            
            {/* Duolingo Pill 1: STREAK COUNTER (🔥 with dynamic aura glow) */}
            <div className="relative">
              <button
                id="header-streak-pill"
                onClick={() => {
                  if (profile.soundEnabled) playSound('click');
                  setShowStreakTooltip(!showStreakTooltip);
                }}
                onMouseEnter={() => setShowStreakTooltip(true)}
                onMouseLeave={() => setShowStreakTooltip(false)}
                className="flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-orange-500/15 border-2 border-orange-500/40 hover:border-orange-400 text-orange-400 text-xs sm:text-sm font-black shadow-[0_0_14px_rgba(249,115,22,0.25)] transition-all hover:scale-105 active:scale-95"
                title="Current Continuous Habit Streak"
              >
                <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 fill-orange-500 animate-pulse" />
                <span className="font-mono tracking-tight">{streak}</span>
                <span className="text-[10px] uppercase font-bold hidden sm:inline text-orange-300/90">Streak</span>
              </button>

              {/* Streak Tooltip / Details popover */}
              {showStreakTooltip && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-48 p-2.5 rounded-xl bg-slate-900/95 border border-orange-500/40 shadow-2xl text-left z-50 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center space-x-1.5 text-orange-400 font-bold text-xs">
                    <Flame className="w-3.5 h-3.5 fill-orange-400" />
                    <span>{streak}-Day Active Streak</span>
                  </div>
                  <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">
                    You earn <strong className="text-white">1.2x bonus XP</strong> and shield points for every uninterrupted daily streak day!
                  </p>
                </div>
              )}
            </div>

            {/* Duolingo Pill 2: TOTAL TODAY MARKS / SCORE (⭐ 0-100 Real-Time) */}
            <button
              id="header-marks-pill"
              onClick={() => {
                if (profile.soundEnabled) playSound('click');
                setActiveTab('dashboard');
              }}
              className={`flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl border-2 font-black text-xs sm:text-sm transition-all hover:scale-105 active:scale-95 ${marksTheme.bg} ${marksTheme.glow}`}
              title="Today's Total Marks (Calculated from completed tasks minus reels distractions)"
            >
              <Star className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${marksTheme.starColor}`} />
              <span className="font-mono tracking-tight font-extrabold">{todayMarks}</span>
              <span className="text-[10px] opacity-75 font-mono">/100</span>
              <span className="px-1.5 py-0.2 rounded bg-black/40 text-[9px] sm:text-[10px] font-bold border border-white/10 hidden xs:inline">
                {marksTheme.grade}
              </span>
            </button>

            {/* Duolingo Pill 3: TOTAL XP (⚡ Clean Gamified XP pill) */}
            <button 
              id="header-xp-pill"
              onClick={() => {
                if (profile.soundEnabled) playSound('xp');
                onOpenBadges();
              }}
              className="hidden md:flex items-center space-x-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-purple-500/15 border-2 border-purple-500/40 hover:border-purple-400 text-purple-300 text-xs sm:text-sm font-black shadow-[0_0_12px_rgba(168,85,247,0.2)] transition-all hover:scale-105 active:scale-95"
              title={`${totalXp} Total Discipline XP - Click for Badges`}
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400" />
              <span className="font-mono tracking-tight font-extrabold">{totalXp}</span>
              <span className="text-[10px] uppercase font-bold text-purple-300/90 font-mono">XP</span>
            </button>

          </div>

          {/* User Profile & Quick Controls (Right) */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0">
            
            {/* Quick Theme Switcher */}
            <div className="relative">
              <button
                id="quick-theme-btn"
                onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
                className="p-1.5 sm:p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
                title="Select Theme"
              >
                <Palette className="w-4 h-4" />
              </button>

              {themeDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-slate-900/95 border border-slate-700 shadow-2xl p-2 z-50 backdrop-blur-md animate-in fade-in duration-100 text-left"
                  onMouseLeave={() => setThemeDropdownOpen(false)}
                >
                  <p className="text-[11px] font-semibold text-slate-400 px-2 py-1 uppercase tracking-wider">Color Themes</p>
                  {(Object.keys(THEMES) as ThemeId[]).map((tId) => {
                    const t = THEMES[tId];
                    const isSelected = currentTheme === tId;
                    return (
                      <button
                        key={tId}
                        onClick={() => {
                          if (profile.soundEnabled) playSound('click');
                          onSelectTheme(tId);
                          setThemeDropdownOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                          isSelected ? 'bg-white/15 font-bold text-white' : 'text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <div className="flex space-x-0.5">
                            {t.previewColors.slice(2, 4).map((c, i) => (
                              <span key={i} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c }} />
                            ))}
                          </div>
                          <span>{t.name}</span>
                        </div>
                        {isSelected && <span className="text-[10px] text-emerald-400 font-bold">Active</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sound Toggle */}
            <button
              id="sound-toggle-btn"
              onClick={onToggleSound}
              className="p-1.5 sm:p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
              title={profile.soundEnabled ? 'Mute Sound FX' : 'Enable Sound FX'}
            >
              {profile.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {/* Alarm & Sound Settings (Gear Icon) */}
            {onOpenSettings && (
              <button
                id="gear-settings-btn"
                onClick={() => {
                  if (profile.soundEnabled) playSound('click');
                  onOpenSettings();
                }}
                className="p-1.5 sm:p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
                title="Alarm & Audio Settings"
              >
                <Settings className="w-4 h-4 text-emerald-400" />
              </button>
            )}

            {/* User Profile Avatar Capsule (Clicking opens Profile Edit Modal) */}
            <button
              id="header-profile-capsule-btn"
              onClick={() => {
                if (profile.soundEnabled) playSound('click');
                onOpenProfile();
              }}
              className="flex items-center space-x-1.5 pl-1 pr-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 transition-all hover:scale-105 active:scale-95 group"
              title="Edit Name, Profile Picture & Routine Settings"
            >
              <div className="relative">
                <img 
                  src={profile.avatar} 
                  alt={profile.name} 
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover border border-emerald-400/60 shadow-sm group-hover:border-emerald-300"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-black" />
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors max-w-[85px] truncate leading-tight">
                  {profile.name.split(' ')[0]}
                </span>
                <span className="text-[9px] text-slate-400 leading-none">Settings</span>
              </div>
            </button>

          </div>

        </div>
      </div>

      {/* 2. Desktop Secondary Navigation Tab Strip (Directly beneath Persistent Header) */}
      <div className="hidden md:block border-t border-white/5 bg-black/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-1 py-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => {
                    if (profile.soundEnabled) playSound('click');
                    setActiveTab(item.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-all duration-150 flex items-center space-x-2 ${
                    isActive
                      ? `${theme.buttonPrimary} shadow-sm`
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

    </header>
  );
};
