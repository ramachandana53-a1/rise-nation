import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  BellRing, 
  CheckCircle2, 
  X, 
  Play, 
  ShieldAlert, 
  Volume2, 
  Clock, 
  Flame, 
  Sparkles,
  Zap,
  GraduationCap,
  Activity,
  Code,
  Target,
  Bus,
  Moon,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ScheduledReminder, STANDARD_SCHEDULED_REMINDERS, getCurrentTimeInMinutes } from '../utils/timeUtils';
import { useFocus } from '../context/FocusContext';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';

export const ReminderNotificationManager: React.FC = () => {
  const { 
    tasks, 
    toggleTask, 
    startFocusOnTask, 
    setActiveTab, 
    currentTheme, 
    profile 
  } = useFocus();

  const theme = THEMES[currentTheme];
  const [activeReminder, setActiveReminder] = useState<ScheduledReminder | null>(null);
  const [dismissedReminders, setDismissedReminders] = useState<string[]>([]);
  const [isTestDrawerOpen, setIsTestDrawerOpen] = useState(false);

  // Check automated reminders on interval (every 10 seconds)
  useEffect(() => {
    const checkSchedule = () => {
      const currentMins = getCurrentTimeInMinutes();

      // Check if within College DND (08:30 AM to 03:30 PM => 510 to 930 mins)
      const isCollegeDndTime = currentMins >= 510 && currentMins <= 930;

      // Find matching reminder within +/- 15 mins window that hasn't been dismissed
      const match = STANDARD_SCHEDULED_REMINDERS.find(rem => {
        if (dismissedReminders.includes(rem.id)) return false;
        
        // If it's DND reminder, show it if we just entered
        if (rem.isDND && isCollegeDndTime) return false; // don't spam during DND

        const diff = Math.abs(currentMins - rem.timeMins);
        return diff <= 10;
      });

      if (match && (!activeReminder || activeReminder.id !== match.id)) {
        setActiveReminder(match);
        if (profile.soundEnabled && match.soundToPlay) {
          playSound(match.soundToPlay);
        }
      }
    };

    checkSchedule();
    const interval = setInterval(checkSchedule, 15000);
    return () => clearInterval(interval);
  }, [dismissedReminders, activeReminder, profile.soundEnabled]);

  const handleTriggerManualReminder = (rem: ScheduledReminder) => {
    if (profile.soundEnabled) {
      if (rem.soundToPlay) {
        playSound(rem.soundToPlay);
      } else {
        playSound('success');
      }
    }
    setActiveReminder(rem);
  };

  const handleDismiss = () => {
    if (activeReminder) {
      setDismissedReminders(prev => [...prev, activeReminder.id]);
      setActiveReminder(null);
    }
  };

  const handleClaimAndComplete = (rem: ScheduledReminder) => {
    if (rem.type === 'reels_audit') {
      setActiveTab('distraction');
      handleDismiss();
      return;
    }

    if (rem.associatedTaskId) {
      const task = tasks.find(t => t.id === rem.associatedTaskId);
      if (task && !task.completed) {
        toggleTask(task.id);
      }
    }

    if (profile.soundEnabled) playSound('success');
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }

    handleDismiss();
  };

  const getReminderCategoryIcon = (category: string) => {
    switch (category) {
      case 'academic': return <GraduationCap className="w-5 h-5 text-blue-400" />;
      case 'health': return <Activity className="w-5 h-5 text-emerald-400" />;
      case 'coding': return <Code className="w-5 h-5 text-indigo-400" />;
      case 'gate_prep': return <Target className="w-5 h-5 text-rose-400" />;
      case 'transit': return <Bus className="w-5 h-5 text-cyan-400" />;
      default: return <Zap className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <>
      {/* 1. Floating Interactive Toast Alert Banner (Automated Notification Popup) */}
      {activeReminder && (
        <div 
          role="alert"
          aria-live="polite"
          className="fixed top-18 right-3 sm:right-6 z-50 max-w-md w-[calc(100vw-24px)] sm:w-auto backdrop-blur-2xl bg-slate-950/95 border-2 border-emerald-400/60 rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.8),0_0_20px_rgba(52,211,153,0.3)] p-4 text-left animate-in slide-in-from-top-4 duration-300"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center flex-shrink-0 mt-0.5 animate-pulse">
                {getReminderCategoryIcon(activeReminder.category)}
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400 text-black uppercase tracking-wider font-mono">
                    ⏰ {activeReminder.timeDisplay} Notification
                  </span>
                  {activeReminder.marksReward > 0 && (
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                      +{activeReminder.marksReward} Marks
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-bold text-white tracking-tight">
                  {activeReminder.title}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeReminder.message}
                </p>
              </div>
            </div>

            <button
              onClick={handleDismiss}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 flex-shrink-0"
              title="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Action Buttons inside the notification toast */}
          <div className="flex items-center justify-end space-x-2 mt-3 pt-2.5 border-t border-white/10">
            <button
              onClick={handleDismiss}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/5"
            >
              Later
            </button>

            {activeReminder.type === 'reels_audit' ? (
              <button
                onClick={() => handleClaimAndComplete(activeReminder)}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white flex items-center space-x-1.5 shadow-md"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Audit Reels Screen Time</span>
              </button>
            ) : (
              <button
                onClick={() => handleClaimAndComplete(activeReminder)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 ${theme.buttonPrimary} shadow-md`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Claim +{activeReminder.marksReward} Marks & Complete</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. Schedule Notification Triggers & Time Simulation Tray */}
      <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2 text-left">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white">Automated Time Reminders & Alarm Prompts</h3>
              <p className="text-[11px] text-slate-400">
                Pushes real-time prompts when time slots start. Tap any reminder to test trigger & claim marks immediately.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsTestDrawerOpen(!isTestDrawerOpen)}
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 self-start sm:self-auto px-2.5 py-1 rounded-lg bg-white/5"
          >
            <span>{isTestDrawerOpen ? 'Hide Triggers' : 'Test / Trigger Reminders (8)'}</span>
            <ChevronRight className={`w-3.5 h-3.5 transform transition-transform ${isTestDrawerOpen ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {/* List of automated scheduled alerts */}
        {isTestDrawerOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 animate-in fade-in duration-200">
            {STANDARD_SCHEDULED_REMINDERS.map((rem) => {
              const Icon = getReminderCategoryIcon(rem.category);
              return (
                <button
                  key={rem.id}
                  onClick={() => handleTriggerManualReminder(rem)}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-400/40 text-left transition-all hover:scale-[1.02] flex items-start space-x-2.5 group"
                  title={`Click to simulate & test ${rem.timeDisplay} reminder`}
                >
                  <div className="p-1.5 rounded-lg bg-black/40 group-hover:bg-emerald-500/20 transition-colors flex-shrink-0 mt-0.5">
                    {Icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-slate-300 bg-white/10 px-1 rounded">
                        {rem.timeDisplay}
                      </span>
                      {rem.marksReward > 0 && (
                        <span className="text-[10px] font-mono font-bold text-emerald-400">
                          +{rem.marksReward}m
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-white truncate mt-0.5 group-hover:text-emerald-300">
                      {rem.title}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {rem.isDND ? '🔕 Silence Mode' : `Tap to trigger popup`}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};
