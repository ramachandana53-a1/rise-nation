export type ThemeId = 'minimal-dark' | 'cyberpunk' | 'forest-focus' | 'sunset-warmth';

export type TaskCategory = 'academic' | 'health' | 'hobby' | 'routine' | 'transit' | 'coding' | 'gate_prep';

export type AlarmSoundId = 
  | 'zen-chime' 
  | 'digital-beep' 
  | 'morning-bell' 
  | 'energetic-siren'
  | 'zen-bell' 
  | 'military-bugle' 
  | 'synth-pulse' 
  | 'gentle-birds';

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  timeSlot: string;
  durationMinutes: number;
  completed: boolean;
  xp: number;
  marksWeight: number;
  description?: string;
  isCustom?: boolean;
  isDND?: boolean; // Core focus hours do-not-disturb
  iconType?: string;
}

export type DistractionPlatform = 'instagram' | 'youtube_shorts' | 'tiktok' | 'gaming' | 'twitter_x' | 'other';

export interface DistractionLogItem {
  id: string;
  platform: DistractionPlatform;
  minutes: number;
  timestamp: string;
  note?: string;
}

export interface UserProfile {
  name: string;
  age: number;
  monikerGoal?: string; // Goal / Track (e.g., "Full-Stack Dev", "GATE 2026 Aspirant")
  wakeUpTime: string; // e.g. "04:00"
  alarmPreference: AlarmSoundId;
  alarmMasterEnabled?: boolean; // Master alarm toggle
  exerciseDuration: number; // e.g. 30, 45, 60 minutes
  exerciseType: string; // e.g. "Yoga & Pranayama", "Calisthenics & Cardio", "Gym & Running"
  commuteStartTime: string; // e.g. "07:30"
  commuteEndTime: string;   // e.g. "08:15"
  commuteTask: string;      // e.g. "Listen to Engineering Podcast & Revision"
  collegeStartTime: string; // e.g. "08:30"
  collegeEndTime: string;   // e.g. "16:00"
  collegeName?: string;     // Deprecated / optional
  eveningAcademicHours: number; // e.g. 1
  eveningCodingHours: number;   // e.g. 1
  eveningGatePrepHours: number; // e.g. 1
  dinnerBreakMinutes: number;   // e.g. 45
  sleepTime: string;            // e.g. "22:00"
  themePreference: ThemeId;
  hobbies: string[];
  primaryGoals: string[];
  avatar: string;
  squadName: string;
  isOnboarded: boolean;
  soundEnabled: boolean;
  isDndActive?: boolean;
}

export interface DailyReport {
  date: string;
  marksScore: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'F';
  tasksCompleted: number;
  totalTasks: number;
  productiveMinutes: number;
  distractionMinutes: number;
  focusTimerMinutes: number;
  xpEarned: number;
  verdict: string;
  feedbackTip: string;
  penaltiesApplied: number;
}

export interface SquadMember {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  cohortTrack?: string;
  college?: string;
  marksScore: number;
  streak: number;
  badge: string;
  isUser?: boolean;
  trend: 'up' | 'down' | 'same';
  cheersReceived: number;
}

export interface FlowchartSlot {
  id: string;
  type: 'task' | 'free' | 'sleep' | 'curfew';
  startMins: number; // 0 to 1439
  endMins: number;
  durationMinutes: number;
  timeDisplay: string;
  timeSlotStr?: string;
  description?: string;
  task?: Task;
  title: string;
  category?: TaskCategory;
  isCompleted?: boolean;
  marksWeight?: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  category: 'discipline' | 'reels_breaker' | 'academic' | 'streak';
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  xpReward: number;
}

export interface DayConsistencyLog {
  date: string; // "YYYY-MM-DD"
  status: 'completed' | 'missed' | 'partial' | 'in_progress' | 'future' | 'empty';
  marksScore: number;
  tasksCompleted: number;
  totalTasks: number;
  productiveMinutes: number;
  distractionMinutes: number;
  focusTimerMinutes: number;
  xpEarned: number;
  notes?: string;
  weekNumber?: number;
  isOverridden?: boolean;
}

export interface WeeklyMilestone {
  weekNumber: number;
  year: number;
  startDate: string;
  endDate: string;
  daysCompleted: number;
  totalDays: number;
  isPerfectWeek: boolean;
  bonusXpEarned: number;
  averageScore: number;
}


