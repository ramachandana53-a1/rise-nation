import React from 'react';
import { 
  Palette, 
  Check, 
  Sparkles, 
  Zap, 
  Trees, 
  Sun, 
  Moon, 
  ShieldCheck 
} from 'lucide-react';
import { ThemeId } from '../types';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';

interface ThemeSelectorProps {
  currentTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  soundEnabled: boolean;
}

const THEME_ICONS: Record<ThemeId, React.ElementType> = {
  'minimal-dark': Moon,
  'cyberpunk': Zap,
  'forest-focus': Trees,
  'sunset-warmth': Sun,
};

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  currentTheme,
  onSelectTheme,
  soundEnabled,
}) => {
  const activeConfig = THEMES[currentTheme];

  const handleChoose = (tId: ThemeId) => {
    if (soundEnabled) playSound('click');
    onSelectTheme(tId);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className={`p-6 rounded-2xl ${activeConfig.cardBgClass} border ${activeConfig.cardBorderClass} shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div>
          <div className="flex items-center space-x-2">
            <Palette className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Dynamic Theme Engine</h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-bold border border-purple-500/30">
              4 Precision Palettes
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Choose the visual environment that keeps your mind in deep focus and shields against sensory fatigue.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400">Current Theme:</span>
          <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-lg bg-white/10 text-white">
            {activeConfig.name}
          </span>
        </div>
      </div>

      {/* 4 Theme Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {(Object.keys(THEMES) as ThemeId[]).map((tId) => {
          const t = THEMES[tId];
          const isSelected = currentTheme === tId;
          const IconComp = THEME_ICONS[tId] || Sparkles;

          return (
            <div
              key={tId}
              onClick={() => handleChoose(tId)}
              className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 border relative overflow-hidden flex flex-col justify-between space-y-4 ${
                isSelected
                  ? `ring-2 ring-emerald-400 shadow-2xl scale-[1.01] ${t.cardBgClass}`
                  : `hover:border-white/30 bg-black/40 border-white/10 hover:bg-black/60`
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-white/10 text-white">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-base font-bold text-white">{t.name}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/10 text-slate-300 font-semibold">
                        {t.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{t.tagline}</p>
                  </div>
                </div>

                {/* Selected Checkmark */}
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                    isSelected
                      ? 'bg-emerald-400 border-emerald-400 text-black'
                      : 'border-white/20 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </div>

              {/* Color Swatch Bar */}
              <div className="space-y-1.5 text-left">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Palette DNA</p>
                <div className="flex items-center space-x-2">
                  {t.previewColors.map((colorHex, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center space-y-1">
                      <div
                        className="w-full h-8 rounded-lg border border-white/10 shadow-sm"
                        style={{ backgroundColor: colorHex }}
                      />
                      <span className="text-[9px] font-mono text-slate-400 uppercase">{colorHex}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mini UI Simulation Box */}
              <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-left space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Live Component Simulation</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.tagAccent}`}>Focus Active</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`px-3 py-1 rounded-lg text-xs font-bold ${t.buttonPrimary}`}>
                    Primary Action
                  </div>
                  <div className={`px-3 py-1 rounded-lg text-xs font-medium ${t.buttonSecondary}`}>
                    Secondary
                  </div>
                </div>
              </div>

              {/* Bottom Activation Status */}
              <button
                type="button"
                className={`w-full py-2 rounded-xl text-xs font-bold transition-colors ${
                  isSelected
                    ? `${t.buttonPrimary}`
                    : 'bg-white/5 hover:bg-white/15 text-slate-300 border border-white/10'
                }`}
              >
                {isSelected ? '✓ Active Theme' : 'Apply Theme'}
              </button>

            </div>
          );
        })}
      </div>

      {/* Visual Design Principles Footer */}
      <div className="p-4 rounded-xl bg-black/30 border border-white/5 flex items-start space-x-3 text-left">
        <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-slate-400 leading-relaxed">
          <strong className="text-white">Dark Mode Native: </strong>
          All 4 themes are engineered with balanced contrast ratios (WCAG AA compliant) to eliminate blue-light eye strain during late-night study blocks while avoiding generic AI color clichés.
        </p>
      </div>

    </div>
  );
};
