import { ThemeId } from '../types';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  tagline: string;
  badge: string;
  bgClass: string;
  cardBgClass: string;
  cardBorderClass: string;
  accentPrimary: string;
  accentSecondary: string;
  textPrimary: string;
  textMuted: string;
  buttonPrimary: string;
  buttonSecondary: string;
  tagAccent: string;
  glowEffect: string;
  previewColors: string[];
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  'minimal-dark': {
    id: 'minimal-dark',
    name: 'Minimal Dark Mode',
    tagline: 'High contrast obsidian with neon emerald and purple precision',
    badge: 'Clean & Stealth',
    bgClass: 'bg-[#090b10] text-slate-100',
    cardBgClass: 'bg-[#111622]/90 border border-slate-800/80 shadow-lg shadow-black/40',
    cardBorderClass: 'border-slate-800 hover:border-emerald-500/50',
    accentPrimary: 'text-emerald-400',
    accentSecondary: 'text-purple-400',
    textPrimary: 'text-slate-100',
    textMuted: 'text-slate-400',
    buttonPrimary: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-md shadow-emerald-950',
    buttonSecondary: 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700',
    tagAccent: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    glowEffect: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]',
    previewColors: ['#090b10', '#111622', '#10b981', '#a855f7'],
  },
  'cyberpunk': {
    id: 'cyberpunk',
    name: 'Cyberpunk Arcade',
    tagline: 'High-energy neon cyan & hot magenta gamified terminal',
    badge: 'Arcade Max',
    bgClass: 'bg-[#0b0817] text-cyan-50',
    cardBgClass: 'bg-[#150f2e]/95 border border-cyan-500/30 shadow-xl shadow-cyan-950/50',
    cardBorderClass: 'border-cyan-500/30 hover:border-pink-500/70',
    accentPrimary: 'text-cyan-400',
    accentSecondary: 'text-pink-400',
    textPrimary: 'text-cyan-50',
    textMuted: 'text-purple-300/70',
    buttonPrimary: 'bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 text-slate-950 font-bold shadow-lg shadow-pink-900/50',
    buttonSecondary: 'bg-[#231846] hover:bg-[#2e205c] text-cyan-200 border border-cyan-500/40',
    tagAccent: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40',
    glowEffect: 'shadow-[0_0_25px_rgba(6,182,212,0.25)]',
    previewColors: ['#0b0817', '#150f2e', '#06b6d4', '#ec4899'],
  },
  'forest-focus': {
    id: 'forest-focus',
    name: 'Calm Forest Green',
    tagline: 'Deep pine and sage earth tones for low-cortisol deep focus',
    badge: 'Deep Study',
    bgClass: 'bg-[#0a120e] text-emerald-100',
    cardBgClass: 'bg-[#101c16]/90 border border-emerald-900/60 shadow-lg shadow-black/50',
    cardBorderClass: 'border-emerald-900/50 hover:border-emerald-500/40',
    accentPrimary: 'text-emerald-400',
    accentSecondary: 'text-lime-300',
    textPrimary: 'text-emerald-50',
    textMuted: 'text-emerald-300/60',
    buttonPrimary: 'bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-950',
    buttonSecondary: 'bg-[#172920] hover:bg-[#20392c] text-emerald-200 border border-emerald-800/60',
    tagAccent: 'bg-emerald-600/15 text-emerald-300 border border-emerald-600/30',
    glowEffect: 'shadow-[0_0_20px_rgba(5,150,105,0.18)]',
    previewColors: ['#0a120e', '#101c16', '#059669', '#84cc16'],
  },
  'sunset-warmth': {
    id: 'sunset-warmth',
    name: 'Sunset Warmth',
    tagline: 'Deep espresso with rich amber, solar gold and coral drive',
    badge: 'Solar Drive',
    bgClass: 'bg-[#120a07] text-amber-50',
    cardBgClass: 'bg-[#1f130e]/95 border border-amber-900/50 shadow-xl shadow-amber-950/40',
    cardBorderClass: 'border-amber-900/50 hover:border-orange-500/50',
    accentPrimary: 'text-amber-400',
    accentSecondary: 'text-orange-400',
    textPrimary: 'text-amber-50',
    textMuted: 'text-amber-200/60',
    buttonPrimary: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold shadow-lg shadow-orange-950/50',
    buttonSecondary: 'bg-[#2b1912] hover:bg-[#382117] text-amber-200 border border-amber-800/60',
    tagAccent: 'bg-amber-500/15 text-amber-300 border border-amber-500/40',
    glowEffect: 'shadow-[0_0_25px_rgba(245,158,11,0.2)]',
    previewColors: ['#120a07', '#1f130e', '#f59e0b', '#f97316'],
  },
};
