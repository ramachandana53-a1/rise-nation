import React from 'react';
import { 
  Award, 
  X, 
  ShieldCheck, 
  Sunrise, 
  Zap, 
  Flame, 
  Sparkles, 
  Lock, 
  CheckCircle2 
} from 'lucide-react';
import { AchievementBadge, ThemeId } from '../types';
import { THEMES } from '../utils/theme';

interface BadgesModalProps {
  isOpen: boolean;
  onClose: () => void;
  badges: AchievementBadge[];
  currentTheme: ThemeId;
  totalXp: number;
}

const BADGE_ICONS: Record<string, React.ElementType> = {
  ShieldCheck,
  Sunrise,
  Award,
  Zap,
  Flame,
  Sparkles,
};

export const BadgesModal: React.FC<BadgesModalProps> = ({
  isOpen,
  onClose,
  badges,
  currentTheme,
  totalXp,
}) => {
  const theme = THEMES[currentTheme];

  if (!isOpen) return null;

  const unlockedCount = badges.filter(b => b.unlocked).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className={`w-full max-w-2xl rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} p-6 sm:p-8 space-y-6 shadow-2xl relative animate-in fade-in duration-150 text-left`}>
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-purple-400" />
            <div>
              <h2 className="text-lg font-bold text-white">Discipline Milestones & Badges</h2>
              <p className="text-xs text-slate-400">Unlock trophies by conquering reels distraction and completing deep work</p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300">
            {unlockedCount}/{badges.length} Unlocked
          </span>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
          {badges.map((badge) => {
            const IconComp = BADGE_ICONS[badge.iconName] || Award;
            const progressPercent = Math.min(100, (badge.progress / badge.maxProgress) * 100);

            return (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border transition-all ${
                  badge.unlocked
                    ? 'bg-purple-950/20 border-purple-500/30 shadow-md'
                    : 'bg-black/30 border-white/5 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2.5 rounded-xl ${badge.unlocked ? 'bg-purple-500/20 text-purple-300' : 'bg-white/5 text-slate-500'}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">{badge.title}</h4>
                      <span className="text-[10px] text-purple-400 font-mono font-semibold">+{badge.xpReward} XP</span>
                    </div>
                  </div>

                  {badge.unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-600" />
                  )}
                </div>

                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{badge.description}</p>

                {/* Progress bar */}
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Progress</span>
                    <span>{badge.progress} / {badge.maxProgress}</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${badge.unlocked ? 'bg-emerald-400' : 'bg-purple-500'}`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        <div className="text-center pt-2">
          <button
            onClick={onClose}
            className={`px-6 py-2 rounded-xl text-xs font-bold ${theme.buttonPrimary}`}
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
