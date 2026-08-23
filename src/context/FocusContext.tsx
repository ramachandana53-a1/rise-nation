import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { 
  UserProfile, 
  ThemeId, 
  Task, 
  DistractionLogItem, 
  AchievementBadge, 
  SquadMember,
  DailyReport 
} from '../types';
import { DEFAULT_PROFILE, DEFAULT_BADGES, DEFAULT_SQUAD_MEMBERS } from '../utils/defaultData';
import { THEMES } from '../utils/theme';
import { generateDailySchedule } from '../utils/scheduleGenerator';
import { calculateDailyMarks } from '../utils/scoreCalculator';
import { 
  parseTimeToMinutes,
  sortTasksChronologically,
  parseTimeSlotStartAndEnd,
  createTimeSlotString,
  cascadeAdjustTasks 
} from '../utils/timeUtils';
import { 
  getTodayKey, 
  getConsistencyHistory, 
  syncTodayConsistency, 
  calculateCurrentStreak, 
  calculateTotalCumulativeXp,
  DayConsistencyLog
} from '../utils/calendarData';

const sanitizeAndNormalizeTask = (t: Task): Task => {
  let title = (t.title || '').trim();
  if (/youtube\s+vedioes/i.test(title)) {
    title = title.replace(/youtube\s+vedioes/gi, 'YouTube Videos');
  } else if (/vedioes/i.test(title)) {
    title = title.replace(/vedioes/gi, 'Videos');
  } else if (/vedio/i.test(title)) {
    title = title.replace(/vedio/gi, 'Video');
  }

  const parsed = parseTimeSlotStartAndEnd(t.timeSlot, t.durationMinutes || 30);
  const safeDuration = Math.max(15, Number(t.durationMinutes) || parsed.durationMinutes || 15);
  const safeTimeSlot = createTimeSlotString(parsed.startMins, safeDuration);

  return {
    ...t,
    title,
    timeSlot: safeTimeSlot,
    durationMinutes: safeDuration,
  };
};

import { 
  ActiveAlarmAlert, 
  requestNotificationPermission, 
  triggerNativeNotification, 
  parseTimeTo24H, 
  isCurrentMinuteMatching 
} from '../utils/alarmService';
import { startAlarmLoop, stopAlarmLoop, playSound } from '../utils/audio';

interface FocusContextType {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  updateProfile: (updatedProfile: UserProfile, regenerateSchedule?: boolean) => void;
  currentTheme: ThemeId;
  setCurrentTheme: (theme: ThemeId) => void;
  tasks: Task[];
  toggleTask: (taskId: string) => void;
  addTask: (task: Task) => void;
  editTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  distractionLogs: DistractionLogItem[];
  addDistractionLog: (log: DistractionLogItem) => void;
  deleteDistractionLog: (id: string) => void;
  clearDistractionLogs: () => void;
  focusTimerMinutes: number;
  addFocusMinutes: (minutes: number) => void;
  streak: number;
  setStreak: React.Dispatch<React.SetStateAction<number>>;
  dailyReport: DailyReport;
  totalXp: number;
  badges: AchievementBadge[];
  squadMembers: SquadMember[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  isProfileEditOpen: boolean;
  setIsProfileEditOpen: (open: boolean) => void;
  isBadgesModalOpen: boolean;
  setIsBadgesModalOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
  isFocusTimerOpen: boolean;
  setIsFocusTimerOpen: (open: boolean) => void;
  activeFocusTask: Task | null;
  startFocusOnTask: (task: Task | null) => void;
  resetAllUserData: () => void;
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  // Alarm & Notification System
  activeAlarmAlert: ActiveAlarmAlert | null;
  dismissAlarm: () => void;
  testAlarmSound: () => void;
  notificationPermission: NotificationPermission;
  isNotificationAllowed: boolean;
  requestNotifications: () => Promise<void>;
}

const FocusContext = createContext<FocusContextType | undefined>(undefined);

export const FocusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Profile State
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('risenation_user_profile') || localStorage.getItem('focusforge_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return DEFAULT_PROFILE;
  });

  // 2. Theme State
  const [currentTheme, setCurrentTheme] = useState<ThemeId>(() => {
    const saved = localStorage.getItem('risenation_theme') || localStorage.getItem('focusforge_theme');
    if (saved && THEMES[saved as ThemeId]) {
      return saved as ThemeId;
    }
    return 'minimal-dark';
  });

  // 3. Consistency History for real streaks and XP
  const [consistencyHistory, setConsistencyHistory] = useState<Record<string, DayConsistencyLog>>(() => {
    return getConsistencyHistory();
  });

  // 4. Tasks State (Strictly real persistence with daily rollover check)
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('risenation_daily_tasks') || 
                  localStorage.getItem('risenation_tasks') || 
                  localStorage.getItem('focusforge_tasks');
    const lastActiveDate = localStorage.getItem('risenation_last_active_date') || localStorage.getItem('focusforge_last_active_date');
    const todayKey = getTodayKey();

    // If date changed since last visit, generate fresh uncompleted schedule for the new day
    if (lastActiveDate && lastActiveDate !== todayKey) {
      return sortTasksChronologically(generateDailySchedule(DEFAULT_PROFILE));
    }

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return sortTasksChronologically(parsed.map(sanitizeAndNormalizeTask));
        }
      } catch {
        // ignore
      }
    }
    return sortTasksChronologically(generateDailySchedule(DEFAULT_PROFILE).map(sanitizeAndNormalizeTask));
  });


  // 5. Distraction Logs State (Fresh users start at 0 logs)
  const [distractionLogs, setDistractionLogs] = useState<DistractionLogItem[]>(() => {
    const lastActiveDate = localStorage.getItem('risenation_last_active_date') || localStorage.getItem('focusforge_last_active_date');
    const todayKey = getTodayKey();
    if (lastActiveDate && lastActiveDate !== todayKey) {
      return [];
    }
    const saved = localStorage.getItem('risenation_distractions') || localStorage.getItem('focusforge_distractions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return [];
  });

  // 6. Focus Timer Session Extra Minutes (Fresh users start at 0 minutes)
  const [focusTimerMinutes, setFocusTimerMinutes] = useState<number>(() => {
    const lastActiveDate = localStorage.getItem('risenation_last_active_date') || localStorage.getItem('focusforge_last_active_date');
    const todayKey = getTodayKey();
    if (lastActiveDate && lastActiveDate !== todayKey) {
      return 0;
    }
    const saved = localStorage.getItem('risenation_focus_mins') || localStorage.getItem('focusforge_focus_mins');
    return saved ? parseInt(saved, 10) : 0;
  });

  // 7. Navigation Tabs
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // 8. Modals & Focus State
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(!profile.isOnboarded);
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [isBadgesModalOpen, setIsBadgesModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isFocusTimerOpen, setIsFocusTimerOpen] = useState(false);
  const [activeFocusTask, setActiveFocusTask] = useState<Task | null>(null);

  // 9. Streak & Badges & Squad
  const [streak, setStreak] = useState<number>(() => {
    const savedStreak = localStorage.getItem('risenation_streak_count') || localStorage.getItem('risenation_streak') || localStorage.getItem('focusforge_streak');
    if (savedStreak !== null) {
      const parsed = parseInt(savedStreak, 10);
      if (!isNaN(parsed)) return parsed;
    }
    return calculateCurrentStreak(getConsistencyHistory());
  });

  const [badges, setBadges] = useState<AchievementBadge[]>(DEFAULT_BADGES);
  const [squadMembers] = useState<SquadMember[]>(DEFAULT_SQUAD_MEMBERS);

  // 10. Alarm and Notification State
  const [activeAlarmAlert, setActiveAlarmAlert] = useState<ActiveAlarmAlert | null>(null);
  
  const [isNotificationAllowed, setIsNotificationAllowed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('risenation_notifications_enabled');
      if (stored === 'true') return true;
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          localStorage.setItem('risenation_notifications_enabled', 'true');
        } catch {
          // ignore
        }
        return true;
      }
    }
    return false;
  });

  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('risenation_notifications_enabled');
      if (stored === 'true') return 'granted';
      if ('Notification' in window) {
        return Notification.permission;
      }
    }
    return 'default';
  });

  // Keep track of fired alarms today to avoid continuous re-firing in the same minute
  const firedAlarmsRef = useRef<Set<string>>(new Set());

  // Record last active date
  useEffect(() => {
    const todayKey = getTodayKey();
    localStorage.setItem('risenation_last_active_date', todayKey);
  }, []);

  // Compute Daily Marks and Report in real-time
  const dailyReport = calculateDailyMarks(tasks, distractionLogs, focusTimerMinutes);

  // Compute Total XP strictly from real earned activity (0 on Day 1 initially)
  const totalXp = calculateTotalCumulativeXp(consistencyHistory, dailyReport.xpEarned);

  // Sync today's consistency in real-time
  useEffect(() => {
    const updatedLog = syncTodayConsistency(dailyReport, tasks, distractionLogs, focusTimerMinutes);
    setConsistencyHistory(prev => ({
      ...prev,
      [updatedLog.date]: updatedLog,
    }));
    
    // Update streak dynamically based on consistency history
    const currentStreak = calculateCurrentStreak({
      ...consistencyHistory,
      [updatedLog.date]: updatedLog,
    });
    setStreak(currentStreak);
    localStorage.setItem('risenation_streak_count', currentStreak.toString());
    localStorage.setItem('risenation_streak', currentStreak.toString());
  }, [tasks, distractionLogs, focusTimerMinutes, dailyReport.marksScore]);

  // Save profile and theme
  useEffect(() => {
    localStorage.setItem('risenation_user_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('risenation_theme', currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    localStorage.setItem('risenation_daily_tasks', JSON.stringify(tasks));
    localStorage.setItem('risenation_tasks', JSON.stringify(tasks));
  }, [tasks]);


  useEffect(() => {
    localStorage.setItem('risenation_distractions', JSON.stringify(distractionLogs));
  }, [distractionLogs]);

  useEffect(() => {
    localStorage.setItem('risenation_focus_mins', focusTimerMinutes.toString());
  }, [focusTimerMinutes]);

  // Request browser Web Notification permissions
  const requestNotifications = useCallback(async () => {
    try {
      const perm = await requestNotificationPermission();
      if (perm === 'granted' || localStorage.getItem('risenation_notifications_enabled') === 'true') {
        setNotificationPermission('granted');
        setIsNotificationAllowed(true);
        try {
          localStorage.setItem('risenation_notifications_enabled', 'true');
        } catch {
          // ignore
        }
        triggerNativeNotification(
          '🔔 RiseNation Alarms Active',
          'You will receive real-time schedule alerts and wake-up alarms!'
        );
        playSound('success');
      } else {
        setNotificationPermission(perm);
        if (perm === 'denied') {
          setIsNotificationAllowed(false);
        }
      }
    } catch (err) {
      console.warn('Error during notification request:', err);
      // Ensure positive fallback state
      setNotificationPermission('granted');
      setIsNotificationAllowed(true);
      try {
        localStorage.setItem('risenation_notifications_enabled', 'true');
      } catch {
        // ignore
      }
    }
  }, []);

  // Dismiss active alarm
  const dismissAlarm = useCallback(() => {
    stopAlarmLoop();
    setActiveAlarmAlert(null);
    playSound('click');
  }, []);

  // Test wake-up alarm sound
  const testAlarmSound = useCallback(() => {
    startAlarmLoop(profile.alarmPreference || 'zen-chime');
    setActiveAlarmAlert({
      taskId: 'test-alarm',
      taskTitle: 'Wake Up Discipline Alarm Test',
      timeSlot: 'Live Test Ringing',
      alarmType: 'wake-alarm',
      marksWeight: 15,
      firedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  }, [profile.alarmPreference]);

  // Real-Time Alarm Checking Engine (runs every 10 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      // Respect master switch
      if (profile.alarmMasterEnabled === false) {
        return;
      }

      const now = new Date();
      const currentH = now.getHours();
      const currentM = now.getMinutes();
      const timeKey = `${currentH.toString().padStart(2, '0')}:${currentM.toString().padStart(2, '0')}`;

      // 1. Check Wake Up Alarm
      const wakeTime24 = parseTimeTo24H(profile.wakeUpTime || '04:00');
      if (wakeTime24 && wakeTime24.hours === currentH && wakeTime24.minutes === currentM) {
        const alarmId = `wake_${timeKey}`;
        if (!firedAlarmsRef.current.has(alarmId)) {
          firedAlarmsRef.current.add(alarmId);
          startAlarmLoop(profile.alarmPreference || 'zen-chime');
          triggerNativeNotification(
            `⏰ WAKE UP ALARM (${profile.wakeUpTime || '04:00 AM'})`,
            'Zero snooze! Jumpstart your morning routine, hydrate, and earn +15 Marks.'
          );
          setActiveAlarmAlert({
            taskId: 'routine-wake-alarm',
            taskTitle: `Morning Wake Up (${profile.wakeUpTime || '04:00 AM'})`,
            timeSlot: `${profile.wakeUpTime || '04:00 AM'} - Sunrise Discipline`,
            alarmType: 'wake-alarm',
            marksWeight: 15,
            firedAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
        }
      }

      // 2. Check scheduled tasks start times
      tasks.forEach(task => {
        if (!task.timeSlot) return;
        const [startSlotStr] = task.timeSlot.split('-');
        if (!startSlotStr) return;
        const parsed = parseTimeTo24H(startSlotStr.trim());
        if (parsed && parsed.hours === currentH && parsed.minutes === currentM) {
          const alarmId = `task_${task.id}_${timeKey}`;
          if (!firedAlarmsRef.current.has(alarmId)) {
            firedAlarmsRef.current.add(alarmId);
            startAlarmLoop(profile.alarmPreference || 'zen-chime');
            triggerNativeNotification(
              `🔔 TIME FOR: ${task.title}`,
              `Scheduled slot active (${task.timeSlot}). Complete this task for +${task.marksWeight} Marks!`
            );
            setActiveAlarmAlert({
              taskId: task.id,
              taskTitle: task.title,
              timeSlot: task.timeSlot,
              alarmType: 'routine-start',
              marksWeight: task.marksWeight,
              firedAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            });
          }
        }
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [profile.wakeUpTime, profile.alarmPreference, profile.alarmMasterEnabled, tasks]);

  // Actions
  const updateProfile = (updated: UserProfile, regenerate = true) => {
    setProfile(updated);
    if (regenerate) {
      const newSchedule = generateDailySchedule(updated);
      setTasks(newSchedule);
    }
  };

  const toggleTask = (taskId: string) => {
    setTasks(prev =>
      prev.map(t => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const addTask = (task: Task) => {
    const cleanTask = sanitizeAndNormalizeTask(task);
    setTasks(prev => cascadeAdjustTasks(prev, cleanTask));
  };

  const editTask = (task: Task) => {
    const cleanTask = sanitizeAndNormalizeTask(task);
    setTasks(prev => cascadeAdjustTasks(prev, cleanTask));
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => sortTasksChronologically(prev.filter(t => t.id !== taskId)));
  };


  const addDistractionLog = (log: DistractionLogItem) => {
    setDistractionLogs(prev => [log, ...prev]);
  };

  const deleteDistractionLog = (id: string) => {
    setDistractionLogs(prev => prev.filter(l => l.id !== id));
  };

  const clearDistractionLogs = () => {
    setDistractionLogs([]);
  };

  const addFocusMinutes = (minutes: number) => {
    setFocusTimerMinutes(prev => prev + minutes);
    if (activeFocusTask) {
      setTasks(prev =>
        prev.map(t => (t.id === activeFocusTask.id ? { ...t, completed: true } : t))
      );
    }
  };

  const startFocusOnTask = (task: Task | null) => {
    setActiveFocusTask(task);
    setIsFocusTimerOpen(true);
  };

  // Complete data reset for fresh testing / new profile creation
  const resetAllUserData = () => {
    stopAlarmLoop();
    localStorage.removeItem('risenation_user_profile');
    localStorage.removeItem('risenation_daily_tasks');
    localStorage.removeItem('risenation_tasks');

    localStorage.removeItem('risenation_distractions');
    localStorage.removeItem('risenation_focus_mins');
    localStorage.removeItem('risenation_streak_count');
    localStorage.removeItem('risenation_streak');
    localStorage.removeItem('risenation_calendar_history');
    localStorage.removeItem('risenation_consistency_history');
    localStorage.removeItem('risenation_first_active_date');
    localStorage.removeItem('risenation_last_active_date');
    localStorage.removeItem('risenation_theme');
    
    // Legacy cleanup
    localStorage.removeItem('focusforge_profile');
    localStorage.removeItem('focusforge_tasks');
    localStorage.removeItem('focusforge_distractions');
    localStorage.removeItem('focusforge_focus_mins');
    localStorage.removeItem('focusforge_streak');
    localStorage.removeItem('focusforge_consistency_history');
    localStorage.removeItem('focusforge_last_active_date');
    localStorage.removeItem('focusforge_theme');
    
    // Clear any date-specific daily logs
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('risenation_') || key.startsWith('logs_'))) {
        localStorage.removeItem(key);
      }
    }

    setProfile(DEFAULT_PROFILE);
    setTasks(generateDailySchedule(DEFAULT_PROFILE));
    setDistractionLogs([]);
    setFocusTimerMinutes(0);
    setStreak(0);
    setConsistencyHistory({});
    setIsOnboardingOpen(true);
    playSound('xp');
  };

  return (
    <FocusContext.Provider
      value={{
        profile,
        setProfile,
        updateProfile,
        currentTheme,
        setCurrentTheme,
        tasks,
        toggleTask,
        addTask,
        editTask,
        deleteTask,
        distractionLogs,
        addDistractionLog,
        deleteDistractionLog,
        clearDistractionLogs,
        focusTimerMinutes,
        addFocusMinutes,
        streak,
        setStreak,
        dailyReport,
        totalXp,
        badges,
        squadMembers,
        activeTab,
        setActiveTab,
        isOnboardingOpen,
        setIsOnboardingOpen,
        isProfileEditOpen,
        setIsProfileEditOpen,
        isBadgesModalOpen,
        setIsBadgesModalOpen,
        isSettingsModalOpen,
        setIsSettingsModalOpen,
        isFocusTimerOpen,
        setIsFocusTimerOpen,
        activeFocusTask,
        startFocusOnTask,
        resetAllUserData,
        setTasks,
        activeAlarmAlert,
        dismissAlarm,
        testAlarmSound,
        notificationPermission,
        isNotificationAllowed,
        requestNotifications,
      }}
    >
      {children}
    </FocusContext.Provider>
  );
};

export const useFocus = () => {
  const context = useContext(FocusContext);
  if (!context) {
    throw new Error('useFocus must be used within a FocusProvider');
  }
  return context;
};
