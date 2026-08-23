import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  Trophy, 
  Flame, 
  Sparkles, 
  Award, 
  CalendarDays, 
  Info, 
  RotateCcw, 
  Clock, 
  Zap, 
  ShieldAlert, 
  Check, 
  X, 
  ChevronDown, 
  TrendingUp,
  Bookmark,
  Share2,
  Filter
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useFocus } from '../context/FocusContext';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';
import { 
  DayConsistencyLog, 
  getConsistencyHistory, 
  saveConsistencyHistory, 
  syncTodayConsistency, 
  getMonthCalendarData, 
  getYearlyHeatmapData, 
  toggleDayStatus, 
  updateDayNotes,
  getTodayKey,
  formatDateKey
} from '../utils/calendarData';

export const ConsistencyCalendar: React.FC = () => {
  const { 
    currentTheme, 
    dailyReport, 
    tasks, 
    distractionLogs, 
    focusTimerMinutes, 
    profile, 
    streak, 
    totalXp 
  } = useFocus();

  const theme = THEMES[currentTheme];
  const todayKey = getTodayKey();
  const todayDate = new Date();

  // Navigation State
  const [selectedYear, setSelectedYear] = useState<number>(todayDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(todayDate.getMonth()); // 0-11
  const [history, setHistory] = useState<Record<string, DayConsistencyLog>>(() => getConsistencyHistory());
  
  // Day Inspection Modal State
  const [inspectingDay, setInspectingDay] = useState<DayConsistencyLog | null>(null);
  const [notesInput, setNotesInput] = useState<string>('');
  const [activeViewMode, setActiveViewMode] = useState<'monthly' | 'yearly_heatmap'>('monthly');

  // Real-time Auto-sync today's state into consistency records
  useEffect(() => {
    const updatedTodayLog = syncTodayConsistency(
      dailyReport,
      tasks,
      distractionLogs,
      focusTimerMinutes
    );
    setHistory(prev => ({
      ...prev,
      [todayKey]: updatedTodayLog,
    }));
  }, [dailyReport.marksScore, tasks, distractionLogs, focusTimerMinutes]);

  // Compute Monthly Calendar Data
  const monthData = useMemo(() => {
    return getMonthCalendarData(selectedYear, selectedMonth, history);
  }, [selectedYear, selectedMonth, history]);

  // Compute Yearly Contribution Heatmap Data
  const heatmapData = useMemo(() => {
    return getYearlyHeatmapData(selectedYear, history);
  }, [selectedYear, history]);

  // Navigation Handlers
  const handlePrevMonth = () => {
    if (profile.soundEnabled) playSound('click');
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(prev => prev - 1);
    } else {
      setSelectedMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (profile.soundEnabled) playSound('click');
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(prev => prev + 1);
    } else {
      setSelectedMonth(prev => prev + 1);
    }
  };

  const handleJumpToToday = () => {
    if (profile.soundEnabled) playSound('click');
    setSelectedYear(todayDate.getFullYear());
    setSelectedMonth(todayDate.getMonth());
  };

  const handleOpenDayInspect = (dayLog: DayConsistencyLog) => {
    if (profile.soundEnabled) playSound('click');
    setInspectingDay(dayLog);
    setNotesInput(dayLog.notes || '');
  };

  const handleToggleDayConsistency = (dateKey: string) => {
    const newHistory = toggleDayStatus(dateKey);
    setHistory({ ...newHistory });
    if (inspectingDay && inspectingDay.date === dateKey) {
      const updated = newHistory[dateKey];
      setInspectingDay(updated);
      if (updated.status === 'completed') {
        if (profile.soundEnabled) playSound('success');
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
    }
  };

  const handleSaveNotes = () => {
    if (!inspectingDay) return;
    const newHistory = updateDayNotes(inspectingDay.date, notesInput.trim());
    setHistory({ ...newHistory });
    setInspectingDay(prev => prev ? { ...prev, notes: notesInput.trim() } : null);
    if (profile.soundEnabled) playSound('xp');
  };

  const availableYears = [2024, 2025, 2026, 2027];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. TOP HEADER & MULTI-YEAR NAVIGATION BAR */}
      <div className={`p-5 sm:p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
        
        {/* Title & Description */}
        <div className="text-left">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Consistency Calendar & Weekly Milestones
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold font-mono border border-emerald-500/30">
                  Auto-Synced 🟢
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Track daily ticks (✅) vs missed days (❌), weekly gold milestones (🏆), and multi-year habits.
              </p>
            </div>
          </div>
        </div>

        {/* View Switcher & Quick Navigation */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          
          {/* Monthly / Yearly Heatmap Mode Toggle */}
          <div className="p-1 rounded-xl bg-black/40 border border-white/10 flex items-center space-x-1">
            <button
              id="view-mode-monthly-btn"
              onClick={() => {
                if (profile.soundEnabled) playSound('click');
                setActiveViewMode('monthly');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeViewMode === 'monthly'
                  ? `${theme.buttonPrimary} shadow-sm`
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly Calendar Grid
            </button>
            <button
              id="view-mode-heatmap-btn"
              onClick={() => {
                if (profile.soundEnabled) playSound('click');
                setActiveViewMode('yearly_heatmap');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${
                activeViewMode === 'yearly_heatmap'
                  ? `${theme.buttonPrimary} shadow-sm`
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Yearly Contribution Map</span>
            </button>
          </div>

          {/* Jump to Today Button */}
          <button
            id="jump-today-btn"
            onClick={handleJumpToToday}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 hover:text-white flex items-center space-x-1 transition-colors"
            title="Jump to Current Month and Year"
          >
            <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
            <span>Today</span>
          </button>
        </div>

      </div>

      {/* 2. SUMMARY METRIC PILLS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        
        <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-left space-y-1">
          <div className="flex items-center justify-between text-xs text-emerald-300 font-semibold">
            <span>Consistent Days (✅)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-white font-mono">
            {monthData.monthlyStats.completedDays}
            <span className="text-xs text-emerald-400 font-normal ml-1">
              /{monthData.monthlyStats.loggedDays} ({monthData.monthlyStats.perfectionRate}%)
            </span>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-rose-950/25 border border-rose-500/30 text-left space-y-1">
          <div className="flex items-center justify-between text-xs text-rose-300 font-semibold">
            <span>Missed Days (❌)</span>
            <XCircle className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-white font-mono">
            {monthData.monthlyStats.missedDays}
            <span className="text-xs text-slate-400 font-normal ml-1">days slipped</span>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-amber-950/25 border border-amber-500/30 text-left space-y-1">
          <div className="flex items-center justify-between text-xs text-amber-300 font-semibold">
            <span>Perfect Weeks (🏆)</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-white font-mono">
            {monthData.monthlyStats.perfectWeeksCount}
            <span className="text-xs text-amber-300/80 font-normal ml-1">Gold Milestones</span>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-orange-950/25 border border-orange-500/30 text-left space-y-1">
          <div className="flex items-center justify-between text-xs text-orange-300 font-semibold">
            <span>Active Streak</span>
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-white font-mono">
            {streak}
            <span className="text-xs text-orange-300 font-normal ml-1">Days Continuous 🔥</span>
          </p>
        </div>

      </div>

      {/* 3. MONTHLY CALENDAR VIEW */}
      {activeViewMode === 'monthly' && (
        <div className={`p-4 sm:p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl space-y-5`}>
          
          {/* Month & Year Navigation Control Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-white/10">
            
            {/* Prev / Next Month Controls */}
            <div className="flex items-center space-x-2">
              <button
                id="prev-month-btn"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <h2 className="text-base sm:text-lg font-black text-white tracking-tight min-w-[180px] text-center">
                {monthData.monthName} {selectedYear}
              </h2>

              <button
                id="next-month-btn"
                onClick={handleNextMonth}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Month & Multi-Year Dropdown Selectors */}
            <div className="flex items-center space-x-2">
              
              {/* Month Dropdown */}
              <select
                id="select-month-dropdown"
                value={selectedMonth}
                onChange={(e) => {
                  if (profile.soundEnabled) playSound('click');
                  setSelectedMonth(parseInt(e.target.value, 10));
                }}
                aria-label="Select month"
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-white focus:outline-none focus:border-emerald-400"
              >
                {monthNames.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name}
                  </option>
                ))}
              </select>

              {/* Year Dropdown */}
              <select
                id="select-year-dropdown"
                value={selectedYear}
                onChange={(e) => {
                  if (profile.soundEnabled) playSound('click');
                  setSelectedYear(parseInt(e.target.value, 10));
                }}
                aria-label="Select year"
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-white font-mono focus:outline-none focus:border-emerald-400"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Year {yr}
                  </option>
                ))}
              </select>

            </div>

          </div>

          {/* CALENDAR GRID TABLE WITH WEEKLY MILESTONES */}
          <div className="overflow-x-auto">
            <div className="min-w-[720px] space-y-2">
              
              {/* Header Days of Week */}
              <div className="grid grid-cols-8 gap-2 text-center text-xs font-extrabold uppercase tracking-wider text-slate-400 pb-1">
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
                <div>Sun</div>
                <div className="text-amber-300 flex items-center justify-center space-x-1">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Milestone</span>
                </div>
              </div>

              {/* Weeks List */}
              {monthData.weeks.map((week, wIdx) => {
                return (
                  <div key={`week-${wIdx}-${week.weekNumber}`} className="grid grid-cols-8 gap-2 items-stretch">
                    
                    {/* 7 Days in Week */}
                    {week.days.map((day) => {
                      const isCompleted = day.status === 'completed';
                      const isMissed = day.status === 'missed';
                      const isToday = day.isToday;
                      const isFuture = day.isFuture;
                      const isEmpty = day.status === 'empty';

                      return (
                        <button
                          key={day.date}
                          id={`calendar-day-${day.date}`}
                          onClick={() => handleOpenDayInspect(day)}
                          className={`relative p-2.5 sm:p-3 rounded-2xl text-left border transition-all duration-150 flex flex-col justify-between min-h-[92px] group ${
                            isToday
                              ? 'ring-2 ring-emerald-400 bg-emerald-950/40 border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.3)]'
                              : !day.isCurrentMonth
                              ? 'opacity-25 bg-black/20 border-white/5'
                              : isFuture
                              ? 'bg-white/[0.02] border-white/5 opacity-40 cursor-default'
                              : isEmpty
                              ? 'bg-white/[0.02] border-white/5 opacity-60 hover:opacity-90'
                              : isCompleted
                              ? 'bg-emerald-950/25 border-emerald-500/40 hover:border-emerald-400 hover:scale-[1.02]'
                              : isMissed
                              ? 'bg-rose-950/20 border-rose-500/30 hover:border-rose-400 hover:scale-[1.02]'
                              : 'bg-white/5 border-white/10 hover:border-white/30'
                          }`}
                          title={`Click to view details for ${day.date}`}
                        >
                          {/* Top Row: Day Number & Today indicator */}
                          <div className="flex items-center justify-between w-full">
                            <span className={`text-xs font-mono font-bold ${
                              isToday ? 'text-emerald-300 font-extrabold' : day.isCurrentMonth ? 'text-slate-200' : 'text-slate-600'
                            }`}>
                              {day.dayNumber}
                            </span>

                            {isToday && (
                              <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded-full bg-emerald-400 text-black">
                                TODAY
                              </span>
                            )}
                          </div>

                          {/* Center: BIG TICK (✅) OR BIG CROSS (❌) OR IN PROGRESS / EMPTY */}
                          <div className="flex items-center justify-center my-1">
                            {isFuture ? (
                              <span className="text-slate-600 font-mono text-xs">--</span>
                            ) : isCompleted ? (
                              <div className="flex items-center space-x-1 text-emerald-400 font-bold animate-in zoom-in-75 duration-150">
                                <CheckCircle2 className="w-6 h-6 fill-emerald-500/20 stroke-[2.5]" />
                              </div>
                            ) : isMissed ? (
                              <div className="flex items-center space-x-1 text-rose-400 font-bold animate-in zoom-in-75 duration-150">
                                <XCircle className="w-6 h-6 fill-rose-500/20 stroke-[2.5]" />
                              </div>
                            ) : isToday ? (
                              <div className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 flex items-center space-x-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                <span>In Progress</span>
                              </div>
                            ) : (
                              <span className="text-slate-600 font-mono text-xs">--</span>
                            )}
                          </div>

                          {/* Bottom: Marks Score / Task Badge */}
                          <div className="flex items-center justify-between w-full text-[10px] font-mono">
                            {isToday ? (
                              <>
                                <span className="font-bold text-amber-300">
                                  {day.marksScore > 0 ? `${day.marksScore}m` : '0m'}
                                </span>
                                <span className="text-slate-400">
                                  {day.tasksCompleted}/{day.totalTasks}
                                </span>
                              </>
                            ) : isCompleted ? (
                              <>
                                <span className="font-bold text-emerald-300">
                                  {day.marksScore}m
                                </span>
                                <span className="text-slate-400">
                                  {day.tasksCompleted}/{day.totalTasks}
                                </span>
                              </>
                            ) : isMissed ? (
                              <>
                                <span className="font-bold text-rose-300">
                                  {day.marksScore > 0 ? `${day.marksScore}m` : '0m'}
                                </span>
                                <span className="text-slate-500">
                                  {day.tasksCompleted}/{day.totalTasks}
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="text-slate-600">--</span>
                                <span className="text-slate-600">--</span>
                              </>
                            )}
                          </div>
                        </button>
                      );
                    })}

                    {/* 8th Column: WEEKLY MILESTONE CHECKMARK BADGE */}
                    <div
                      className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center text-center space-y-1.5 transition-all ${
                        week.isPerfectWeek
                          ? 'bg-gradient-to-b from-amber-500/20 to-emerald-500/20 border-amber-400/60 shadow-[0_0_15px_rgba(251,191,36,0.2)]'
                          : 'bg-black/30 border-white/10 opacity-70'
                      }`}
                    >
                      {week.isPerfectWeek ? (
                        <>
                          <div className="w-8 h-8 rounded-xl bg-amber-500/30 border border-amber-400 flex items-center justify-center animate-bounce">
                            <Trophy className="w-4 h-4 text-amber-300" />
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
                              Week Completed ✅
                            </span>
                            <span className="text-[9px] font-mono font-extrabold text-emerald-400 block">
                              +250 XP Bonus
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            Wk {week.weekNumber}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-300">
                            {week.completedDaysCount}/{week.totalActiveDays} Days
                          </span>
                          <span className="text-[9px] text-slate-500">
                            {week.completedDaysCount === week.totalActiveDays && week.totalActiveDays > 0
                              ? 'Active Week'
                              : 'Needs All Days'}
                          </span>
                        </>
                      )}
                    </div>

                  </div>
                );
              })}

            </div>
          </div>

        </div>
      )}

      {/* 4. GITHUB-STYLE YEARLY CONTRIBUTION HEAT MAP */}
      {activeViewMode === 'yearly_heatmap' && (
        <div className={`p-5 sm:p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl space-y-5 animate-in fade-in duration-200`}>
          
          {/* Header & Year Selector */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-white/10 text-left">
            <div>
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h2 className="text-base font-bold text-white">
                  GitHub-Style {selectedYear} Consistency Heatmap (365 Days)
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Every square represents a day of habits. Green indicates completed goals (✅), red indicates slips (❌).
              </p>
            </div>

            {/* Year Selector Pills */}
            <div className="flex items-center space-x-1 bg-black/40 p-1 rounded-xl border border-white/10">
              {availableYears.map(yr => (
                <button
                  key={yr}
                  onClick={() => {
                    if (profile.soundEnabled) playSound('click');
                    setSelectedYear(yr);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                    selectedYear === yr
                      ? `${theme.buttonPrimary} shadow-sm`
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          {/* Yearly Summary Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-black/30 border border-white/5 text-left">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Days Consistent</span>
              <p className="text-lg font-black text-emerald-400 font-mono">
                {heatmapData.consistentDays} / {heatmapData.totalDays} Days
              </p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Yearly Perfection Rate</span>
              <p className="text-lg font-black text-cyan-400 font-mono">
                {heatmapData.perfectionRate}%
              </p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Longest Habit Run</span>
              <p className="text-lg font-black text-amber-400 font-mono">
                {heatmapData.longestStreak} Days Streak 🔥
              </p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Total XP Harvested</span>
              <p className="text-lg font-black text-purple-300 font-mono">
                +{heatmapData.totalXpEarned.toLocaleString()} XP
              </p>
            </div>
          </div>

          {/* 52-WEEK HORIZONTAL HEATMAP GRID */}
          <div className="overflow-x-auto pb-3 pt-2">
            <div className="min-w-[850px] space-y-1.5">
              
              {/* Month Labels Bar */}
              <div className="flex text-[10px] font-mono font-bold text-slate-400 pl-8 space-x-12">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Nov</span>
                <span>Dec</span>
              </div>

              {/* Heatmap Matrix: 7 rows (Mon-Sun), 53 columns */}
              <div className="flex space-x-1.5">
                
                {/* Day of week labels (Left) */}
                <div className="flex flex-col justify-between text-[9px] font-mono font-bold text-slate-500 pr-1 py-0.5">
                  <span>Mon</span>
                  <span>Wed</span>
                  <span>Fri</span>
                  <span>Sun</span>
                </div>

                {/* 52+ Weekly Columns */}
                <div className="flex space-x-1">
                  {heatmapData.weeks.map((wk) => (
                    <div key={`hm-col-${wk.weekIndex}`} className="flex flex-col space-y-1">
                      {wk.days.map((day) => {
                        let cellColor = 'bg-slate-900 border-slate-800'; // empty or future
                        if (day.status === 'future') {
                          cellColor = 'bg-white/5 border-white/5 opacity-40';
                        } else if (day.intensity === 4) {
                          cellColor = 'bg-emerald-400 border-emerald-300 shadow-[0_0_6px_#34d399]';
                        } else if (day.intensity === 3) {
                          cellColor = 'bg-emerald-600/80 border-emerald-500';
                        } else if (day.intensity === 2) {
                          cellColor = 'bg-amber-600/70 border-amber-500';
                        } else if (day.intensity === 1) {
                          cellColor = 'bg-rose-600/70 border-rose-500';
                        }

                        return (
                          <button
                            key={day.date}
                            onClick={() => {
                              const log = history[day.date];
                              if (log) {
                                handleOpenDayInspect(log);
                              } else {
                                handleOpenDayInspect({
                                  date: day.date,
                                  status: day.status,
                                  marksScore: 0,
                                  tasksCompleted: 0,
                                  totalTasks: 7,
                                  productiveMinutes: 0,
                                  distractionMinutes: 0,
                                  focusTimerMinutes: 0,
                                  xpEarned: 0,
                                });
                              }
                            }}
                            className={`w-3.5 h-3.5 rounded-sm border transition-transform hover:scale-125 focus:outline-none ${cellColor} ${
                              day.isToday ? 'ring-2 ring-white' : ''
                            }`}
                            title={`${day.date}: ${day.marksScore} Marks (${day.status === 'completed' ? '✅ Completed' : day.status === 'missed' ? '❌ Missed' : day.status === 'empty' ? 'Empty (Before start)' : day.status})`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

              </div>

            </div>
          </div>

          {/* Color Scale Legend */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400">
            <span>Click any square to inspect day performance & notes</span>
            <div className="flex items-center space-x-2 text-[10px] font-mono font-semibold">
              <span>Less</span>
              <span className="w-3 h-3 rounded-sm bg-rose-600/70 border border-rose-500" title="Missed Day (❌)" />
              <span className="w-3 h-3 rounded-sm bg-amber-600/70 border border-amber-500" title="Partial / Slipped" />
              <span className="w-3 h-3 rounded-sm bg-emerald-600/80 border border-emerald-500" title="Consistent Day (✅)" />
              <span className="w-3 h-3 rounded-sm bg-emerald-400 border border-emerald-300" title="Perfect 90+ Score (🌟)" />
              <span>More</span>
            </div>
          </div>

        </div>
      )}

      {/* 5. DAY DETAIL & VERIFICATION INSPECTION MODAL */}
      {inspectingDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className={`w-full max-w-md rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} p-6 space-y-5 shadow-2xl animate-in zoom-in-95 duration-150 text-left`}>
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <CalendarIcon className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    Day Performance Log
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    {inspectingDay.date} {inspectingDay.date === todayKey ? '(Today)' : ''}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectingDay(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Status Hero Card */}
            <div className={`p-4 rounded-2xl border flex items-center justify-between ${
              inspectingDay.status === 'completed'
                ? 'bg-emerald-950/40 border-emerald-500/50'
                : inspectingDay.status === 'in_progress' || inspectingDay.date === todayKey
                ? 'bg-amber-950/30 border-amber-500/40'
                : inspectingDay.status === 'empty'
                ? 'bg-slate-900/50 border-white/10'
                : inspectingDay.status === 'future'
                ? 'bg-slate-900/50 border-white/10'
                : 'bg-rose-950/30 border-rose-500/40'
            }`}>
              <div className="flex items-center space-x-3">
                <div className={`p-2.5 rounded-xl border ${
                  inspectingDay.status === 'completed'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400'
                    : inspectingDay.status === 'in_progress' || inspectingDay.date === todayKey
                    ? 'bg-amber-500/20 border-amber-400 text-amber-400'
                    : inspectingDay.status === 'empty' || inspectingDay.status === 'future'
                    ? 'bg-white/5 border-white/10 text-slate-400'
                    : 'bg-rose-500/20 border-rose-400 text-rose-400'
                }`}>
                  {inspectingDay.status === 'completed' ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : inspectingDay.status === 'in_progress' || inspectingDay.date === todayKey ? (
                    <Clock className="w-6 h-6 animate-pulse" />
                  ) : inspectingDay.status === 'empty' || inspectingDay.status === 'future' ? (
                    <CalendarDays className="w-6 h-6" />
                  ) : (
                    <XCircle className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <span className={`text-xs font-extrabold uppercase tracking-wider block ${
                    inspectingDay.status === 'completed' 
                      ? 'text-emerald-300' 
                      : inspectingDay.status === 'in_progress' || inspectingDay.date === todayKey
                      ? 'text-amber-300'
                      : inspectingDay.status === 'empty'
                      ? 'text-slate-400'
                      : inspectingDay.status === 'future'
                      ? 'text-slate-400'
                      : 'text-rose-300'
                  }`}>
                    {inspectingDay.status === 'completed' 
                      ? 'Day Completed (✅ Consistent)' 
                      : inspectingDay.status === 'in_progress' || inspectingDay.date === todayKey
                      ? 'Day In Progress (🔥 Active)'
                      : inspectingDay.status === 'empty'
                      ? 'Untracked Day (Before Start)'
                      : inspectingDay.status === 'future'
                      ? 'Upcoming Future Date'
                      : 'Day Missed (❌ Slip)'}
                  </span>
                  <span className="text-lg font-black text-white font-mono">
                    {inspectingDay.marksScore} / 100 Marks
                  </span>
                </div>
              </div>

              {/* Status Toggle Button */}
              {inspectingDay.status !== 'future' && (
                <button
                  onClick={() => handleToggleDayConsistency(inspectingDay.date)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    inspectingDay.status === 'completed'
                      ? 'bg-white/10 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                  }`}
                >
                  {inspectingDay.status === 'completed' ? 'Mark Missed (❌)' : 'Mark Completed (✅)'}
                </button>
              )}
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-3 gap-2.5 text-center font-mono">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-slate-400 block font-sans">Tasks Done</span>
                <span className="text-sm font-bold text-white">
                  {inspectingDay.tasksCompleted}/{inspectingDay.totalTasks || 7}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-slate-400 block font-sans">Productive</span>
                <span className="text-sm font-bold text-emerald-400">
                  {inspectingDay.productiveMinutes}m
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-slate-400 block font-sans">Reels Time</span>
                <span className="text-sm font-bold text-rose-400">
                  {inspectingDay.distractionMinutes}m
                </span>
              </div>
            </div>

            {/* Notes / Reflections */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Daily Reflection & Routine Notes
              </label>
              <textarea
                rows={3}
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="Log achievements, GATE PyQ questions solved, or reasons for any slip..."
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white resize-none focus:outline-none focus:border-emerald-400"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/10">
              <button
                onClick={() => setInspectingDay(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/5"
              >
                Close
              </button>
              <button
                onClick={handleSaveNotes}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 ${theme.buttonPrimary}`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Save Reflection Note</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
