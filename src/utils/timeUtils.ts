import { Task, TaskCategory, FlowchartSlot } from '../types';

/**
 * Converts a time string (e.g. "04:00 AM", "4:30 PM", "16:00", "07:30 AM - 08:15 AM")
 * into total minutes from midnight (0 to 1439).
 */
export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;

  // If timeStr is a range like "04:00 AM - 04:20 AM", extract the first part
  const firstPart = timeStr.split('-')[0].trim();
  
  // Check for 12-hour format with AM/PM
  const match12 = firstPart.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (match12) {
    let hours = parseInt(match12[1], 10);
    const minutes = parseInt(match12[2], 10);
    const meridian = match12[3] ? match12[3].toUpperCase() : null;

    if (meridian === 'PM' && hours < 12) {
      hours += 12;
    } else if (meridian === 'AM' && hours === 12) {
      hours = 0;
    }
    return hours * 60 + minutes;
  }

  // Check for 24-hour format "HH:MM"
  const match24 = firstPart.match(/(\d{1,2}):(\d{2})/);
  if (match24) {
    const hours = parseInt(match24[1], 10);
    const minutes = parseInt(match24[2], 10);
    return hours * 60 + minutes;
  }

  return 0;
}

/**
 * Formats minutes from midnight to "hh:mm A" string (e.g. 240 -> "04:00 AM", 1020 -> "05:00 PM")
 */
export function formatMinutesToTime(totalMins: number): string {
  const norm = ((totalMins % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 === 0 ? 12 : h % 12;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(displayH)}:${pad(m)} ${period}`;
}

/**
 * Formats a start minute and duration into a time slot string "04:00 AM - 04:45 AM"
 * Enforces a strict minimum of 15 minutes duration to avoid equal or inverted start/end times.
 */
export function createTimeSlotString(startMins: number, durationMins: number): string {
  const safeDuration = Math.max(15, Number(durationMins) || 15);
  const startTime = formatMinutesToTime(startMins);
  const endTime = formatMinutesToTime(startMins + safeDuration);
  return `${startTime} - ${endTime}`;
}

/**
 * Sorts tasks strictly by their chronological start time using total converted minutes from midnight (0 to 1439).
 */
export function sortTasksChronologically(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const timeA = parseTimeToMinutes(a.timeSlot);
    const timeB = parseTimeToMinutes(b.timeSlot);
    if (timeA !== timeB) {
      return timeA - timeB;
    }
    // Stable tie-breaker: sort by duration or task ID
    const durA = a.durationMinutes || 0;
    const durB = b.durationMinutes || 0;
    if (durA !== durB) return durA - durB;
    return (a.id || '').localeCompare(b.id || '');
  });
}

/**
 * Result structure for strict overlap checking and cascade previews
 */
export interface TimeOverlapValidationResult {
  isValid: boolean;
  hasPrecedingOverlap: boolean;
  precedingTask: Task | null;
  precedingEndMins: number;
  earliestAllowedStartFormatted: string;
  precedingErrorMessage?: string;
  hasNextOverlap: boolean;
  nextTask: Task | null;
  nextStartMins: number;
  cascadeSummary?: string;
  affectedSubsequentCount: number;
}

/**
 * Validates a proposed task time slot against all other scheduled tasks:
 * 1. Checks if Start Time is earlier than the End Time of any preceding task (STRICT OVERLAP VALIDATION).
 * 2. Checks if End Time extends into subsequent tasks (for AUTO-CASCADE).
 */
export function validateTaskOverlap(
  tasks: Task[],
  proposedStartMins: number,
  proposedDurationMins: number,
  editingTaskId?: string
): TimeOverlapValidationResult {
  const safeDuration = Math.max(15, Math.min(720, proposedDurationMins));
  const proposedEndMins = proposedStartMins + safeDuration;

  // Filter out the task being edited
  const otherTasks = tasks
    .filter(t => !editingTaskId || t.id !== editingTaskId)
    .map(t => {
      const parsed = parseTimeSlotStartAndEnd(t.timeSlot, t.durationMinutes || 30);
      return {
        task: t,
        startMins: parsed.startMins,
        endMins: parsed.endMins,
        durationMinutes: parsed.durationMinutes,
      };
    })
    .sort((a, b) => a.startMins - b.startMins);

  // 1. Find the immediate preceding task (the task that starts before or at the same time as proposed start)
  let precedingItem: (typeof otherTasks)[0] | null = null;
  for (const item of otherTasks) {
    if (item.startMins <= proposedStartMins) {
      precedingItem = item;
    } else {
      break;
    }
  }

  let hasPrecedingOverlap = false;
  let precedingEndMins = 0;
  let precedingErrorMessage: string | undefined = undefined;

  if (precedingItem) {
    precedingEndMins = precedingItem.endMins;
    if (proposedStartMins < precedingItem.endMins) {
      hasPrecedingOverlap = true;
      precedingErrorMessage = `Cannot start at ${formatMinutesToTime(proposedStartMins)}. Preceding task "${precedingItem.task.title}" ends at ${formatMinutesToTime(precedingItem.endMins)}. Earliest allowed start is ${formatMinutesToTime(precedingItem.endMins)}.`;
    }
  }

  // 2. Find subsequent tasks that will be overlapped by this task's End Time
  const overlappedNextItems = otherTasks.filter(
    item => item.startMins >= proposedStartMins && item.startMins < proposedEndMins
  );

  const hasNextOverlap = overlappedNextItems.length > 0;
  const nextItem = overlappedNextItems[0] || null;
  let cascadeSummary: string | undefined = undefined;

  if (hasNextOverlap && nextItem) {
    cascadeSummary = `Ends at ${formatMinutesToTime(proposedEndMins)}, overlapping "${nextItem.task.title}" (starts at ${formatMinutesToTime(nextItem.startMins)}). Auto-cascade will push subsequent ${overlappedNextItems.length} task${overlappedNextItems.length > 1 ? 's' : ''} forward to start at ${formatMinutesToTime(proposedEndMins)}.`;
  }

  return {
    isValid: !hasPrecedingOverlap,
    hasPrecedingOverlap,
    precedingTask: precedingItem ? precedingItem.task : null,
    precedingEndMins,
    earliestAllowedStartFormatted: formatMinutesToTime(precedingEndMins),
    precedingErrorMessage,
    hasNextOverlap,
    nextTask: nextItem ? nextItem.task : null,
    nextStartMins: nextItem ? nextItem.startMins : 0,
    cascadeSummary,
    affectedSubsequentCount: overlappedNextItems.length,
  };
}

/**
 * Inserts or updates a task and cascades/pushes any subsequent overlapping tasks forward.
 * Guarantees that no task starts before the end time of its predecessor.
 */
export function cascadeAdjustTasks(tasks: Task[], targetTask: Task): Task[] {
  // 1. Sanitize the target task
  const targetParsed = parseTimeSlotStartAndEnd(targetTask.timeSlot, targetTask.durationMinutes || 30);
  const targetDuration = Math.max(15, Math.min(720, targetTask.durationMinutes || targetParsed.durationMinutes || 30));
  const sanitizedTarget: Task = {
    ...targetTask,
    timeSlot: createTimeSlotString(targetParsed.startMins, targetDuration),
    durationMinutes: targetDuration,
  };

  // 2. Combine with other tasks
  const otherTasks = tasks.filter(t => t.id !== sanitizedTarget.id);
  const combined = [...otherTasks, sanitizedTarget];

  // 3. Sort all tasks strictly chronologically by converted minutes from midnight
  const sorted = sortTasksChronologically(combined);

  // 4. Find target task index and cascade forward any overlapping subsequent tasks
  const targetIndex = sorted.findIndex(t => t.id === sanitizedTarget.id);

  const adjusted = [...sorted];

  // Loop forward from index 1 to resolve any overlap collisions
  for (let i = 1; i < adjusted.length; i++) {
    const prev = adjusted[i - 1];
    const curr = adjusted[i];

    const prevParsed = parseTimeSlotStartAndEnd(prev.timeSlot, prev.durationMinutes || 30);
    const currParsed = parseTimeSlotStartAndEnd(curr.timeSlot, curr.durationMinutes || 30);

    const prevEnd = prevParsed.startMins + prevParsed.durationMinutes;

    // If current task starts earlier than previous task's end time, push current task forward
    if (currParsed.startMins < prevEnd) {
      const newStart = prevEnd % 1440;
      const duration = currParsed.durationMinutes;
      adjusted[i] = {
        ...curr,
        timeSlot: createTimeSlotString(newStart, duration),
        durationMinutes: duration,
      };
    }
  }

  return sortTasksChronologically(adjusted);
}

/**
 * Auto-aligns all tasks seamlessly back-to-back starting from the first task's start time (or wakeUpMins).
 * Removes gaps or accidental overlapping collisions.
 */
export function autoAlignTasks(
  tasks: Task[], 
  startFrom?: number | string,
  sleepTime?: number | string
): Task[] {
  if (tasks.length === 0) return [];
  const sorted = sortTasksChronologically(tasks);
  
  let currentStart = 240; // 04:00 AM default
  if (typeof startFrom === 'number') {
    currentStart = startFrom;
  } else if (typeof startFrom === 'string' && startFrom.trim()) {
    currentStart = parseTimeToMinutes(startFrom);
  } else {
    currentStart = parseTimeToMinutes(sorted[0].timeSlot);
  }

  return sorted.map((task) => {
    const parsed = parseTimeSlotStartAndEnd(task.timeSlot, task.durationMinutes || 30);
    const duration = Math.max(15, task.durationMinutes || parsed.durationMinutes || 30);
    const newSlotStr = createTimeSlotString(currentStart, duration);
    currentStart = (currentStart + duration) % 1440;

    return {
      ...task,
      timeSlot: newSlotStr,
      durationMinutes: duration,
    };
  });
}

/**
 * Gets start and end minutes, formatted strings, and duration from a time slot string.
 * Strictly guarantees minimum 15 minutes duration and prevents start === end.
 */
export function parseTimeSlotStartAndEnd(timeSlot: string, defaultDuration = 30) {
  const safeDefault = Math.max(15, defaultDuration);
  if (!timeSlot) {
    return {
      startMins: 0,
      endMins: safeDefault,
      startFormatted: '12:00 AM',
      endFormatted: formatMinutesToTime(safeDefault),
      durationMinutes: safeDefault,
    };
  }
  const parts = timeSlot.split('-');
  const startMins = parseTimeToMinutes(parts[0]?.trim() || '');
  let endMins = parts[1] ? parseTimeToMinutes(parts[1]?.trim()) : startMins + safeDefault;
  
  // Guard against end <= start or duration < 15 min
  if (endMins <= startMins || (endMins - startMins) < 15) {
    endMins = startMins + safeDefault;
  }
  const durationMinutes = Math.max(15, endMins - startMins);
  return {
    startMins,
    endMins,
    startFormatted: formatMinutesToTime(startMins),
    endFormatted: formatMinutesToTime(endMins),
    durationMinutes,
  };
}

/**
 * Formats duration in minutes to readable English (e.g. 510 -> "8 hrs 30 mins", 45 -> "45 mins", 60 -> "1 hr")
 */
export function formatDurationDisplay(minutes: number): string {
  const safeMins = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safeMins / 60);
  const mins = safeMins % 60;
  if (hrs > 0 && mins > 0) {
    return `${hrs} hr${hrs > 1 ? 's' : ''} ${mins} min${mins > 1 ? 's' : ''}`;
  } else if (hrs > 0) {
    return `${hrs} hr${hrs > 1 ? 's' : ''}`;
  } else {
    return `${mins} min${mins > 1 ? 's' : ''}`;
  }
}

/**
 * Converts total minutes from midnight into HTML time input format "HH:MM" (e.g. 510 -> "08:30")
 */
export function minsToTimeInputValue(minutes: number): string {
  const norm = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60).toString().padStart(2, '0');
  const m = (norm % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

/**
 * Converts HTML time input "HH:MM" into total minutes from midnight (0 to 1439)
 */
export function timeInputValueToMins(val: string): number {
  if (!val) return 0;
  const [hStr, mStr] = val.split(':');
  const h = parseInt(hStr, 10) || 0;
  const m = parseInt(mStr, 10) || 0;
  return (h % 24) * 60 + (m % 60);
}

/**
 * Calculates duration between start minutes and end minutes.
 * Handles span across midnight or standard intervals, with a minimum of 15 minutes and max 720 minutes.
 */
export function calculateDurationBetween(startMins: number, endMins: number): number {
  let diff = endMins - startMins;
  if (diff <= 0) {
    diff += 1440; // overnight span
  }
  // Cap between 15 mins and 720 mins (12 hours)
  return Math.min(720, Math.max(15, diff));
}

/**
 * Converts hour and minute numbers to 24h formatted minutes from midnight
 */
export function getMinutesFromHourMinute(hour: number, minute: number): number {
  return ((hour % 24) * 60) + (minute % 60);
}

/**
 * Returns current live time as minutes from midnight (0 to 1439) using JavaScript Date()
 */
export function getCurrentTimeInMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

/**
 * Generates continuous 24-hour timeline slots (00:00 to 23:59) mapping tasks and free unallocated blocks.
 */
export function generate24HourFlowchartSlots(
  tasks: Task[],
  wakeUpTimeStr = '04:00',
  sleepTimeStr = '22:00'
): FlowchartSlot[] {
  const slots: FlowchartSlot[] = [];
  const wakeMins = parseTimeToMinutes(wakeUpTimeStr);
  const sleepMins = parseTimeToMinutes(sleepTimeStr);

  // Normalize all tasks with start and end minutes
  const parsedTasks = tasks.map(t => {
    const parsed = parseTimeSlotStartAndEnd(t.timeSlot, t.durationMinutes || 30);
    return {
      task: t,
      startMins: parsed.startMins,
      endMins: parsed.startMins + parsed.durationMinutes,
      duration: parsed.durationMinutes,
    };
  }).sort((a, b) => a.startMins - b.startMins);

  let currentPointer = 0;

  // If there's time from midnight (00:00) before first task / wake time:
  for (const item of parsedTasks) {
    if (item.startMins > currentPointer) {
      const gapDuration = item.startMins - currentPointer;
      const isSleepZone = (currentPointer < wakeMins && sleepMins > wakeMins) || (currentPointer >= sleepMins);
      
      slots.push({
        id: `slot-gap-${currentPointer}`,
        type: isSleepZone ? 'sleep' : 'free',
        startMins: currentPointer,
        endMins: item.startMins,
        durationMinutes: gapDuration,
        timeDisplay: `${formatMinutesToTime(currentPointer)} - ${formatMinutesToTime(item.startMins)}`,
        title: isSleepZone ? 'Sleep & Recovery Window' : 'Free Slot • Unallocated Focus Buffer',
      });
    }

    slots.push({
      id: `slot-task-${item.task.id}`,
      type: 'task',
      startMins: item.startMins,
      endMins: item.endMins,
      durationMinutes: item.duration,
      timeDisplay: item.task.timeSlot,
      task: item.task,
      title: item.task.title,
      category: item.task.category,
      isCompleted: item.task.completed,
      marksWeight: item.task.marksWeight,
    });

    currentPointer = Math.max(currentPointer, item.endMins);
  }

  // If there's remaining time until 1440 (24:00):
  if (currentPointer < 1440) {
    const endDuration = 1440 - currentPointer;
    const isSleepZone = currentPointer >= sleepMins || currentPointer < wakeMins;
    slots.push({
      id: `slot-gap-${currentPointer}`,
      type: isSleepZone ? 'sleep' : 'free',
      startMins: currentPointer,
      endMins: 1440,
      durationMinutes: endDuration,
      timeDisplay: `${formatMinutesToTime(currentPointer)} - 12:00 AM`,
      title: isSleepZone ? 'Night Rest & Sleep Window' : 'Free Unallocated Evening Buffer',
    });
  }

  return slots;
}

/**
 * Standard Scheduled Reminder Notifications Definition
 */
export interface ScheduledReminder {
  id: string;
  timeMins: number; // minutes from midnight
  timeDisplay: string;
  title: string;
  category: TaskCategory;
  marksReward: number;
  type: 'alarm' | 'workout' | 'commute' | 'dnd' | 'study' | 'coding' | 'gate' | 'reels_audit' | 'custom';
  message: string;
  isDND?: boolean;
  associatedTaskId?: string;
  soundToPlay?: 'military-bugle' | 'zen-bell' | 'xp' | 'success' | 'warning';
}

export const STANDARD_SCHEDULED_REMINDERS: ScheduledReminder[] = [
  {
    id: 'reminder-0400-wake',
    timeMins: 4 * 60, // 04:00 AM (240 mins)
    timeDisplay: '04:00 AM',
    title: 'Morning Wake-Up Alarm Prompt',
    category: 'routine',
    marksReward: 15,
    type: 'alarm',
    message: 'Time to rise with zero snooze! Drink 500ml water and claim your starter discipline score.',
    associatedTaskId: 'routine-wake-alarm',
    soundToPlay: 'military-bugle',
  },
  {
    id: 'reminder-0415-workout',
    timeMins: 4 * 60 + 15, // 04:15 AM (255 mins)
    timeDisplay: '04:15 AM',
    title: 'Exercise & Yoga Check-In',
    category: 'health',
    marksReward: 20,
    type: 'workout',
    message: 'Surya Namaskar & morning workout time. Elevate baseline endorphins for peak focus today.',
    associatedTaskId: 'health-morning-workout',
    soundToPlay: 'success',
  },
  {
    id: 'reminder-0730-commute',
    timeMins: 7 * 60 + 30, // 07:30 AM (450 mins)
    timeDisplay: '07:30 AM',
    title: 'Commute & Transit Task',
    category: 'transit',
    marksReward: 15,
    type: 'commute',
    message: 'Journey active recall: Review formula flashcards or listen to tech podcast.',
    associatedTaskId: 'transit-commute-task',
    soundToPlay: 'xp',
  },
  {
    id: 'reminder-0830-dnd',
    timeMins: 8 * 60 + 30, // 08:30 AM (510 mins)
    timeDisplay: '08:30 AM - 03:30 PM',
    title: 'Core Work & Study Hours - Do Not Disturb Active',
    category: 'academic',
    marksReward: 25,
    type: 'dnd',
    message: 'Silence mode enabled. Notifications suppressed for high-yield study sessions and deep work.',
    isDND: true,
    associatedTaskId: 'academic-college-lectures',
  },
  {
    id: 'reminder-1630-study',
    timeMins: 16 * 60 + 30, // 04:30 PM (990 mins)
    timeDisplay: '04:30 PM',
    title: '1-Hour Academic Study Reminder',
    category: 'academic',
    marksReward: 20,
    type: 'study',
    message: 'Core curriculum revision. Review today’s class lecture notes and problem sheets.',
    associatedTaskId: 'academic-evening-study',
    soundToPlay: 'zen-bell',
  },
  {
    id: 'reminder-1745-coding',
    timeMins: 17 * 60 + 45, // 05:45 PM (1065 mins)
    timeDisplay: '05:45 PM',
    title: '1-Hour Coding Practice Reminder',
    category: 'coding',
    marksReward: 20,
    type: 'coding',
    message: 'DSA & GitHub sprint: Solve 2 algorithmic challenges or build portfolio app features.',
    associatedTaskId: 'coding-evening-practice',
    soundToPlay: 'xp',
  },
  {
    id: 'reminder-1900-gate',
    timeMins: 19 * 60, // 07:00 PM (1140 mins)
    timeDisplay: '07:00 PM',
    title: '1-Hour GATE Exam Prep Deep Work',
    category: 'gate_prep',
    marksReward: 25,
    type: 'gate',
    message: 'Deep engineering problem sets, GATE PYQs, and high-yield core revisions.',
    associatedTaskId: 'gate-prep-deep-work',
    soundToPlay: 'zen-bell',
  },
  {
    id: 'reminder-2100-reels',
    timeMins: 21 * 60, // 09:00 PM (1260 mins)
    timeDisplay: '09:00 PM',
    title: 'Instagram & Social Media Usage Audit',
    category: 'routine',
    marksReward: 0,
    type: 'reels_audit',
    message: 'Log your screen time and reels usage before bed to finalize your daily report card score.',
    associatedTaskId: 'routine-night-sleep-prep',
    soundToPlay: 'warning',
  },
];

