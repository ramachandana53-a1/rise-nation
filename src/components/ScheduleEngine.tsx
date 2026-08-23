import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  GraduationCap, 
  Activity, 
  Sparkles, 
  Coffee, 
  Play, 
  Trash2, 
  Calendar,
  Zap,
  Volume2,
  Bus,
  Code,
  Target,
  Sun,
  Moon,
  ShieldAlert,
  BellOff,
  Check,
  Award,
  Pencil,
  X,
  Flame,
  ArrowDown,
  Compass,
  Sliders,
  RotateCcw,
  LayoutGrid,
  ListOrdered,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Task, TaskCategory, ThemeId, UserProfile } from '../types';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';
import { 
  parseTimeToMinutes, 
  formatMinutesToTime, 
  createTimeSlotString, 
  sortTasksChronologically, 
  getCurrentTimeInMinutes,
  parseTimeSlotStartAndEnd,
  formatDurationDisplay,
  minsToTimeInputValue,
  timeInputValueToMins,
  calculateDurationBetween,
  autoAlignTasks,
  validateTaskOverlap,
  TimeOverlapValidationResult
} from '../utils/timeUtils';

import { ReminderNotificationManager } from './ReminderNotificationManager';
import { ScheduleFlowchart } from './ScheduleFlowchart';
import { useFocus } from '../context/FocusContext';

interface ScheduleEngineProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onStartFocusOnTask: (task: Task) => void;
  currentTheme: ThemeId;
  profile: UserProfile;
}

export const ScheduleEngine: React.FC<ScheduleEngineProps> = ({
  tasks,
  onToggleTask,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onStartFocusOnTask,
  currentTheme,
  profile,
}) => {
  const { setTasks } = useFocus();
  const theme = THEMES[currentTheme];
  const [selectedFilter, setSelectedFilter] = useState<TaskCategory | 'all'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [dndActive, setDndActive] = useState(true);
  const [currentTimeMins, setCurrentTimeMins] = useState<number>(getCurrentTimeInMinutes());
  const [viewMode, setViewMode] = useState<'flowchart' | 'timeline' | 'cards'>('flowchart');
  const [autoAlignNotice, setAutoAlignNotice] = useState(false);

  // New task form state (Dual Start & End Time + Duration with up to 12h / 720m)
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('academic');
  const [newStartTime, setNewStartTime] = useState('17:00');
  const [newEndTime, setNewEndTime] = useState('17:45');
  const [newDuration, setNewDuration] = useState(45);
  const [newMarksWeight, setNewMarksWeight] = useState(15);
  const [newXp, setNewXp] = useState(60);
  const [newDesc, setNewDesc] = useState('');

  // Edit task form state (Dual Start & End Time + Duration with up to 12h / 720m)
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<TaskCategory>('academic');
  const [editStartTime, setEditStartTime] = useState('17:00');
  const [editEndTime, setEditEndTime] = useState('17:45');
  const [editDuration, setEditDuration] = useState(45);
  const [editMarksWeight, setEditMarksWeight] = useState(15);
  const [editXp, setEditXp] = useState(50);
  const [editDesc, setEditDesc] = useState('');

  const handleAutoAlignSchedule = () => {
    if (profile.soundEnabled) playSound('success');
    const aligned = autoAlignTasks(tasks, profile.wakeUpTime || '04:00', profile.sleepTime || '22:00');
    setTasks(aligned);
    setAutoAlignNotice(true);
    setTimeout(() => setAutoAlignNotice(false), 4000);
    try {
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.7 },
      });
    } catch {
      // ignore
    }
  };

  // Synchronize New Task Time Controls
  const handleNewStartTimeChange = (timeStr: string) => {
    if (!timeStr) return;
    setNewStartTime(timeStr);
    const startMins = timeInputValueToMins(timeStr);
    const endMins = (startMins + newDuration) % 1440;
    setNewEndTime(minsToTimeInputValue(endMins));
  };

  const handleNewEndTimeChange = (timeStr: string) => {
    if (!timeStr) return;
    setNewEndTime(timeStr);
    const startMins = timeInputValueToMins(newStartTime);
    const endMins = timeInputValueToMins(timeStr);
    const calculatedDur = calculateDurationBetween(startMins, endMins);
    setNewDuration(calculatedDur);
  };

  const handleNewDurationChange = (durMins: number) => {
    const safeDur = Math.min(720, Math.max(15, durMins));
    setNewDuration(safeDur);
    const startMins = timeInputValueToMins(newStartTime);
    const endMins = (startMins + safeDur) % 1440;
    setNewEndTime(minsToTimeInputValue(endMins));
  };

  // Synchronize Edit Task Time Controls
  const handleEditStartTimeChange = (timeStr: string) => {
    if (!timeStr) return;
    setEditStartTime(timeStr);
    const startMins = timeInputValueToMins(timeStr);
    const endMins = (startMins + editDuration) % 1440;
    setEditEndTime(minsToTimeInputValue(endMins));
  };

  const handleEditEndTimeChange = (timeStr: string) => {
    if (!timeStr) return;
    setEditEndTime(timeStr);
    const startMins = timeInputValueToMins(editStartTime);
    const endMins = timeInputValueToMins(timeStr);
    const calculatedDur = calculateDurationBetween(startMins, endMins);
    setEditDuration(calculatedDur);
  };

  const handleEditDurationChange = (durMins: number) => {
    const safeDur = Math.min(720, Math.max(15, durMins));
    setEditDuration(safeDur);
    const startMins = timeInputValueToMins(editStartTime);
    const endMins = (startMins + safeDur) % 1440;
    setEditEndTime(minsToTimeInputValue(endMins));
  };

  // Memoized strict overlap validation for new task form
  const newStartMins = timeInputValueToMins(newStartTime);
  const newOverlapValidation = React.useMemo<TimeOverlapValidationResult>(() => {
    return validateTaskOverlap(tasks, newStartMins, newDuration);
  }, [tasks, newStartMins, newDuration]);

  // Memoized strict overlap validation for edit task form
  const editStartMins = timeInputValueToMins(editStartTime);
  const editOverlapValidation = React.useMemo<TimeOverlapValidationResult | null>(() => {
    if (!editingTask) return null;
    return validateTaskOverlap(tasks, editStartMins, editDuration, editingTask.id);
  }, [tasks, editStartMins, editDuration, editingTask]);

  // Live timer tick for real-time progress marker and LIVE NOW detection (ticks every 10 seconds)
  useEffect(() => {
    const updateTime = () => setCurrentTimeMins(getCurrentTimeInMinutes());
    updateTime();
    const interval = setInterval(updateTime, 10000); // every 10s
    return () => clearInterval(interval);
  }, []);

  // Guarantee strictly chronological ordering from 00:00 to 23:59 using total converted minutes from midnight
  const sortedTasks = sortTasksChronologically(tasks);

  const filteredTasks = sortedTasks.filter(task => {
    if (selectedFilter === 'all') return true;
    return task.category === selectedFilter;
  });

  const completedCount = tasks.filter(t => t.completed).length;
  const progressPercent = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;
  const earnedMarks = tasks.filter(t => t.completed).reduce((acc, t) => acc + t.marksWeight, 0);
  const totalPotentialMarks = tasks.reduce((acc, t) => acc + t.marksWeight, 0);

  const handleTaskCheck = (taskId: string, currentCompleted?: boolean) => {
    const isCurrentlyDone = currentCompleted !== undefined 
      ? currentCompleted 
      : (tasks.find(t => t.id === taskId)?.completed ?? false);

    if (!isCurrentlyDone) {
      if (profile.soundEnabled) playSound('success');
      try {
        confetti({
          particleCount: 35,
          spread: 55,
          origin: { y: 0.65 },
        });
      } catch {
        // ignore
      }
    } else {
      if (profile.soundEnabled) playSound('click');
    }
    onToggleTask(taskId);
  };

  const handleTestAlarmRing = () => {
    playSound(profile.alarmPreference || 'military-bugle');
  };

  const handleOpenAddAtSlot = (prefilledStartMins?: number, prefilledDurationMins?: number) => {
    if (profile.soundEnabled) playSound('click');
    const startM = prefilledStartMins !== undefined ? prefilledStartMins : getCurrentTimeInMinutes();
    const startStr = minsToTimeInputValue(startM);
    const dur = prefilledDurationMins !== undefined ? Math.min(720, Math.max(15, prefilledDurationMins)) : 45;
    const endStr = minsToTimeInputValue((startM + dur) % 1440);
    setNewStartTime(startStr);
    setNewDuration(dur);
    setNewEndTime(endStr);
    setIsAddModalOpen(true);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    // Strict validation against preceding task end time
    if (newOverlapValidation.hasPrecedingOverlap) {
      if (profile.soundEnabled) playSound('warning');
      return;
    }

    if (profile.soundEnabled) playSound('xp');

    const startMins = timeInputValueToMins(newStartTime);
    const duration = Math.min(720, Math.max(15, Number(newDuration) || 15));
    const computedTimeSlot = createTimeSlotString(startMins, duration);

    let cleanTitle = newTitle.trim();
    if (/youtube\s+vedioes/i.test(cleanTitle)) {
      cleanTitle = cleanTitle.replace(/youtube\s+vedioes/gi, 'YouTube Videos');
    } else if (/vedioes/i.test(cleanTitle)) {
      cleanTitle = cleanTitle.replace(/vedioes/gi, 'Videos');
    } else if (/vedio/i.test(cleanTitle)) {
      cleanTitle = cleanTitle.replace(/vedio/gi, 'Video');
    }

    const newTask: Task = {
      id: `custom-task-${Date.now()}`,
      title: cleanTitle,
      category: newCategory,
      timeSlot: computedTimeSlot,
      durationMinutes: duration,
      completed: false,
      xp: Number(newXp) || 50,
      marksWeight: Number(newMarksWeight) || 15,
      description: newDesc.trim() || undefined,
      isCustom: true,
    };

    onAddTask(newTask);
    setIsAddModalOpen(false);
    
    // Reset fields
    setNewTitle('');
    setNewDesc('');
    setNewDuration(45);
  };

  const openEditModal = (task: Task) => {
    if (profile.soundEnabled) playSound('click');
    setEditingTask(task);
    
    let cleanTitle = task.title;
    if (/youtube\s+vedioes/i.test(cleanTitle)) {
      cleanTitle = cleanTitle.replace(/youtube\s+vedioes/gi, 'YouTube Videos');
    } else if (/vedioes/i.test(cleanTitle)) {
      cleanTitle = cleanTitle.replace(/vedioes/gi, 'Videos');
    } else if (/vedio/i.test(cleanTitle)) {
      cleanTitle = cleanTitle.replace(/vedio/gi, 'Video');
    }
    setEditTitle(cleanTitle);
    setEditCategory(task.category);

    const parsed = parseTimeSlotStartAndEnd(task.timeSlot, task.durationMinutes);
    const startStr = minsToTimeInputValue(parsed.startMins);
    const endStr = minsToTimeInputValue(parsed.endMins);
    const dur = Math.min(720, Math.max(15, parsed.durationMinutes || task.durationMinutes || 30));

    setEditStartTime(startStr);
    setEditEndTime(endStr);
    setEditDuration(dur);
    setEditMarksWeight(task.marksWeight);
    setEditXp(task.xp);
    setEditDesc(task.description || '');
  };

  const handleSaveEditTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;

    // Strict validation against preceding task end time
    if (editOverlapValidation && editOverlapValidation.hasPrecedingOverlap) {
      if (profile.soundEnabled) playSound('warning');
      return;
    }

    if (profile.soundEnabled) playSound('success');

    const startMins = timeInputValueToMins(editStartTime);
    const duration = Math.min(720, Math.max(15, Number(editDuration) || 15));
    const computedTimeSlot = createTimeSlotString(startMins, duration);

    let cleanTitle = editTitle.trim();
    if (/youtube\s+vedioes/i.test(cleanTitle)) {
      cleanTitle = cleanTitle.replace(/youtube\s+vedioes/gi, 'YouTube Videos');
    } else if (/vedioes/i.test(cleanTitle)) {
      cleanTitle = cleanTitle.replace(/vedioes/gi, 'Videos');
    } else if (/vedio/i.test(cleanTitle)) {
      cleanTitle = cleanTitle.replace(/vedio/gi, 'Video');
    }

    const updatedTask: Task = {
      ...editingTask,
      title: cleanTitle,
      category: editCategory,
      timeSlot: computedTimeSlot,
      durationMinutes: duration,
      marksWeight: Number(editMarksWeight) || 15,
      xp: Number(editXp) || 50,
      description: editDesc.trim() || undefined,
    };

    onEditTask(updatedTask);
    setEditingTask(null);
  };


  const getCategoryIcon = (category: TaskCategory) => {
    switch (category) {
      case 'academic': return <GraduationCap className="w-3.5 h-3.5 text-blue-400" />;
      case 'health': return <Activity className="w-3.5 h-3.5 text-emerald-400" />;
      case 'hobby': return <Sparkles className="w-3.5 h-3.5 text-purple-400" />;
      case 'routine': return <Coffee className="w-3.5 h-3.5 text-amber-400" />;
      case 'transit': return <Bus className="w-3.5 h-3.5 text-cyan-400" />;
      case 'coding': return <Code className="w-3.5 h-3.5 text-indigo-400" />;
      case 'gate_prep': return <Target className="w-3.5 h-3.5 text-rose-400" />;
    }
  };

  const getCategoryBadgeClass = (category: TaskCategory) => {
    switch (category) {
      case 'academic': return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
      case 'health': return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'hobby': return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
      case 'routine': return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'transit': return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
      case 'coding': return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';
      case 'gate_prep': return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    }
  };

  // Calculate live monitoring metrics for any task
  const getTaskLiveMetrics = (task: Task) => {
    const startMins = parseTimeToMinutes(task.timeSlot);
    const duration = task.durationMinutes || 30;
    const endMins = startMins + duration;

    const isActive = currentTimeMins >= startMins && currentTimeMins < endMins;
    const isPast = currentTimeMins >= endMins;
    const isUpcoming = currentTimeMins < startMins;

    let elapsedMinutes = 0;
    let elapsedPercent = 0;
    let remainingMinutes = 0;

    if (isActive) {
      elapsedMinutes = Math.max(0, currentTimeMins - startMins);
      elapsedPercent = Math.min(100, Math.max(0, Math.round((elapsedMinutes / duration) * 100)));
      remainingMinutes = Math.max(0, endMins - currentTimeMins);
    } else if (isPast) {
      elapsedPercent = 100;
      elapsedMinutes = duration;
    }

    return {
      isActive,
      isPast,
      isUpcoming,
      elapsedMinutes,
      elapsedPercent,
      remainingMinutes,
      startMins,
      endMins,
    };
  };

  // Determine timing state relative to current time
  const getTaskTimeStatus = (task: Task) => {
    const metrics = getTaskLiveMetrics(task);

    if (metrics.isActive) {
      return { status: 'active', label: 'In Progress Now' };
    }
    if (metrics.isPast) {
      return { status: 'past', label: 'Past Slot' };
    }
    return { status: 'upcoming', label: 'Upcoming' };
  };


  const formattedCurrentTime = formatMinutesToTime(currentTimeMins);

  return (
    <div className="space-y-6">
      
      {/* 1. Automated Reminder Notification System Bar */}
      <ReminderNotificationManager />

      {/* 2. College DND Silence Mode Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/60 via-slate-900 to-indigo-950/60 border border-blue-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center space-x-3 text-left">
          <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <BellOff className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Campus Silence / DND Mode</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                {dndActive ? '08:30 AM – 03:30 PM (Active)' : 'Standby'}
              </span>
            </div>
            <p className="text-xs text-blue-200/70 mt-0.5">
              Notifications automatically suppressed during focus lectures and core study hours ({profile.monikerGoal || 'Core Track'}).
            </p>
          </div>
        </div>

        <button
          id="toggle-dnd-btn"
          onClick={() => {
            playSound('click');
            setDndActive(!dndActive);
          }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
            dndActive
              ? 'bg-blue-600 hover:bg-blue-500 text-white'
              : 'bg-white/10 text-slate-300 hover:bg-white/20'
          }`}
        >
          {dndActive ? 'DND Armed 🔕' : 'Enable DND'}
        </button>
      </div>

      {/* 3. Schedule Control Header & Dynamic Insertion Trigger */}
      <div className={`p-5 sm:p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div className="text-left">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Daily Routine Schedule & 24-Hour Timeline
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Strictly aligned chronological sequence from {profile.wakeUpTime || '04:00 AM'} to {profile.sleepTime || '10:00 PM'}.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          {/* Live Clock Indicator */}
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono font-bold text-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Now: {formattedCurrentTime}</span>
          </div>

          {/* Auto-Align Day Schedule Button */}
          <button
            id="auto-align-schedule-btn"
            type="button"
            onClick={handleAutoAlignSchedule}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/15 text-emerald-300 hover:text-emerald-200 border border-emerald-500/30 flex items-center space-x-1.5 transition-all active:scale-95 shadow-sm"
            title="Auto-align all routine blocks sequentially to eliminate conflicting gaps and overlaps"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Auto-Align Schedule</span>
          </button>

          <button
            id="add-task-btn"
            onClick={() => handleOpenAddAtSlot()}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 ${theme.buttonPrimary}`}
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Task</span>
          </button>
        </div>
      </div>

      {/* Auto-Align Feedback Notification Banner */}
      {autoAlignNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Schedule auto-aligned perfectly! Tasks sequenced sequentially with optimal transition buffers.</span>
          </div>
          <button onClick={() => setAutoAlignNotice(false)} className="text-emerald-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* VIEW MODE SWITCHER & CATEGORY FILTER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/30 p-2.5 rounded-xl border border-white/5">
        {/* View Mode Tabs */}
        <div className="flex items-center space-x-1.5 bg-black/40 p-1 rounded-lg border border-white/10 self-start sm:self-auto">
          <button
            id="view-mode-flowchart-btn"
            onClick={() => {
              if (profile.soundEnabled) playSound('click');
              setViewMode('flowchart');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1.5 transition-all ${
              viewMode === 'flowchart'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>24H Flowchart</span>
          </button>

          <button
            id="view-mode-timeline-btn"
            onClick={() => {
              if (profile.soundEnabled) playSound('click');
              setViewMode('timeline');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1.5 transition-all ${
              viewMode === 'timeline'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </button>

          <button
            id="view-mode-cards-btn"
            onClick={() => {
              if (profile.soundEnabled) playSound('click');
              setViewMode('cards');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1.5 transition-all ${
              viewMode === 'cards'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Task Cards</span>
          </button>
        </div>

        {/* Mini progress tracker */}
        <div className="flex items-center space-x-2 sm:self-center px-2 flex-shrink-0">
          <span className="text-[11px] text-slate-400 font-mono">
            {completedCount}/{tasks.length} Done ({earnedMarks}/{totalPotentialMarks} pts)
          </span>
          <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* RENDER VIEW 1: 24-HOUR CONTINUOUS FLOWCHART */}
      {viewMode === 'flowchart' && (
        <ScheduleFlowchart
          tasks={tasks}
          profile={profile}
          currentTheme={currentTheme}
          onToggleTask={handleTaskCheck}
          onStartFocusOnTask={onStartFocusOnTask}
          onOpenEditTask={openEditModal}
          onOpenAddTaskAt={(startM, dur) => {
            handleOpenAddAtSlot(startM, dur);
          }}
        />
      )}

      {/* RENDER VIEW 2: SEQUENCED TIMELINE OR CARDS */}
      {viewMode !== 'flowchart' && (
        <>
          {/* 4. Category Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0 bg-black/20 p-2.5 rounded-xl border border-white/5">
            <button
              id="filter-all-btn"
              onClick={() => setSelectedFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedFilter === 'all'
                  ? 'bg-white/20 text-white font-bold'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              All Timeline ({tasks.length})
            </button>

            <button
              onClick={() => setSelectedFilter('routine')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-colors ${
                selectedFilter === 'routine'
                  ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40 font-bold'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Morning & Routine</span>
            </button>

            <button
              id="filter-health-btn"
              onClick={() => setSelectedFilter('health')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-colors ${
                selectedFilter === 'health'
                  ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 font-bold'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Yoga & Health</span>
            </button>

            <button
              onClick={() => setSelectedFilter('transit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-colors ${
                selectedFilter === 'transit'
                  ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 font-bold'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              <Bus className="w-3.5 h-3.5" />
              <span>Transit</span>
            </button>

            <button
              id="filter-academic-btn"
              onClick={() => setSelectedFilter('academic')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-colors ${
                selectedFilter === 'academic'
                  ? 'bg-blue-500/25 text-blue-300 border border-blue-500/40 font-bold'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Academic Study</span>
            </button>

            <button
              onClick={() => setSelectedFilter('coding')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-colors ${
                selectedFilter === 'coding'
                  ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40 font-bold'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Coding Practice</span>
            </button>

            <button
              onClick={() => setSelectedFilter('gate_prep')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-colors ${
                selectedFilter === 'gate_prep'
                  ? 'bg-rose-500/25 text-rose-300 border border-rose-500/40 font-bold'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>GATE Prep</span>
            </button>
          </div>
        </>
      )}

      {/* 5. SEQUENCED TIMELINE VIEW */}
      {viewMode !== 'flowchart' && (
        <div className="relative pl-6 sm:pl-10 space-y-4 before:absolute before:left-3 sm:before:left-5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-emerald-400 before:via-cyan-400 before:to-purple-500">
          
          {/* FREE SLOT BEFORE FIRST TASK (if schedule starts after Wake-Up Time) */}
          {filteredTasks.length > 0 && (() => {
            const firstTask = filteredTasks[0];
            const firstStartMins = parseTimeToMinutes(firstTask.timeSlot);
            const wakeMins = parseTimeToMinutes(profile.wakeUpTime || '04:00');
            if (firstStartMins > wakeMins && (firstStartMins - wakeMins) >= 5) {
              const gapDur = firstStartMins - wakeMins;
              return (
                <div
                  id={`free-slot-initial-${wakeMins}`}
                  onClick={() => handleOpenAddAtSlot(wakeMins, gapDur)}
                  className="relative p-4 rounded-2xl border-2 border-dashed border-emerald-500/30 hover:border-emerald-400/70 bg-gradient-to-r from-emerald-950/15 via-slate-900/40 to-cyan-950/15 hover:bg-emerald-950/30 transition-all duration-200 cursor-pointer group shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  title="Click to assign a routine to this morning free slot"
                >
                  <div className="absolute -left-6 sm:-left-10 top-5 w-5 h-5 rounded-full border-2 border-dashed border-emerald-400/80 bg-slate-950 text-emerald-400 flex items-center justify-center -translate-x-1/2 group-hover:scale-110 transition-transform">
                    <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                  </div>
                  <div className="flex items-start space-x-3 text-left">
                    <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 shrink-0 mt-0.5 group-hover:bg-emerald-500/20 transition-colors">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-emerald-300">
                          {formatMinutesToTime(wakeMins)} – {formatMinutesToTime(firstStartMins)}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-mono font-bold border border-emerald-500/30">
                          {formatDurationDisplay(gapDur)} ({gapDur}m)
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/10 font-semibold">
                          ✨ Morning Free Slot
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                        Unassigned Morning Window
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Open slot after wake up. Click to assign an early workout, meditation, or revision task.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenAddAtSlot(wakeMins, gapDur);
                    }}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 transition-all flex items-center space-x-1.5 shadow-sm group-hover:scale-105 shrink-0 self-end sm:self-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Assign Task</span>
                  </button>
                </div>
              );
            }
            return null;
          })()}

          {filteredTasks.map((task, index) => {
            const liveMetrics = getTaskLiveMetrics(task);
            const startMins = parseTimeToMinutes(task.timeSlot);
            const isCurrentActive = liveMetrics.isActive;

            // Check if there is a freed/unassigned gap between the previous task and this task
            let gapElement = null;
            if (index > 0) {
              const prevTask = filteredTasks[index - 1];
              const prevStartMins = parseTimeToMinutes(prevTask.timeSlot);
              const prevEndMins = prevStartMins + (prevTask.durationMinutes || 30);
              if (startMins > prevEndMins && (startMins - prevEndMins) >= 5) {
                const gapDuration = startMins - prevEndMins;
                gapElement = (
                  <div
                    key={`free-gap-${prevEndMins}-${startMins}`}
                    id={`free-slot-${prevEndMins}`}
                    onClick={() => handleOpenAddAtSlot(prevEndMins, gapDuration)}
                    className="relative p-4 rounded-2xl border-2 border-dashed border-emerald-500/30 hover:border-emerald-400/70 bg-gradient-to-r from-emerald-950/15 via-slate-900/40 to-cyan-950/15 hover:bg-emerald-950/30 transition-all duration-200 cursor-pointer group shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    title="Click to assign a routine activity to this freed schedule slot"
                  >
                    {/* Timeline node icon for free slot */}
                    <div className="absolute -left-6 sm:-left-10 top-5 w-5 h-5 rounded-full border-2 border-dashed border-emerald-400/80 bg-slate-950 text-emerald-400 flex items-center justify-center -translate-x-1/2 group-hover:scale-110 transition-transform">
                      <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                    </div>

                    <div className="flex items-start space-x-3 text-left">
                      <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 shrink-0 mt-0.5 group-hover:bg-emerald-500/20 transition-colors">
                        <Sparkles className="w-4 h-4" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap">
                          <span className="text-xs font-mono font-bold text-emerald-300">
                            {formatMinutesToTime(prevEndMins)} – {formatMinutesToTime(startMins)}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-mono font-bold border border-emerald-500/30">
                            {formatDurationDisplay(gapDuration)} ({gapDuration}m)
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/10 font-semibold">
                            ✨ Free Slot • Unassigned Time
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                          Freed Schedule Window
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Unassigned time slot. Click anywhere to schedule study, coding, workout, or recovery.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenAddAtSlot(prevEndMins, gapDuration);
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 transition-all flex items-center space-x-1.5 shadow-sm group-hover:scale-105 shrink-0 self-end sm:self-center"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Assign Task</span>
                    </button>
                  </div>
                );
              }
            }

            return (
              <React.Fragment key={task.id}>
                
                {/* Render Free Slot Gap if detected before this task */}
                {gapElement}

                {/* REAL-TIME PROGRESS MARKER: Rendered at the current chronological point */}
                {index > 0 && 
                  parseTimeToMinutes(filteredTasks[index - 1].timeSlot) < currentTimeMins && 
                  currentTimeMins < startMins && (
                    <div className="relative -ml-6 sm:-ml-10 py-1 flex items-center space-x-2 animate-pulse">
                      <div className="w-6 sm:w-10 flex items-center justify-center">
                        <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-black shadow-[0_0_12px_#34d399]" />
                      </div>
                      <div className="flex-1 border-t-2 border-dashed border-emerald-400 flex items-center justify-between pr-2">
                        <span className="text-[11px] font-mono font-black px-2 py-0.5 rounded-full bg-emerald-400 text-black shadow-md">
                          🕒 CURRENT TIME: {formattedCurrentTime}
                        </span>
                        <button
                          onClick={() => handleOpenAddAtSlot(currentTimeMins)}
                          className="text-[10px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded-lg hover:bg-emerald-900"
                        >
                          + Insert Task Here
                        </button>
                      </div>
                    </div>
                )}

              {/* TIMELINE TIME BLOCK */}
              <div
                className={`relative p-4 sm:p-5 rounded-2xl transition-all duration-300 border ${
                  isCurrentActive
                    ? 'ring-2 ring-emerald-400 border-emerald-400 bg-emerald-950/40 shadow-[0_0_25px_rgba(52,211,153,0.35)]'
                    : task.completed
                    ? 'bg-emerald-950/15 border-emerald-500/30 opacity-90'
                    : `${theme.cardBgClass} ${theme.cardBorderClass}`
                } flex flex-col justify-between gap-3 group`}
              >
                
                {/* Timeline node icon on the vertical line */}
                <div 
                  className={`absolute -left-6 sm:-left-10 top-5 w-5 h-5 rounded-full border-2 flex items-center justify-center -translate-x-1/2 transition-colors ${
                    task.completed
                      ? 'bg-emerald-500 border-emerald-300 text-black'
                      : isCurrentActive
                      ? 'bg-emerald-400 border-white shadow-[0_0_12px_#34d399] animate-pulse'
                      : 'bg-slate-900 border-slate-600 text-slate-400'
                  }`}
                >
                  {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
                  {/* Left Side: Checkbox & Task Information */}
                  <div className="flex items-start space-x-3.5 flex-1">
                    
                    {/* Task Completion Toggle */}
                    <button
                      id={`task-check-${task.id}`}
                      onClick={() => handleTaskCheck(task.id, task.completed)}
                      className="mt-0.5 text-slate-400 hover:text-emerald-400 transition-transform active:scale-90 flex-shrink-0"
                      title={task.completed ? "Mark Incomplete" : "Check off task (+ Marks)"}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-400 fill-emerald-500/20" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-500 hover:text-slate-300" />
                      )}
                    </button>

                    <div className="space-y-1.5 flex-1 text-left">
                      
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Interactive Task Title: click to open Edit Modal directly */}
                        <button
                          type="button"
                          id={`task-title-btn-${task.id}`}
                          onClick={() => openEditModal(task)}
                          className={`text-left text-sm sm:text-base font-bold tracking-tight hover:text-emerald-300 transition-colors cursor-pointer group/title flex items-center space-x-1.5 ${
                            task.completed ? 'line-through text-slate-400' : 'text-white'
                          }`}
                          title="Click to edit task title, duration, marks, or time slot"
                        >
                          <span>{task.title}</span>
                          <Pencil className="w-3 h-3 text-slate-400 opacity-0 group-hover/title:opacity-100 transition-opacity flex-shrink-0" />
                        </button>

                        {/* Category badge */}
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border flex items-center space-x-1 ${getCategoryBadgeClass(task.category)}`}>
                          {getCategoryIcon(task.category)}
                          <span className="capitalize">{task.category.replace('_', ' ')}</span>
                        </span>

                        {/* Glowing LIVE NOW Status Badge */}
                        {isCurrentActive && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-gradient-to-r from-emerald-400 to-teal-300 text-black shadow-[0_0_12px_#34d399] flex items-center space-x-1.5 animate-pulse">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-black"></span>
                            </span>
                            <span>LIVE NOW</span>
                          </span>
                        )}

                        {task.isDND && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                            🔕 Silence Mode
                          </span>
                        )}

                        {task.isCustom && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-500/20 text-emerald-300 font-mono font-bold border border-emerald-500/30">
                            Custom
                          </span>
                        )}
                      </div>

                      {task.description && (
                        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                          {task.description}
                        </p>
                      )}

                      {/* Time slot & marks badges */}
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-400 font-mono">
                        <span className="flex items-center space-x-1 text-slate-200 font-bold bg-white/5 px-2 py-0.5 rounded-lg border border-white/10">
                          <Clock className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{task.timeSlot}</span>
                        </span>
                        
                        <span className="text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                          +{task.marksWeight} Marks
                        </span>
                        
                        <span className="text-purple-300 font-semibold px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/30">
                          +{task.xp} XP
                        </span>

                        {/* Alarm test button for Wake-Up task */}
                        {task.id === 'routine-wake-alarm' && (
                          <button
                            onClick={handleTestAlarmRing}
                            className="px-2 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[10px] font-bold flex items-center space-x-1"
                            title="Test Alarm Audio Tone"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>Test Alarm Ring</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Primary Actions */}
                  <div className="flex items-center space-x-2 self-end sm:self-center">
                    
                    {/* DIRECT COMPLETE & CLAIM BUTTON */}
                    <button
                      id={`task-complete-btn-${task.id}`}
                      onClick={() => handleTaskCheck(task.id, task.completed)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
                        task.completed
                          ? 'bg-white/10 text-slate-300 hover:bg-white/20'
                          : `${theme.buttonPrimary} shadow-sm hover:scale-105 active:scale-95`
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{task.completed ? 'Completed' : `Complete (+${task.marksWeight}m)`}</span>
                    </button>

                    {!task.completed && (
                      <button
                        id={`task-timer-${task.id}`}
                        onClick={() => {
                          if (profile.soundEnabled) playSound('click');
                          onStartFocusOnTask(task);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                        title="Start dedicated Pomodoro focus timer on this task"
                      >
                        <Play className="w-3 h-3 text-cyan-400 fill-cyan-400" />
                        <span className="hidden xs:inline">Focus</span>
                      </button>
                    )}

                    {/* Edit Task Button */}
                    <button
                      id={`task-edit-${task.id}`}
                      onClick={() => openEditModal(task)}
                      className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 border border-white/10 transition-colors"
                      title="Edit task title, duration, marks or time slot"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {/* Red Trash / Delete Button - Opens instant confirmation prompt */}
                    <button
                      id={`task-delete-${task.id}`}
                      onClick={() => {
                        if (profile.soundEnabled) playSound('click');
                        setTaskToDelete(task);
                      }}
                      className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 bg-rose-500/10 border border-rose-500/30 transition-all active:scale-95"
                      title="Delete this task"
                    >
                      <Trash2 className="w-4 h-4 text-rose-400" />
                    </button>
                  </div>
                </div>

                {/* LIVE NOW Active Elapsed Meter */}
                {isCurrentActive && (
                  <div className="w-full pt-2 border-t border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-emerald-950/30 px-3 py-2 rounded-xl">
                    <div className="flex items-center space-x-2 text-xs text-emerald-300 font-mono">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span className="font-bold">Live Slot Progress:</span>
                      <span>{liveMetrics.elapsedMinutes}m / {task.durationMinutes}m ({liveMetrics.elapsedPercent}%)</span>
                      <span className="text-emerald-400/80 font-semibold">• {liveMetrics.remainingMinutes}m remaining</span>
                    </div>
                    <div className="w-full sm:w-44 h-2 bg-black/60 rounded-full overflow-hidden border border-emerald-500/40">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 transition-all duration-500"
                        style={{ width: `${liveMetrics.elapsedPercent}%` }}
                      />
                    </div>
                  </div>
                )}

              </div>

              {/* SLOT INSERTION CONNECTOR: Insert button between time slots */}
              <div className="flex items-center justify-center py-1 opacity-0 hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleOpenAddAtSlot(startMins + (task.durationMinutes || 30))}
                  className="px-2.5 py-1 rounded-full bg-slate-900 border border-emerald-500/40 text-[10px] font-bold text-emerald-400 hover:bg-emerald-500/20 flex items-center space-x-1 shadow-sm"
                >
                  <Plus className="w-3 h-3" />
                  <span>Insert Task after {task.title.slice(0, 20)}...</span>
                </button>
              </div>

            </React.Fragment>
          );
        })}

        {/* FREE SLOT AFTER LAST TASK (until Sleep Time) */}
        {filteredTasks.length > 0 && (() => {
          const lastTask = filteredTasks[filteredTasks.length - 1];
          const lastStartMins = parseTimeToMinutes(lastTask.timeSlot);
          const lastEndMins = lastStartMins + (lastTask.durationMinutes || 30);
          const sleepMins = parseTimeToMinutes(profile.sleepTime || '22:00');
          if (lastEndMins < sleepMins && (sleepMins - lastEndMins) >= 5) {
            const gapDur = sleepMins - lastEndMins;
            return (
              <div
                id={`free-slot-evening-${lastEndMins}`}
                onClick={() => handleOpenAddAtSlot(lastEndMins, gapDur)}
                className="relative p-4 rounded-2xl border-2 border-dashed border-emerald-500/30 hover:border-emerald-400/70 bg-gradient-to-r from-emerald-950/15 via-slate-900/40 to-indigo-950/15 hover:bg-emerald-950/30 transition-all duration-200 cursor-pointer group shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                title="Click to assign an evening routine to this free slot"
              >
                <div className="absolute -left-6 sm:-left-10 top-5 w-5 h-5 rounded-full border-2 border-dashed border-emerald-400/80 bg-slate-950 text-emerald-400 flex items-center justify-center -translate-x-1/2 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                </div>
                <div className="flex items-start space-x-3 text-left">
                  <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 shrink-0 mt-0.5 group-hover:bg-emerald-500/20 transition-colors">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-emerald-300">
                        {formatMinutesToTime(lastEndMins)} – {formatMinutesToTime(sleepMins)}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-mono font-bold border border-emerald-500/30">
                        {formatDurationDisplay(gapDur)} ({gapDur}m)
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/10 font-semibold">
                        ✨ Evening Free Slot
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                      Unassigned Evening Window
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Open slot before sleep. Click to assign wind-down reading, journal, or summary.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenAddAtSlot(lastEndMins, gapDur);
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 transition-all flex items-center space-x-1.5 shadow-sm group-hover:scale-105 shrink-0 self-end sm:self-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Assign Task</span>
                </button>
              </div>
            );
          }
          return null;
        })()}

        {filteredTasks.length === 0 && (
          <div 
            onClick={() => handleOpenAddAtSlot(parseTimeToMinutes(profile.wakeUpTime || '04:00'), 60)}
            className="text-center py-10 rounded-2xl bg-black/20 border-2 border-dashed border-emerald-500/30 hover:border-emerald-400 p-6 space-y-3 cursor-pointer group transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                No active tasks in this view — Entire Schedule is Free!
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Click here or tap "+ Assign Custom Task" above to schedule a routine block into your day.
              </p>
            </div>
            <button
              type="button"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md inline-flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule New Task</span>
            </button>
          </div>
        )}

        </div>
      )}

      {/* 6. ADD CUSTOM TASK AT TIME SLOT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className={`w-full max-w-lg rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-2xl animate-in fade-in duration-150 flex flex-col max-h-[85vh] my-auto overflow-hidden`}>
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-5 sm:p-6 pb-4 shrink-0">
              <div className="flex items-center space-x-2">
                <Plus className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Add Custom Task at Time Slot</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                title="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body - Scrollable */}
            <form onSubmit={handleCreateTask} className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-left custom-scrollbar">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Solve 2 LeetCode Graph Problems / 30-min Circuit"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Time Slot Picker (Dual Start & End Time + Dynamic Duration up to 12h/720m) */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-emerald-400 flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Scheduled Time Span & Duration</span>
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Auto-sorted • Max 12h (720m)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Start Time Picker */}
                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">Start Time</label>
                        <span className="text-xs font-bold text-emerald-400 font-mono">
                          {formatMinutesToTime(timeInputValueToMins(newStartTime))}
                        </span>
                      </div>
                      <input
                        type="time"
                        required
                        value={newStartTime}
                        onChange={(e) => handleNewStartTimeChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-sm text-white font-mono focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    {/* End Time Picker */}
                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">End Time</label>
                        <span className="text-xs font-bold text-cyan-400 font-mono">
                          {formatMinutesToTime(timeInputValueToMins(newEndTime))}
                        </span>
                      </div>
                      <input
                        type="time"
                        required
                        value={newEndTime}
                        onChange={(e) => handleNewEndTimeChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-sm text-white font-mono focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  {/* Duration Input & Quick Presets */}
                  <div className="space-y-2 pt-1 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold text-slate-300">
                        Total Duration (Minutes, ≥15m to 720m)
                      </label>
                      <span className="text-xs font-mono font-bold text-amber-300">
                        {formatDurationDisplay(newDuration)} ({newDuration} mins)
                      </span>
                    </div>
                    
                    <input
                      type="number"
                      min={15}
                      max={720}
                      step={5}
                      value={newDuration}
                      onChange={(e) => handleNewDurationChange(parseInt(e.target.value, 10) || 15)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-sm text-white font-mono font-bold"
                    />

                    {/* Quick Duration Preset Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[
                        { label: '15m', mins: 15 },
                        { label: '30m', mins: 30 },
                        { label: '45m', mins: 45 },
                        { label: '1 hr', mins: 60 },
                        { label: '1.5 hrs', mins: 90 },
                        { label: '2 hrs', mins: 120 },
                        { label: '3 hrs', mins: 180 },
                        { label: '4 hrs', mins: 240 },
                        { label: '6 hrs', mins: 360 },
                        { label: '8 hrs (Shift)', mins: 480 },
                        { label: '12 hrs (Max)', mins: 720 },
                      ].map((p) => (
                        <button
                          key={p.mins}
                          type="button"
                          onClick={() => handleNewDurationChange(p.mins)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold border transition-all ${
                            newDuration === p.mins
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-white/5 text-slate-400 border-white/10 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Calculated Slot Banner */}
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex flex-wrap items-center justify-between text-xs font-mono gap-1.5">
                    <span className="text-slate-300">Calculated Slot:</span>
                    <span className="text-emerald-300 font-bold">
                      {formatMinutesToTime(timeInputValueToMins(newStartTime))} to {formatMinutesToTime(timeInputValueToMins(newEndTime))} ({formatDurationDisplay(newDuration)})
                    </span>
                  </div>

                  {/* Strict Overlap Validation Alert */}
                  {newOverlapValidation.hasPrecedingOverlap && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs space-y-2">
                      <div className="flex items-start space-x-2">
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <p className="font-bold text-rose-300">Invalid Start Time: Preceding Task Overlap</p>
                          <p className="text-[11px] leading-relaxed text-rose-200/90">
                            This task cannot start at <span className="font-mono font-bold text-white">{formatMinutesToTime(newStartMins)}</span> because preceding task <span className="font-semibold text-white">"{newOverlapValidation.precedingTask?.title}"</span> ends at <span className="font-mono font-bold text-white underline">{newOverlapValidation.earliestAllowedStartFormatted}</span>.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleNewStartTimeChange(minsToTimeInputValue(newOverlapValidation.precedingEndMins));
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/35 text-rose-200 border border-rose-500/40 text-[11px] font-bold flex items-center space-x-1.5 transition-colors shadow-sm"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-300" />
                        <span>Snap Start Time to {newOverlapValidation.earliestAllowedStartFormatted}</span>
                      </button>
                    </div>
                  )}

                  {/* Auto-Cascade Notification Preview */}
                  {!newOverlapValidation.hasPrecedingOverlap && newOverlapValidation.hasNextOverlap && (
                    <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-200 text-xs space-y-1">
                      <div className="flex items-start space-x-2">
                        <ArrowDown className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <div className="text-[11px] leading-relaxed">
                          <span className="font-bold text-cyan-300">Auto-Cascade Adjustment Active: </span>
                          This task ends at <span className="font-mono font-bold text-white">{formatMinutesToTime(timeInputValueToMins(newEndTime))}</span>, overlapping with subsequent task <span className="font-semibold text-white">"{newOverlapValidation.nextTask?.title}"</span> (starts at {formatMinutesToTime(newOverlapValidation.nextStartMins)}). Inserting will automatically push subsequent tasks forward to {formatMinutesToTime(timeInputValueToMins(newEndTime))}.
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
                    >
                      <option value="academic">Academic & Study</option>
                      <option value="coding">Coding & Projects</option>
                      <option value="gate_prep">GATE Exam Prep</option>
                      <option value="health">Health & Exercise</option>
                      <option value="transit">Commute & Transit</option>
                      <option value="hobby">Hobby & Passion</option>
                      <option value="routine">Routine & Recovery</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Marks Awarded</label>
                    <input
                      type="number"
                      min={5}
                      max={100}
                      value={newMarksWeight}
                      onChange={(e) => setNewMarksWeight(parseInt(e.target.value, 10) || 15)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-emerald-400 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">XP Points</label>
                    <input
                      type="number"
                      min={10}
                      max={500}
                      value={newXp}
                      onChange={(e) => setNewXp(parseInt(e.target.value, 10) || 50)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-purple-400 font-mono font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Description / Goals (Optional)</label>
                  <textarea
                    rows={2}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Details on formulas to memorize, chapter targets..."
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white resize-none"
                  />
                </div>
              </div>

              {/* Modal Footer with Cancel and Submit */}
              <div className="border-t border-white/10 p-4 sm:p-5 bg-black/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-center space-x-1"
                >
                  <span>Cancel / Go Back</span>
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 ${theme.buttonPrimary} shadow-md`}
                >
                  <Check className="w-4 h-4" />
                  <span>Insert into Schedule</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 7. EDIT TASK MODAL */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className={`w-full max-w-lg rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-2xl animate-in fade-in duration-150 flex flex-col max-h-[85vh] my-auto overflow-hidden`}>
            
            {/* Modal Header with Close X */}
            <div className="flex items-center justify-between border-b border-white/10 p-5 sm:p-6 pb-4 shrink-0">
              <div className="flex items-center space-x-2">
                <Pencil className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Edit Routine Task</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                title="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body - Scrollable */}
            <form onSubmit={handleSaveEditTask} className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-left custom-scrollbar">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as TaskCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
                  >
                    <option value="academic">Academic & Study</option>
                    <option value="coding">Coding & Projects</option>
                    <option value="gate_prep">GATE Exam Prep</option>
                    <option value="health">Health & Exercise</option>
                    <option value="transit">Commute & Transit</option>
                    <option value="hobby">Hobby & Passion</option>
                    <option value="routine">Routine & Recovery</option>
                  </select>
                </div>

                {/* Time Slot Picker (Dual Start & End Time + Dynamic Duration up to 12h/720m) */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-emerald-400 flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Scheduled Time Span & Duration</span>
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Auto-sorted • Max 12h (720m)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Start Time Picker */}
                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">Start Time</label>
                        <span className="text-xs font-bold text-emerald-400 font-mono">
                          {formatMinutesToTime(timeInputValueToMins(editStartTime))}
                        </span>
                      </div>
                      <input
                        type="time"
                        required
                        value={editStartTime}
                        onChange={(e) => handleEditStartTimeChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-sm text-white font-mono focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    {/* End Time Picker */}
                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">End Time</label>
                        <span className="text-xs font-bold text-cyan-400 font-mono">
                          {formatMinutesToTime(timeInputValueToMins(editEndTime))}
                        </span>
                      </div>
                      <input
                        type="time"
                        required
                        value={editEndTime}
                        onChange={(e) => handleEditEndTimeChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-sm text-white font-mono focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  {/* Duration Input & Quick Presets */}
                  <div className="space-y-2 pt-1 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold text-slate-300">
                        Total Duration (Minutes, ≥15m to 720m)
                      </label>
                      <span className="text-xs font-mono font-bold text-amber-300">
                        {formatDurationDisplay(editDuration)} ({editDuration} mins)
                      </span>
                    </div>
                    
                    <input
                      type="number"
                      min={15}
                      max={720}
                      step={5}
                      value={editDuration}
                      onChange={(e) => handleEditDurationChange(parseInt(e.target.value, 10) || 15)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-sm text-white font-mono font-bold"
                    />

                    {/* Quick Duration Preset Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[
                        { label: '15m', mins: 15 },
                        { label: '30m', mins: 30 },
                        { label: '45m', mins: 45 },
                        { label: '1 hr', mins: 60 },
                        { label: '1.5 hrs', mins: 90 },
                        { label: '2 hrs', mins: 120 },
                        { label: '3 hrs', mins: 180 },
                        { label: '4 hrs', mins: 240 },
                        { label: '6 hrs', mins: 360 },
                        { label: '8 hrs (Shift)', mins: 480 },
                        { label: '12 hrs (Max)', mins: 720 },
                      ].map((p) => (
                        <button
                          key={p.mins}
                          type="button"
                          onClick={() => handleEditDurationChange(p.mins)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold border transition-all ${
                            editDuration === p.mins
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-white/5 text-slate-400 border-white/10 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Calculated Slot Banner */}
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex flex-wrap items-center justify-between text-xs font-mono gap-1.5">
                    <span className="text-slate-300">Calculated Slot:</span>
                    <span className="text-emerald-300 font-bold">
                      {formatMinutesToTime(timeInputValueToMins(editStartTime))} to {formatMinutesToTime(timeInputValueToMins(editEndTime))} ({formatDurationDisplay(editDuration)})
                    </span>
                  </div>

                  {/* Strict Overlap Validation Alerts for Edit Task */}
                  {editOverlapValidation && editOverlapValidation.hasPrecedingOverlap && (
                    <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs space-y-2">
                      <div className="flex items-start space-x-2">
                        <ShieldAlert className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                        <div className="space-y-0.5">
                          <p className="font-bold text-amber-300">
                            Preceding Task Overlap Warning
                          </p>
                          <p className="text-[11px] leading-relaxed text-slate-300">
                            {editOverlapValidation.precedingErrorMessage}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleEditStartTimeChange(minsToTimeInputValue(editOverlapValidation.precedingEndMins));
                          if (profile.soundEnabled) playSound('click');
                        }}
                        className="w-full py-1.5 px-3 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 text-xs font-bold border border-amber-500/40 transition-colors flex items-center justify-center space-x-1.5 shadow-sm active:scale-95"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-300" />
                        <span>Auto-Shift Start Time to {editOverlapValidation.earliestAllowedStartFormatted}</span>
                      </button>
                    </div>
                  )}

                  {editOverlapValidation && editOverlapValidation.hasNextOverlap && !editOverlapValidation.hasPrecedingOverlap && (
                    <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-200 text-xs flex items-start space-x-2">
                      <Zap className="w-3.5 h-3.5 text-cyan-400 mt-0.5 shrink-0" />
                      <p className="text-[11px] text-cyan-300 leading-relaxed">
                        <span className="font-bold">Auto-Cascade Active:</span> {editOverlapValidation.cascadeSummary}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Marks Awarded</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={editMarksWeight}
                      onChange={(e) => setEditMarksWeight(parseInt(e.target.value, 10) || 15)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-emerald-400 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">XP Points</label>
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={editXp}
                      onChange={(e) => setEditXp(parseInt(e.target.value, 10) || 50)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-purple-400 font-mono font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Description / Goals (Optional)</label>
                  <textarea
                    rows={2}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white resize-none"
                  />
                </div>
              </div>

              {/* Modal Footer with Delete Task, Cancel / Go Back, and Save Changes */}
              <div className="border-t border-white/10 p-4 sm:p-5 bg-black/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
                
                {/* DIRECT PROMINENT RED DELETE BUTTON */}
                <button
                  type="button"
                  id="modal-delete-task-btn"
                  onClick={() => {
                    if (profile.soundEnabled) playSound('click');
                    setTaskToDelete(editingTask);
                    setEditingTask(null);
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-rose-300 hover:text-white bg-rose-500/15 hover:bg-rose-600 border border-rose-500/30 transition-all flex items-center justify-center space-x-1.5 active:scale-95 shadow-sm"
                  title="Remove this task from schedule"
                >
                  <Trash2 className="w-4 h-4 text-rose-400" />
                  <span>Delete Task</span>
                </button>

                <div className="flex items-center space-x-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setEditingTask(null)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-center space-x-1"
                  >
                    <span>Cancel / Go Back</span>
                  </button>
                  <button
                    type="submit"
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 ${theme.buttonPrimary} shadow-md`}
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* 8. DELETE TASK CONFIRMATION MODAL */}
      {taskToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
          <div className={`w-full max-w-md rounded-2xl ${theme.cardBgClass} border border-rose-500/30 p-6 space-y-4 shadow-2xl text-left`}>
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30">
                <Trash2 className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Remove this task from your schedule?</h3>
                <p className="text-xs text-slate-400">This will remove the item from your routine and convert the time window into a Free Slot.</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <p className="text-sm font-semibold text-white">{taskToDelete.title}</p>
              <div className="text-xs text-slate-400 font-mono flex flex-wrap items-center gap-2">
                <span className="text-slate-200">🕒 {taskToDelete.timeSlot}</span>
                <span>•</span>
                <span className="text-emerald-400 font-bold">+{taskToDelete.marksWeight} Marks</span>
                <span>•</span>
                <span className="text-purple-300 font-semibold">+{taskToDelete.xp} XP</span>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setTaskToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-delete-task-btn"
                onClick={() => {
                  if (profile.soundEnabled) playSound('click');
                  onDeleteTask(taskToDelete.id);
                  setTaskToDelete(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 active:scale-95 transition-all shadow-md flex items-center space-x-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Task</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
