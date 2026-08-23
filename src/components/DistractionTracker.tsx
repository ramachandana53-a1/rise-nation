import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Smartphone, 
  Zap, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  RefreshCw, 
  HeartHandshake, 
  Wind, 
  Sparkles, 
  CheckCircle,
  TrendingDown,
  Clock,
  Flame
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell, 
  Legend,
  PieChart,
  Pie
} from 'recharts';
import { DistractionLogItem, DistractionPlatform, ThemeId, DailyReport, UserProfile } from '../types';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';

interface DistractionTrackerProps {
  distractionLogs: DistractionLogItem[];
  onAddDistractionLog: (log: DistractionLogItem) => void;
  onClearLogs: () => void;
  onDeleteLog: (id: string) => void;
  dailyReport: DailyReport;
  currentTheme: ThemeId;
  profile: UserProfile;
}

const PLATFORM_NAMES: Record<DistractionPlatform, { name: string; color: string; icon: string }> = {
  instagram: { name: 'Instagram Reels', color: '#ec4899', icon: 'Instagram' },
  youtube_shorts: { name: 'YouTube Shorts', color: '#ef4444', icon: 'Youtube' },
  tiktok: { name: 'TikTok / Short Videos', color: '#8b5cf6', icon: 'Video' },
  twitter_x: { name: 'Twitter / X Doomscroll', color: '#06b6d4', icon: 'Twitter' },
  gaming: { name: 'Casual Mobile Games', color: '#10b981', icon: 'Gamepad' },
  other: { name: 'Other Mindless Browsing', color: '#f59e0b', icon: 'Globe' },
};

export const DistractionTracker: React.FC<DistractionTrackerProps> = ({
  distractionLogs,
  onAddDistractionLog,
  onClearLogs,
  onDeleteLog,
  dailyReport,
  currentTheme,
  profile,
}) => {
  const theme = THEMES[currentTheme];

  const [selectedPlatform, setSelectedPlatform] = useState<DistractionPlatform>('instagram');
  const [sliderMinutes, setSliderMinutes] = useState(30);
  const [customNote, setCustomNote] = useState('');

  // 5-min Urge Surfer state
  const [isUrgeSurferActive, setIsUrgeSurferActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [breathTimer, setBreathTimer] = useState(4);
  const [urgeSurferSecondsLeft, setUrgeSurferSecondsLeft] = useState(180); // 3-min default

  // Breathing interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isUrgeSurferActive && urgeSurferSecondsLeft > 0) {
      interval = setInterval(() => {
        setUrgeSurferSecondsLeft(prev => {
          if (prev <= 1) {
            setIsUrgeSurferActive(false);
            if (profile.soundEnabled) playSound('success');
            return 0;
          }
          return prev - 1;
        });

        // 4-4-6 breathing cycle
        setBreathTimer(prev => {
          if (prev <= 1) {
            if (breathPhase === 'Inhale') {
              setBreathPhase('Hold');
              return 4;
            } else if (breathPhase === 'Hold') {
              setBreathPhase('Exhale');
              return 6;
            } else {
              setBreathPhase('Inhale');
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isUrgeSurferActive, urgeSurferSecondsLeft, breathPhase, profile.soundEnabled]);

  const totalDistractionMins = distractionLogs.reduce((acc, l) => acc + l.minutes, 0);
  const totalDistractionHours = (totalDistractionMins / 60).toFixed(1);
  const productiveHours = (dailyReport.productiveMinutes / 60).toFixed(1);

  // Distraction penalty estimation
  const penaltyMarks = Math.min(100, Math.round(totalDistractionMins * 0.45));

  const handleQuickAdd = (mins: number, platform: DistractionPlatform = 'instagram') => {
    if (profile.soundEnabled) playSound('reels-penalty');
    const newLog: DistractionLogItem = {
      id: `distract-${Date.now()}`,
      platform,
      minutes: mins,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      note: customNote.trim() || undefined,
    };
    onAddDistractionLog(newLog);
    setCustomNote('');
  };

  // Prepare chart comparison data
  const comparisonData = [
    {
      name: 'Daily Balance',
      Productive: Number(productiveHours),
      Distraction: Number(totalDistractionHours),
    },
  ];

  // Prepare platform breakdown for Pie
  const platformAggregation: Record<string, number> = {};
  distractionLogs.forEach(log => {
    platformAggregation[log.platform] = (platformAggregation[log.platform] || 0) + log.minutes;
  });

  const pieData = Object.keys(platformAggregation).map(platKey => {
    const info = PLATFORM_NAMES[platKey as DistractionPlatform] || PLATFORM_NAMES.other;
    return {
      name: info.name,
      value: platformAggregation[platKey],
      color: info.color,
    };
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className={`p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Social Media & Distraction Engine</h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 font-bold border border-rose-500/30">
              -{penaltyMarks} Marks Penalized
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Reels, Shorts, and algorithmic feeds trigger cheap dopamine. Track usage to protect your daily Grade!
          </p>
        </div>

        {/* Urge Surfer CTA */}
        <button
          id="open-urge-surfer-btn"
          onClick={() => {
            playSound('click');
            setIsUrgeSurferActive(!isUrgeSurferActive);
            setUrgeSurferSecondsLeft(180);
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 ${
            isUrgeSurferActive ? 'bg-cyan-500 text-black' : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30'
          }`}
        >
          <Wind className="w-4 h-4 text-cyan-300 animate-pulse" />
          <span>{isUrgeSurferActive ? 'Surfing Active (3-Min)' : '5-Min Dopamine Urge Surfer'}</span>
        </button>
      </div>

      {/* 5-Min Urge Surfer Emergency Intervention Mode */}
      {isUrgeSurferActive && (
        <div className="p-6 rounded-2xl bg-gradient-to-br from-cyan-950/80 via-slate-900 to-purple-950/80 border border-cyan-500/40 shadow-2xl space-y-4 animate-in fade-in duration-300">
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <div>
                <h3 className="text-sm font-bold text-cyan-200">Urge Surfing Intervention</h3>
                <p className="text-[11px] text-cyan-300/70">Dopamine cravings peak and dissolve within 3–5 minutes. Breathe through it.</p>
              </div>
            </div>
            <div className="text-right font-mono text-cyan-400 text-sm font-bold">
              {Math.floor(urgeSurferSecondsLeft / 60)}:{(urgeSurferSecondsLeft % 60).toString().padStart(2, '0')}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center py-6 space-y-4">
            {/* Animated Pulsing Breathing Circle */}
            <div className="relative flex items-center justify-center">
              <div 
                className={`w-36 h-36 rounded-full border-4 border-cyan-400/80 bg-cyan-500/10 flex flex-col items-center justify-center transition-all duration-1000 ${
                  breathPhase === 'Inhale' ? 'scale-125 shadow-[0_0_40px_rgba(6,182,212,0.4)]' : breathPhase === 'Hold' ? 'scale-125 border-purple-400/80 shadow-[0_0_40px_rgba(168,85,247,0.4)]' : 'scale-90 border-slate-500/60'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-widest text-cyan-200">{breathPhase}</span>
                <span className="text-3xl font-extrabold text-white font-mono">{breathTimer}s</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 max-w-md text-center italic">
              "The urge to scroll Instagram is just a wave. You do not have to obey it. Ride the crest until it breaks."
            </p>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => {
                setIsUrgeSurferActive(false);
                if (profile.soundEnabled) playSound('click');
              }}
              className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
            >
              Urge Passed • Return to Study
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Interactive Logger & Live Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Distraction Logger (6 cols) */}
        <div className={`lg:col-span-6 p-5 sm:p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} space-y-5 shadow-lg`}>
          
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <Smartphone className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold text-white">Log Social Media Minutes</h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">Total: {totalDistractionMins}m today</span>
          </div>

          {/* Platform Selector Tabs */}
          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-semibold text-slate-300">Distraction Platform</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(PLATFORM_NAMES) as DistractionPlatform[]).map((pKey) => {
                const info = PLATFORM_NAMES[pKey];
                const isSelected = selectedPlatform === pKey;
                return (
                  <button
                    key={pKey}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setSelectedPlatform(pKey);
                    }}
                    className={`p-2 rounded-xl text-left border text-xs transition-colors flex items-center space-x-1.5 ${
                      isSelected
                        ? 'border-rose-400 bg-rose-500/20 text-white font-bold'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: info.color }} />
                    <span className="truncate">{info.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Add Buttons (+15m, +30m, +45m, +60m) */}
          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-semibold text-slate-300">Quick Log Instant Reel Sessions</label>
            <div className="grid grid-cols-4 gap-2">
              {[15, 30, 45, 60].map((mins) => (
                <button
                  key={mins}
                  id={`quick-log-${mins}m`}
                  onClick={() => handleQuickAdd(mins, selectedPlatform)}
                  className="py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold transition-transform active:scale-95 flex flex-col items-center justify-center"
                >
                  <span>+{mins}m</span>
                  <span className="text-[9px] text-rose-400/80 font-normal">-{Math.round(mins * 0.45)} pts</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Custom Slider */}
          <div className="space-y-2 p-4 rounded-xl bg-black/30 border border-white/5 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Custom Time Slider</span>
              <span className="font-mono text-rose-400 font-bold text-sm">{sliderMinutes} Minutes</span>
            </div>
            
            <input
              id="distraction-range-slider"
              type="range"
              min={5}
              max={180}
              step={5}
              value={sliderMinutes}
              onChange={(e) => setSliderMinutes(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
            
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span>5m</span>
              <span>60m (1h)</span>
              <span>120m (2h)</span>
              <span>180m (3h)</span>
            </div>

            <div className="pt-2 flex space-x-2">
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Trigger context (e.g. bored after college, doomscrolled in bed)..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-400"
              />
              <button
                id="log-slider-minutes-btn"
                onClick={() => handleQuickAdd(sliderMinutes, selectedPlatform)}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log</span>
              </button>
            </div>
          </div>

          {/* Distraction Logs History */}
          <div className="space-y-2 pt-2 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Today’s Distraction Logs</span>
              {distractionLogs.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm('Clear all logged distraction entries for today?')) {
                      onClearLogs();
                    }
                  }}
                  className="text-[11px] text-rose-400 hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
              {distractionLogs.length > 0 ? (
                distractionLogs.map((log) => {
                  const plat = PLATFORM_NAMES[log.platform] || PLATFORM_NAMES.other;
                  return (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: plat.color }} />
                        <span className="font-semibold text-slate-200">{plat.name}</span>
                        <span className="font-mono text-rose-400 font-bold">+{log.minutes}m</span>
                        {log.note && <span className="text-[10px] text-slate-400 italic truncate max-w-[120px]">({log.note})</span>}
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono text-slate-500">{log.timestamp}</span>
                        <button
                          onClick={() => onDeleteLog(log.id)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-500 py-3 text-center bg-black/20 rounded-xl">
                  🎉 No distraction logged today! Pure focus zone.
                </p>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Recharts Visualizations & Dopamine Metric (6 cols) */}
        <div className={`lg:col-span-6 p-5 sm:p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} space-y-5 shadow-lg flex flex-col justify-between`}>
          
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Productivity vs. Distraction Ratio</h3>
            </div>
            <span className="text-xs font-mono text-emerald-400">{dailyReport.marksScore}/100 Marks</span>
          </div>

          {/* Bar Chart Comparison: Productive vs Distraction */}
          <div className="h-44 w-full bg-black/20 rounded-xl p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} layout="vertical" margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                <XAxis type="number" stroke="#64748b" tickFormatter={(v) => `${v}h`} />
                <YAxis type="category" dataKey="name" stroke="#64748b" hide />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px', fontSize: '12px' }}
                  formatter={(val: number) => [`${val} Hours`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '4px' }} />
                <Bar dataKey="Productive" fill="#10b981" radius={[0, 6, 6, 0]} barSize={24} name="Productive Time (Hours)" />
                <Bar dataKey="Distraction" fill="#ef4444" radius={[0, 6, 6, 0]} barSize={24} name="Distraction / Reels (Hours)" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Platform Distribution Pie if any logs */}
          {pieData.length > 0 ? (
            <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 space-y-2 text-left">
              <p className="text-xs font-bold text-slate-300">Distraction Distribution by App</p>
              <div className="grid grid-cols-2 gap-2">
                {pieData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs p-1.5 rounded-lg bg-white/5">
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-slate-300 truncate max-w-[90px]">{item.name}</span>
                    </div>
                    <span className="font-mono text-white font-bold">{item.value}m</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-left space-y-1">
              <p className="text-xs font-bold text-emerald-300 flex items-center space-x-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Distraction Registered</span>
              </p>
              <p className="text-[11px] text-emerald-200/70">
                You are maximizing your marks! Keep your phone in your backpack during college lectures and study sprints.
              </p>
            </div>
          )}

          {/* Key Rule info */}
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-left flex items-start space-x-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-200/80 leading-tight">
              <strong className="text-amber-300">Formula Rule: </strong>
              First 15 minutes of social media have 0 penalty. Exceeding 45 mins begins heavily penalizing your daily report card grade.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
