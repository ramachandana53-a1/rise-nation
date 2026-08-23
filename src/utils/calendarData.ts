import { DayConsistencyLog, WeeklyMilestone, DailyReport, Task, DistractionLogItem } from '../types';
export type { DayConsistencyLog, WeeklyMilestone };

const PRIMARY_STORAGE_KEY = 'risenation_calendar_history';
const LEGACY_STORAGE_KEYS = [
  'risenation_consistency_history',
  'focusforge_consistency_history'
];

/**
 * Formats a Date object to "YYYY-MM-DD"
 */
export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Gets today's date key formatted "YYYY-MM-DD" based on current device Date
 */
export function getTodayKey(): string {
  return formatDateKey(new Date());
}

/**
 * Gets the first date the user started using the app.
 * If not set, initializes to today's date dynamically.
 */
export function getFirstActiveDate(): string {
  try {
    let first = localStorage.getItem('risenation_first_active_date');
    if (!first) {
      first = getTodayKey();
      localStorage.setItem('risenation_first_active_date', first);
    }
    return first;
  } catch {
    return getTodayKey();
  }
}

/**
 * Calculates the ISO week number for a given date
 */
export function getISOWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

/**
 * Loads real consistency history from localStorage (pure user data, no fake mock seeding)
 * Any historical dates before the user's first day of app usage are stripped out.
 */
export function getConsistencyHistory(): Record<string, DayConsistencyLog> {
  try {
    const firstActive = getFirstActiveDate();
    const saved = localStorage.getItem(PRIMARY_STORAGE_KEY) ||
      localStorage.getItem('risenation_consistency_history') ||
      localStorage.getItem('focusforge_consistency_history');

    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        const cleaned: Record<string, DayConsistencyLog> = {};
        Object.keys(parsed).forEach(k => {
          // Only keep valid logs starting from user's first usage date
          if (k >= firstActive && parsed[k] && parsed[k].status !== 'empty') {
            cleaned[k] = parsed[k];
          }
        });
        return cleaned;
      }
    }
  } catch (err) {
    console.warn('Failed to parse consistency history from storage', err);
  }
  return {};
}

/**
 * Saves consistency history to localStorage under primary and legacy keys
 */
export function saveConsistencyHistory(history: Record<string, DayConsistencyLog>): void {
  try {
    localStorage.setItem(PRIMARY_STORAGE_KEY, JSON.stringify(history));
    localStorage.setItem('risenation_consistency_history', JSON.stringify(history));
    // Mirror each logged day
    Object.keys(history).forEach(key => {
      const formattedKey = `risenation_daily_logs_${key.replace(/-/g, '_')}`;
      localStorage.setItem(formattedKey, JSON.stringify(history[key]));
    });
  } catch (err) {
    console.warn('Failed to save consistency history', err);
  }
}

/**
 * Syncs today's live state with consistency storage in real-time
 */
export function syncTodayConsistency(
  dailyReport: DailyReport,
  tasks: Task[],
  distractionLogs: DistractionLogItem[],
  focusTimerMinutes: number
): DayConsistencyLog {
  const history = getConsistencyHistory();
  const todayKey = getTodayKey();
  const todayDate = new Date();

  const completedCount = tasks.filter(t => t.completed).length;
  // All daily core tasks for the current day are completed
  const allCoreTasksCompleted = tasks.length > 0 && tasks.every(t => t.completed);
  const isTargetAchieved = allCoreTasksCompleted;

  const existing = history[todayKey];

  const todayLog: DayConsistencyLog = {
    date: todayKey,
    status: isTargetAchieved ? 'completed' : 'in_progress',
    marksScore: dailyReport.marksScore,
    tasksCompleted: completedCount,
    totalTasks: tasks.length,
    productiveMinutes: dailyReport.productiveMinutes,
    distractionMinutes: dailyReport.distractionMinutes,
    focusTimerMinutes,
    xpEarned: dailyReport.xpEarned,
    weekNumber: getISOWeekNumber(todayDate),
    notes: existing?.notes || (isTargetAchieved ? 'All daily core tasks completed!' : 'Active day in progress.'),
    isOverridden: existing?.isOverridden,
  };

  history[todayKey] = todayLog;
  saveConsistencyHistory(history);

  // Also update real date key in localStorage (e.g. risenation_daily_logs_2026_08_21)
  const realDateKey = `risenation_daily_logs_${todayKey.replace(/-/g, '_')}`;
  try {
    localStorage.setItem(realDateKey, JSON.stringify(todayLog));
  } catch {
    // ignore
  }

  return todayLog;
}

/**
 * Calculates current consecutive streak of completed days using device local dates (Date())
 * - If all daily core tasks for the current day are completed, increment the streak by 1.
 * - If the user missed yesterday's tasks, reset the streak to 0 (or 1 upon completing today's tasks).
 * - If today is Day 1 of using the app, set the initial streak to 0 (or 1 upon finishing today's tasks).
 */
export function calculateCurrentStreak(history: Record<string, DayConsistencyLog>): number {
  const todayKey = getTodayKey();

  // Check if today is completed
  const todayLog = history[todayKey];
  const isTodayCompleted = Boolean(todayLog && todayLog.status === 'completed');

  // Check yesterday
  const checkDate = new Date();
  checkDate.setHours(0, 0, 0, 0);
  checkDate.setDate(checkDate.getDate() - 1);
  const yesterdayKey = formatDateKey(checkDate);
  const yesterdayLog = history[yesterdayKey];
  const isYesterdayCompleted = Boolean(yesterdayLog && yesterdayLog.status === 'completed');

  let pastConsecutiveStreak = 0;
  // If yesterday was completed, count backwards consecutive completed days
  if (isYesterdayCompleted) {
    while (true) {
      const key = formatDateKey(checkDate);
      const log = history[key];
      if (log && log.status === 'completed') {
        pastConsecutiveStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // If today's core tasks are completed:
  // Increment streak by 1 over unbroken past days (if Day 1 / missed yesterday, 0 + 1 = 1)
  if (isTodayCompleted) {
    return pastConsecutiveStreak + 1;
  }

  // If today is still in progress:
  // If yesterday was completed, streak is pastConsecutiveStreak
  // If yesterday was missed (or Day 1), streak is 0
  return isYesterdayCompleted ? pastConsecutiveStreak : 0;
}

/**
 * Calculates total cumulative XP from consistency history
 */
export function calculateTotalCumulativeXp(history: Record<string, DayConsistencyLog>, todayXpEarned: number): number {
  const todayKey = getTodayKey();
  let total = todayXpEarned;
  Object.keys(history).forEach(key => {
    if (key !== todayKey && history[key] && history[key].status !== 'empty') {
      total += history[key].xpEarned || 0;
    }
  });
  return total;
}

/**
 * Toggles a day's status between completed (✅) and missed (❌)
 */
export function toggleDayStatus(dateKey: string): Record<string, DayConsistencyLog> {
  const history = getConsistencyHistory();
  const existing = history[dateKey];
  const dateObj = new Date(dateKey + 'T00:00:00');

  if (existing) {
    const newStatus = existing.status === 'completed' ? 'missed' : 'completed';
    history[dateKey] = {
      ...existing,
      status: newStatus,
      marksScore: newStatus === 'completed' ? Math.max(75, existing.marksScore) : Math.min(30, existing.marksScore),
      isOverridden: true,
    };
  } else {
    history[dateKey] = {
      date: dateKey,
      status: 'completed',
      marksScore: 85,
      tasksCompleted: 6,
      totalTasks: 7,
      productiveMinutes: 240,
      distractionMinutes: 10,
      focusTimerMinutes: 45,
      xpEarned: 350,
      weekNumber: getISOWeekNumber(dateObj),
      isOverridden: true,
      notes: 'Manually verified habit completion.',
    };
  }

  saveConsistencyHistory(history);
  return history;
}

/**
 * Updates notes on a day
 */
export function updateDayNotes(dateKey: string, notes: string): Record<string, DayConsistencyLog> {
  const history = getConsistencyHistory();
  if (history[dateKey]) {
    history[dateKey].notes = notes;
    saveConsistencyHistory(history);
  }
  return history;
}

/**
 * Calendar Grid Builder for a given Year and Month
 */
export interface MonthCalendarData {
  year: number;
  month: number; // 0-11
  monthName: string;
  weeks: {
    weekNumber: number;
    days: (DayConsistencyLog & {
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isFuture: boolean;
    })[];
    isPerfectWeek: boolean;
    completedDaysCount: number;
    totalActiveDays: number;
  }[];
  monthlyStats: {
    totalDaysInMonth: number;
    loggedDays: number;
    completedDays: number;
    missedDays: number;
    perfectionRate: number;
    perfectWeeksCount: number;
    averageScore: number;
  };
}

export function getMonthCalendarData(
  year: number,
  month: number,
  history: Record<string, DayConsistencyLog>
): MonthCalendarData {
  const todayKey = getTodayKey();
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  const firstActiveDate = getFirstActiveDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();

  // Find Monday-based start offset (0 = Mon, 6 = Sun)
  const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7;

  const weeks: MonthCalendarData['weeks'] = [];
  let currentWeekDays: any[] = [];
  let currentWeekNumber = getISOWeekNumber(firstDayOfMonth);

  // Pad beginning days from previous month
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const prevDayNum = prevMonthLastDay - i;
    const prevDate = new Date(year, month - 1, prevDayNum);
    prevDate.setHours(0, 0, 0, 0);
    const key = formatDateKey(prevDate);
    const log = history[key];
    const isFuture = prevDate > todayDate;
    const isToday = key === todayKey;

    let status: DayConsistencyLog['status'] = 'empty';
    if (isFuture) {
      status = 'future';
    } else if (isToday) {
      status = log ? log.status : 'in_progress';
    } else if (log && log.status !== 'empty') {
      status = log.status;
    } else if (key < firstActiveDate) {
      // Days prior to user's first usage remain empty/neutral
      status = 'empty';
    } else {
      // Missed active day
      status = 'missed';
    }

    currentWeekDays.push({
      date: key,
      dayNumber: prevDayNum,
      isCurrentMonth: false,
      isToday,
      isFuture,
      status,
      marksScore: log ? log.marksScore : 0,
      tasksCompleted: log ? log.tasksCompleted : 0,
      totalTasks: log ? log.totalTasks : 7,
      productiveMinutes: log ? log.productiveMinutes : 0,
      distractionMinutes: log ? log.distractionMinutes : 0,
      focusTimerMinutes: log ? log.focusTimerMinutes : 0,
      xpEarned: log ? log.xpEarned : 0,
      weekNumber: getISOWeekNumber(prevDate),
      notes: log?.notes,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const curDate = new Date(year, month, d);
    curDate.setHours(0, 0, 0, 0);
    const key = formatDateKey(curDate);
    const isToday = key === todayKey;
    const isFuture = curDate > todayDate;
    const log = history[key];

    let status: DayConsistencyLog['status'] = 'empty';
    if (isFuture) {
      status = 'future';
    } else if (isToday) {
      status = log ? log.status : 'in_progress';
    } else if (log && log.status !== 'empty') {
      status = log.status;
    } else if (key < firstActiveDate) {
      // Days prior to user's first usage remain empty/neutral
      status = 'empty';
    } else {
      // Missed active day after user started
      status = 'missed';
    }

    const dayObj = {
      date: key,
      dayNumber: d,
      isCurrentMonth: true,
      isToday,
      isFuture,
      status,
      marksScore: log ? log.marksScore : 0,
      tasksCompleted: log ? log.tasksCompleted : 0,
      totalTasks: log ? log.totalTasks : 7,
      productiveMinutes: log ? log.productiveMinutes : 0,
      distractionMinutes: log ? log.distractionMinutes : 0,
      focusTimerMinutes: log ? log.focusTimerMinutes : 0,
      xpEarned: log ? log.xpEarned : 0,
      weekNumber: getISOWeekNumber(curDate),
      notes: log?.notes,
    };

    currentWeekDays.push(dayObj);

    // If Sunday or end of month, close week
    if (currentWeekDays.length === 7) {
      const activeLoggedDays = currentWeekDays.filter(day => !day.isFuture && day.status !== 'empty');
      const completedCount = activeLoggedDays.filter(day => day.status === 'completed').length;
      const isPerfectWeek = activeLoggedDays.length >= 5 && completedCount === activeLoggedDays.length;

      weeks.push({
        weekNumber: currentWeekNumber,
        days: currentWeekDays,
        isPerfectWeek,
        completedDaysCount: completedCount,
        totalActiveDays: activeLoggedDays.length,
      });

      currentWeekDays = [];
      if (d < daysInMonth) {
        currentWeekNumber = getISOWeekNumber(new Date(year, month, d + 1));
      }
    }
  }

  // Pad remaining days to complete last week of 7 days
  if (currentWeekDays.length > 0 && currentWeekDays.length < 7) {
    let nextMonthDay = 1;
    while (currentWeekDays.length < 7) {
      const nextDate = new Date(year, month + 1, nextMonthDay);
      nextDate.setHours(0, 0, 0, 0);
      const key = formatDateKey(nextDate);
      const log = history[key];
      const isFuture = nextDate > todayDate;
      const isToday = key === todayKey;

      let status: DayConsistencyLog['status'] = 'empty';
      if (isFuture) {
        status = 'future';
      } else if (isToday) {
        status = log ? log.status : 'in_progress';
      } else if (log && log.status !== 'empty') {
        status = log.status;
      } else if (key < firstActiveDate) {
        status = 'empty';
      } else {
        status = 'missed';
      }

      currentWeekDays.push({
        date: key,
        dayNumber: nextMonthDay,
        isCurrentMonth: false,
        isToday,
        isFuture,
        status,
        marksScore: log ? log.marksScore : 0,
        tasksCompleted: log ? log.tasksCompleted : 0,
        totalTasks: log ? log.totalTasks : 7,
        productiveMinutes: log ? log.productiveMinutes : 0,
        distractionMinutes: log ? log.distractionMinutes : 0,
        focusTimerMinutes: log ? log.focusTimerMinutes : 0,
        xpEarned: log ? log.xpEarned : 0,
        weekNumber: getISOWeekNumber(nextDate),
        notes: log?.notes,
      });
      nextMonthDay++;
    }

    const activeLoggedDays = currentWeekDays.filter(day => !day.isFuture && day.status !== 'empty');
    const completedCount = activeLoggedDays.filter(day => day.status === 'completed').length;
    const isPerfectWeek = activeLoggedDays.length >= 5 && completedCount === activeLoggedDays.length;

    weeks.push({
      weekNumber: currentWeekNumber,
      days: currentWeekDays,
      isPerfectWeek,
      completedDaysCount: completedCount,
      totalActiveDays: activeLoggedDays.length,
    });
  }

  // Calculate Monthly aggregate statistics from real logged entries
  const currentMonthLogs = Object.keys(history)
    .filter(k => {
      const parts = k.split('-');
      return parseInt(parts[0], 10) === year && parseInt(parts[1], 10) === (month + 1);
    })
    .map(k => history[k])
    .filter(l => l && (l.status === 'completed' || l.status === 'missed'));

  const completedDays = currentMonthLogs.filter(l => l.status === 'completed').length;
  const missedDays = currentMonthLogs.filter(l => l.status === 'missed').length;
  const loggedDays = currentMonthLogs.length;
  const totalScores = currentMonthLogs.reduce((sum, l) => sum + l.marksScore, 0);
  const avgScore = loggedDays > 0 ? Math.round(totalScores / loggedDays) : 0;
  const perfectWeeks = weeks.filter(w => w.isPerfectWeek).length;

  return {
    year,
    month,
    monthName: monthNames[month],
    weeks,
    monthlyStats: {
      totalDaysInMonth: daysInMonth,
      loggedDays,
      completedDays,
      missedDays,
      perfectionRate: loggedDays > 0 ? Math.round((completedDays / loggedDays) * 100) : 0,
      perfectWeeksCount: perfectWeeks,
      averageScore: avgScore,
    },
  };
}

/**
 * Builds GitHub-style Yearly Contribution Heat Map Data (365 days)
 */
export interface YearlyHeatmapData {
  year: number;
  totalDays: number;
  consistentDays: number;
  missedDays: number;
  perfectionRate: number;
  longestStreak: number;
  totalXpEarned: number;
  weeks: {
    weekIndex: number;
    days: {
      date: string;
      dayOfWeek: number; // 0-6 (0=Mon, 6=Sun)
      marksScore: number;
      status: 'completed' | 'missed' | 'partial' | 'in_progress' | 'future' | 'empty';
      intensity: 0 | 1 | 2 | 3 | 4; // 0=none, 1=missed (red), 2=partial (amber), 3=completed (green), 4=star (emerald)
      tasksCompleted: number;
      totalTasks: number;
      isToday: boolean;
    }[];
  }[];
}

export function getYearlyHeatmapData(
  year: number,
  history: Record<string, DayConsistencyLog>
): YearlyHeatmapData {
  const todayKey = getTodayKey();
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  const firstActiveDate = getFirstActiveDate();

  // Generate date array from Jan 1 to Dec 31
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);
  
  // Align start to Monday
  const dayOffset = (startDate.getDay() + 6) % 7;
  const calendarStart = new Date(startDate);
  calendarStart.setDate(calendarStart.getDate() - dayOffset);

  const weeks: YearlyHeatmapData['weeks'] = [];
  let currentDays: any[] = [];
  let weekIdx = 0;

  let consistentDaysCount = 0;
  let missedDaysCount = 0;
  let totalXp = 0;
  let currentStreakCounter = 0;
  let maxStreakCounter = 0;

  const cur = new Date(calendarStart);

  while (cur <= endDate || currentDays.length > 0) {
    const key = formatDateKey(cur);
    const isWithinYear = cur.getFullYear() === year;
    const isToday = key === todayKey;
    const isFuture = cur > todayDate;
    const log = history[key];

    let intensity: 0 | 1 | 2 | 3 | 4 = 0;
    let status: 'completed' | 'missed' | 'partial' | 'in_progress' | 'future' | 'empty' = 'empty';

    if (isWithinYear) {
      if (isFuture) {
        status = 'future';
        intensity = 0;
      } else if (isToday) {
        if (log && log.status === 'completed') {
          status = 'completed';
          consistentDaysCount++;
          currentStreakCounter++;
          if (currentStreakCounter > maxStreakCounter) maxStreakCounter = currentStreakCounter;
          intensity = log.marksScore >= 90 ? 4 : 3;
          totalXp += log.xpEarned;
        } else {
          status = 'in_progress';
          intensity = 2;
        }
      } else if (log && log.status !== 'empty') {
        status = log.status;
        totalXp += log.xpEarned;
        if (log.status === 'completed') {
          consistentDaysCount++;
          currentStreakCounter++;
          if (currentStreakCounter > maxStreakCounter) maxStreakCounter = currentStreakCounter;
          intensity = log.marksScore >= 90 ? 4 : 3;
        } else if (log.status === 'missed') {
          missedDaysCount++;
          currentStreakCounter = 0;
          intensity = log.marksScore >= 50 ? 2 : 1;
        }
      } else if (key < firstActiveDate) {
        // Date before user first started using the app -> completely neutral empty
        status = 'empty';
        intensity = 0;
      } else {
        // Real unlogged past day after user started
        status = 'missed';
        missedDaysCount++;
        currentStreakCounter = 0;
        intensity = 1;
      }
    }

    currentDays.push({
      date: key,
      dayOfWeek: (cur.getDay() + 6) % 7,
      marksScore: log ? log.marksScore : 0,
      status,
      intensity,
      tasksCompleted: log ? log.tasksCompleted : 0,
      totalTasks: log ? log.totalTasks : 7,
      isToday,
    });

    if (currentDays.length === 7) {
      weeks.push({
        weekIndex: weekIdx++,
        days: currentDays,
      });
      currentDays = [];
    }

    cur.setDate(cur.getDate() + 1);
    if (cur.getFullYear() > year && currentDays.length === 0) break;
  }

  const loggedDays = consistentDaysCount + missedDaysCount;
  const perfectionRate = loggedDays > 0 ? Math.round((consistentDaysCount / loggedDays) * 100) : 0;

  return {
    year,
    totalDays: 365,
    consistentDays: consistentDaysCount,
    missedDays: missedDaysCount,
    perfectionRate,
    longestStreak: maxStreakCounter,
    totalXpEarned: totalXp,
    weeks,
  };
}
