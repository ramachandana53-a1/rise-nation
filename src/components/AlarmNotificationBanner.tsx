import React, { useState } from 'react';
import { 
  BellRing, 
  X, 
  Volume2, 
  CheckCircle2, 
  Zap, 
  Clock, 
  AlarmClock,
  Sparkles,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useFocus } from '../context/FocusContext';
import { THEMES } from '../utils/theme';

export const AlarmNotificationBanner: React.FC = () => {
  const {
    activeAlarmAlert,
    dismissAlarm,
    tasks,
    toggleTask,
    startFocusOnTask,
    setActiveTab,
    currentTheme,
    notificationPermission,
    isNotificationAllowed,
    requestNotifications,
  } = useFocus();

  const [dismissedBanner, setDismissedBanner] = useState(false);
  const theme = THEMES[currentTheme];

  const isAllowed = Boolean(
    isNotificationAllowed ||
    notificationPermission === 'granted' ||
    (typeof window !== 'undefined' && (
      localStorage.getItem('risenation_notifications_enabled') === 'true' ||
      ('Notification' in window && Notification.permission === 'granted')
    ))
  );

  // Completely unmount banner container if no active alarm and notification permission is granted
  if (!activeAlarmAlert && isAllowed) {
    return null;
  }

  // If no alarm is ringing and the user dismissed the banner, return null
  if (!activeAlarmAlert && dismissedBanner) {
    return null;
  }

  const handleStartTaskAndDismiss = () => {
    if (!activeAlarmAlert) return;
    const task = tasks.find(t => t.id === activeAlarmAlert.taskId);
    dismissAlarm();
    if (task) {
      startFocusOnTask(task);
      setActiveTab('schedule');
    }
  };

  const handleCompleteAndClaimMarks = () => {
    if (!activeAlarmAlert) return;
    const task = tasks.find(t => t.id === activeAlarmAlert.taskId);
    if (task && !task.completed) {
      toggleTask(task.id);
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    }
    dismissAlarm();
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 max-w-lg w-auto space-y-2 pointer-events-auto">
      
      {/* 1. Permission Prompt Pill if not granted */}
      {!isAllowed && !dismissedBanner && notificationPermission === 'default' && (
        <div className="p-3 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-emerald-500/40 shadow-2xl flex items-center justify-between gap-3 text-left animate-in slide-in-from-bottom-3">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 flex-shrink-0 animate-pulse">
              <BellRing className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">Enable Browser Alarms & Notifications</p>
              <p className="text-[11px] text-slate-400 truncate">Receive 4:00 AM alarm and live schedule alerts</p>
            </div>
          </div>
          <div className="flex items-center space-x-1.5 flex-shrink-0">
            <button
              onClick={requestNotifications}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap shadow-md transition-transform active:scale-95"
            >
              Allow
            </button>
            <button
              onClick={() => setDismissedBanner(true)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Active Ringing Alarm Alert Modal Banner */}
      {activeAlarmAlert && (
        <div 
          role="alert"
          aria-live="assertive"
          className="p-4 sm:p-5 rounded-2xl bg-slate-950/95 backdrop-blur-2xl border-2 border-emerald-400 shadow-[0_10px_40px_rgba(0,0,0,0.9),0_0_30px_rgba(52,211,153,0.35)] space-y-3 animate-in slide-in-from-bottom-5 duration-300 text-left"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start space-x-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center flex-shrink-0 mt-0.5 animate-bounce">
                <AlarmClock className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-400 text-black uppercase tracking-wider font-mono animate-pulse">
                    🔔 ALARM RINGING • {activeAlarmAlert.firedAt}
                  </span>
                  {activeAlarmAlert.marksWeight > 0 && (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                      +{activeAlarmAlert.marksWeight} Marks
                    </span>
                  )}
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                  {activeAlarmAlert.taskTitle}
                </h3>
                <p className="text-xs text-slate-300">
                  Time slot active: <span className="font-mono text-emerald-300">{activeAlarmAlert.timeSlot}</span>. Zero snooze! Jumpstart your focus.
                </p>
              </div>
            </div>

            <button
              onClick={dismissAlarm}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 flex-shrink-0"
              title="Stop Alarm sound"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-white/10">
            <button
              onClick={dismissAlarm}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/5"
            >
              Stop Tone & Dismiss
            </button>
            <button
              onClick={handleStartTaskAndDismiss}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white flex items-center space-x-1.5"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Start Focus Sprint</span>
            </button>
            <button
              onClick={handleCompleteAndClaimMarks}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 ${theme.buttonPrimary} shadow-md`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Complete & Claim Marks</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
