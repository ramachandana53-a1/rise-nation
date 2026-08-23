import React, { useState } from 'react';
import { 
  User, 
  GraduationCap, 
  Clock, 
  Sparkles, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  Code, 
  BookOpen, 
  Activity, 
  Music, 
  Bell, 
  Volume2, 
  Bus, 
  Moon, 
  Sun, 
  Target, 
  Utensils, 
  Palette, 
  Flame, 
  Zap, 
  ShieldAlert
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, ThemeId, AlarmSoundId } from '../types';
import { THEMES } from '../utils/theme';
import { playSound, ALARM_SOUND_PRESETS } from '../utils/audio';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (profile: UserProfile) => void;
  currentTheme: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
}

const EXERCISE_DURATIONS = [15, 30, 45, 60];
const EXERCISE_TYPES = [
  'Morning Yoga & Pranayama',
  'Surya Namaskar & Bodyweight Circuit',
  'Cardio Run & Calisthenics',
  'Gym & Hypertrophy Training',
];

const COMMUTE_TASK_PRESETS = [
  'Core Formula Flashcards & Quick Review',
  'Listen to Engineering / Tech Audio Podcast',
  'Read 10 Pages of Technical Non-Fiction',
  'Solve 1 DSA Logic Quiz in Head / Phone',
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onComplete,
  currentTheme,
  onSelectTheme,
}) => {
  const theme = THEMES[currentTheme];
  const [step, setStep] = useState<number>(1);

  // Form states matching full requirements - NO college field required
  const [name, setName] = useState('Arjun Verma');
  const [age, setAge] = useState<number>(20);
  const [monikerGoal, setMonikerGoal] = useState('Software Engineer & Competitive Aspirant');
  
  // Morning Wake up & Alarm
  const [wakeUpTime, setWakeUpTime] = useState('04:00');
  const [alarmPreference, setAlarmPreference] = useState<AlarmSoundId>('zen-chime');

  // Morning Exercise & Yoga
  const [exerciseDuration, setExerciseDuration] = useState<number>(45);
  const [exerciseType, setExerciseType] = useState<string>('Morning Yoga & Pranayama');

  // Commute / Transit Time & Transit Task
  const [commuteStartTime, setCommuteStartTime] = useState('07:30');
  const [commuteEndTime, setCommuteEndTime] = useState('08:15');
  const [commuteTask, setCommuteTask] = useState('GATE Formula Flashcards & Tech Podcast');

  // Core Study / Lecture Timings
  const [collegeStartTime, setCollegeStartTime] = useState('08:30');
  const [collegeEndTime, setCollegeEndTime] = useState('16:00');

  // Post-Day Evening Schedule
  const [eveningAcademicHours, setEveningAcademicHours] = useState<number>(1);
  const [eveningCodingHours, setEveningCodingHours] = useState<number>(1);
  const [eveningGatePrepHours, setEveningGatePrepHours] = useState<number>(1);
  const [dinnerBreakMinutes, setDinnerBreakMinutes] = useState<number>(45);

  // Night Sleep Time
  const [sleepTime, setSleepTime] = useState('22:00');

  // Theme selection
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(currentTheme);

  // Hobbies & Goals
  const [hobbies] = useState<string[]>(['Coding', 'Sports', 'Reading']);
  const [primaryGoals] = useState<string[]>(['Skill Learning', 'Exam Prep']);

  if (!isOpen) return null;

  const handleTestAlarm = (tone: AlarmSoundId) => {
    playSound(tone);
  };

  const handleFinish = () => {
    playSound('success');
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }

    const updatedProfile: UserProfile = {
      name: name.trim() || 'Focus Titan',
      age: Number(age) || 20,
      monikerGoal: monikerGoal.trim() || 'Software Engineer & Aspirant',
      wakeUpTime,
      alarmPreference,
      alarmMasterEnabled: true,
      exerciseDuration,
      exerciseType,
      commuteStartTime,
      commuteEndTime,
      commuteTask: commuteTask.trim() || 'Active Recall & Audio Review',
      collegeStartTime,
      collegeEndTime,
      eveningAcademicHours,
      eveningCodingHours,
      eveningGatePrepHours,
      dinnerBreakMinutes,
      sleepTime,
      themePreference: selectedTheme,
      hobbies,
      primaryGoals,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      squadName: 'Delta Focus Tribe #4',
      isOnboarded: true,
      soundEnabled: true,
      isDndActive: false,
    };

    onComplete(updatedProfile);
  };

  // Calculate sleep duration in hours (e.g. 10:00 PM to 4:00 AM = 6 hours)
  const calcSleepDuration = () => {
    const sleepH = parseInt(sleepTime.split(':')[0], 10) || 22;
    const sleepM = parseInt(sleepTime.split(':')[1], 10) || 0;
    const wakeH = parseInt(wakeUpTime.split(':')[0], 10) || 4;
    const wakeM = parseInt(wakeUpTime.split(':')[1], 10) || 0;

    let totalSleepMin = (wakeH * 60 + wakeM) - (sleepH * 60 + sleepM);
    if (totalSleepMin < 0) totalSleepMin += 24 * 60;
    return (totalSleepMin / 60).toFixed(1);
  };

  const totalSteps = 7;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className={`w-full max-w-2xl rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} overflow-hidden shadow-2xl transition-all my-6`}>
        
        {/* Header Progress Strip */}
        <div className="bg-white/5 px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
              {step}
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                {step === 1 && '1. Profile & Focus Goal'}
                {step === 2 && '2. Wake-Up Time & Alarm'}
                {step === 3 && '3. Morning Exercise & Yoga'}
                {step === 4 && '4. Commute & Transit Task'}
                {step === 5 && '5. Core Study & Evening Plan'}
                {step === 6 && '6. Night Sleep & Screen Curfew'}
                {step === 7 && '7. Theme Preference & Launch'}
              </h2>
              <p className="text-xs text-slate-400">Step {step} of {totalSteps} • Personalize your daily anti-distraction routine</p>
            </div>
          </div>

          {/* Step dots */}
          <div className="flex items-center space-x-1.5">
            {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all duration-300 ${
                  s === step
                    ? 'w-6 bg-emerald-400'
                    : s < step
                    ? 'w-2 bg-emerald-500/50'
                    : 'w-2 bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* STEP 1: Basic Profile */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200 text-left">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">Welcome to RiseNation: Transform Your Daily Discipline</h3>
                <p className="text-xs text-slate-300">
                  Convert screen-time and social distraction into real-world marks, coding mastery, and daily execution.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      id="onboarding-name-input"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Arjun Verma"
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Age
                    </label>
                    <input
                      id="onboarding-age-input"
                      type="number"
                      min={14}
                      max={35}
                      value={age}
                      onChange={(e) => setAge(parseInt(e.target.value, 10) || 20)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Moniker / Primary Goal Track
                    </label>
                    <div className="relative">
                      <Target className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        id="onboarding-moniker-input"
                        type="text"
                        value={monikerGoal}
                        onChange={(e) => setMonikerGoal(e.target.value)}
                        placeholder="e.g. Full-Stack Dev / GATE 2026"
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Wake-Up Time & Alarm Preference */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200 text-left">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-bold">
                  <Sun className="w-3.5 h-3.5" />
                  <span>+15 Marks for Waking Up on the Alarm Ring</span>
                </div>
                <h3 className="text-xl font-bold text-white">Wake-Up Time & Real-Time Alarm</h3>
                <p className="text-xs text-slate-300">
                  Select your target wake-up hour (e.g., 4:00 AM Brahma Muhurta) and test your morning tone.
                </p>
              </div>

              {/* Wake-Up Hour Input */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <label className="text-xs font-bold text-white">Wake-Up Time</label>
                  <p className="text-[11px] text-slate-400">Early riser advantage gives 2 uninterrupted hours before transit.</p>
                </div>
                <input
                  id="onboarding-wakeup-time"
                  type="time"
                  value={wakeUpTime}
                  onChange={(e) => setWakeUpTime(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-black/40 border border-emerald-500/40 text-base text-emerald-400 font-mono font-bold focus:outline-none"
                />
              </div>

              {/* Alarm Preference Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">Alarm Tone Preset</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ALARM_SOUND_PRESETS.map((opt) => {
                    const isSelected = alarmPreference === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`p-3 rounded-xl border transition-all text-left flex flex-col justify-between ${
                          isSelected
                            ? 'border-emerald-400 bg-emerald-500/15 text-white shadow-md'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              playSound('click');
                              setAlarmPreference(opt.id);
                            }}
                            className="text-xs font-bold text-white flex items-center space-x-1.5"
                          >
                            <Bell className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`} />
                            <span>{opt.name}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTestAlarm(opt.id)}
                            className="px-2 py-1 rounded-md bg-white/10 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 text-[11px] font-semibold flex items-center space-x-1 transition-colors"
                            title="Preview alarm sound"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>Test</span>
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400">{opt.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Morning Exercise & Yoga */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200 text-left">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-bold">
                  <Activity className="w-3.5 h-3.5" />
                  <span>+20 Marks for Morning Exercise & Yoga</span>
                </div>
                <h3 className="text-xl font-bold text-white">Morning Exercise & Yoga Routine</h3>
                <p className="text-xs text-slate-300">
                  Morning physical exertion elevates dopamine receptors and clears brain fog before study blocks.
                </p>
              </div>

              {/* Duration Selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Exercise Duration (Minutes)</label>
                <div className="grid grid-cols-4 gap-2">
                  {EXERCISE_DURATIONS.map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setExerciseDuration(dur);
                      }}
                      className={`py-2.5 rounded-xl border text-center text-xs font-bold transition-all ${
                        exerciseDuration === dur
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-md'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {dur} Mins
                    </button>
                  ))}
                </div>
              </div>

              {/* Workout Type */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-semibold text-slate-300">Exercise Routine Discipline</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EXERCISE_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setExerciseType(type);
                      }}
                      className={`p-3 rounded-xl border text-left text-xs transition-colors flex items-center justify-between ${
                        exerciseType === type
                          ? 'border-emerald-400 bg-emerald-500/15 text-white font-bold'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span>{type}</span>
                      {exerciseType === type && <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Commute & Transit Task */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-200 text-left">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-bold">
                  <Bus className="w-3.5 h-3.5" />
                  <span>+15 Marks for Commute / Transit Task</span>
                </div>
                <h3 className="text-xl font-bold text-white">Transit & Commute Focus Window</h3>
                <p className="text-xs text-slate-300">
                  Turn dead transit time into high-yield learning instead of mindlessly scrolling reels in traffic.
                </p>
              </div>

              {/* Commute Start & End Time */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                <p className="text-xs font-bold text-white flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Daily Transit Hours</span>
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Transit Departure Time</label>
                    <input
                      id="onboarding-commute-start"
                      type="time"
                      value={commuteStartTime}
                      onChange={(e) => setCommuteStartTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-sm text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Transit Arrival Time</label>
                    <input
                      id="onboarding-commute-end"
                      type="time"
                      value={commuteEndTime}
                      onChange={(e) => setCommuteEndTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-sm text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Assigned Transit Task */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">Specific Transit Task to Complete</label>
                <div className="space-y-1.5">
                  {COMMUTE_TASK_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setCommuteTask(preset);
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs transition-colors flex items-center justify-between ${
                        commuteTask === preset
                          ? 'border-emerald-400 bg-emerald-500/15 text-white font-semibold'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span>{preset}</span>
                      {commuteTask === preset && <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                    </button>
                  ))}
                </div>

                <div className="pt-1">
                  <input
                    type="text"
                    value={commuteTask}
                    onChange={(e) => setCommuteTask(e.target.value)}
                    placeholder="Or type custom transit task..."
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Core Focus & Evening Schedule */}
          {step === 5 && (
            <div className="space-y-4 animate-in fade-in duration-200 text-left">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">Core Focus & Evening Study Plan</h3>
                <p className="text-xs text-slate-300">
                  Core study hours activate Silence / DND Mode. Evening study slots earn massive daily marks.
                </p>
              </div>

              {/* Core Timings */}
              <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 space-y-2">
                <p className="text-xs font-bold text-blue-300 flex items-center justify-between">
                  <span>Core Study / Focus Hours (DND Mode)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-200">Phone in Bag</span>
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">Start Time</label>
                    <input
                      type="time"
                      value={collegeStartTime}
                      onChange={(e) => setCollegeStartTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">End Time</label>
                    <input
                      type="time"
                      value={collegeEndTime}
                      onChange={(e) => setCollegeEndTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Evening Study Blocks */}
              <div className="space-y-3 pt-1">
                <p className="text-xs font-bold text-white">Post-Work Evening Study Slots:</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Academic Study */}
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">Core Curriculum</span>
                      <span className="text-emerald-400 font-bold text-[11px]">+20 Marks</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min={0.5}
                        max={3}
                        step={0.5}
                        value={eveningAcademicHours}
                        onChange={(e) => setEveningAcademicHours(parseFloat(e.target.value) || 1)}
                        className="w-16 px-2 py-1 rounded bg-black/40 border border-white/15 text-xs text-white font-mono"
                      />
                      <span className="text-xs text-slate-400">Hour(s)</span>
                    </div>
                  </div>

                  {/* Coding */}
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">Coding Practice</span>
                      <span className="text-emerald-400 font-bold text-[11px]">+20 Marks</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min={0.5}
                        max={3}
                        step={0.5}
                        value={eveningCodingHours}
                        onChange={(e) => setEveningCodingHours(parseFloat(e.target.value) || 1)}
                        className="w-16 px-2 py-1 rounded bg-black/40 border border-white/15 text-xs text-white font-mono"
                      />
                      <span className="text-xs text-slate-400">Hour(s)</span>
                    </div>
                  </div>

                  {/* GATE Prep */}
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">Deep Work / Prep</span>
                      <span className="text-emerald-400 font-bold text-[11px]">+25 Marks</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min={0.5}
                        max={3}
                        step={0.5}
                        value={eveningGatePrepHours}
                        onChange={(e) => setEveningGatePrepHours(parseFloat(e.target.value) || 1)}
                        className="w-16 px-2 py-1 rounded bg-black/40 border border-white/15 text-xs text-white font-mono"
                      />
                      <span className="text-xs text-slate-400">Hour(s)</span>
                    </div>
                  </div>
                </div>

                {/* Dinner break */}
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2 text-slate-300">
                    <Utensils className="w-3.5 h-3.5 text-amber-400" />
                    <span>Dinner & Mindful Recharge Break</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <input
                      type="number"
                      min={15}
                      max={90}
                      step={5}
                      value={dinnerBreakMinutes}
                      onChange={(e) => setDinnerBreakMinutes(parseInt(e.target.value, 10) || 45)}
                      className="w-14 px-2 py-1 rounded bg-black/40 border border-white/15 text-xs text-white font-mono"
                    />
                    <span className="text-slate-400 text-[11px]">Mins</span>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* STEP 6: Night Sleep & Screen Curfew */}
          {step === 6 && (
            <div className="space-y-4 animate-in fade-in duration-200 text-left">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[11px] font-bold">
                  <Moon className="w-3.5 h-3.5" />
                  <span>Restorative Sleep Calibrator</span>
                </div>
                <h3 className="text-xl font-bold text-white">Night Sleep Time & Screen Curfew</h3>
                <p className="text-xs text-slate-300">
                  Blue light and late-night reels ruin next morning's willpower. Lock your bedtime for optimal mental clarity.
                </p>
              </div>

              {/* Bedtime input */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <label className="text-xs font-bold text-white">Night Bedtime (Sleep Time)</label>
                  <p className="text-[11px] text-slate-400">Screen curfew begins 30 mins before sleep.</p>
                </div>
                <input
                  id="onboarding-sleep-time"
                  type="time"
                  value={sleepTime}
                  onChange={(e) => setSleepTime(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-black/40 border border-purple-500/40 text-base text-purple-300 font-mono font-bold focus:outline-none"
                />
              </div>

              {/* Restorative Sleep Gauge */}
              <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Calculated Sleep Cycle</span>
                  <span className="text-xs font-mono font-bold text-purple-300">{calcSleepDuration()} Hours Rest</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-slate-300">
                  <span>🌙 {sleepTime}</span>
                  <span className="text-slate-500">➔</span>
                  <span>☀️ {wakeUpTime} ({wakeUpTime})</span>
                </div>
                <p className="text-[11px] text-purple-200/70">
                  {Number(calcSleepDuration()) >= 6 
                    ? '✨ Perfect sleep window to consolidate memory from coding and GATE preparation.' 
                    : '⚠️ Sleep is under 6 hours. Consider shifting bedtime earlier to protect cognitive performance.'}
                </p>
              </div>
            </div>
          )}

          {/* STEP 7: Dynamic Theme Preference & Launch */}
          {step === 7 && (
            <div className="space-y-4 animate-in fade-in duration-200 text-left">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-bold">
                  <Palette className="w-3.5 h-3.5" />
                  <span>Dynamic Theme Selector</span>
                </div>
                <h3 className="text-xl font-bold text-white">Choose Your Aesthetic Mode</h3>
                <p className="text-xs text-slate-300">
                  Select your preferred focus environment (you can also switch anytime from the top bar).
                </p>
              </div>

              {/* 4 Theme Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {(['minimal-dark', 'cyberpunk', 'forest-focus', 'sunset-warmth'] as ThemeId[]).map((tId) => {
                  const t = THEMES[tId];
                  const isSelected = selectedTheme === tId;
                  return (
                    <button
                      key={tId}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setSelectedTheme(tId);
                        onSelectTheme(tId);
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-emerald-400 ring-2 ring-emerald-400/30 bg-black/40'
                          : 'border-white/10 bg-black/20 hover:bg-black/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-1.5">
                          {t.previewColors.map((c, idx) => (
                            <span
                              key={idx}
                              className="w-3 h-3 rounded-full border border-black/40"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                      </div>
                      <p className="text-xs font-bold text-white">{t.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{t.tagline}</p>
                    </button>
                  );
                })}
              </div>

              {/* Final Summary Card */}
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200 space-y-1">
                <p className="font-bold text-emerald-300 flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Anti-Distraction Routine Ready</span>
                </p>
                <p className="text-[11px] text-emerald-200/80">
                  Tasks built: Wake-up (+15), Exercise (+20), Transit Task (+15), Academic Study (+20), Coding (+20), and GATE Prep (+25).
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer Navigation Buttons */}
        <div className="bg-white/5 px-6 py-4 border-t border-white/10 flex items-center justify-between">
          {step > 1 ? (
            <button
              id="onboarding-back-btn"
              type="button"
              onClick={() => {
                playSound('click');
                setStep(step - 1);
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 flex items-center space-x-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step < totalSteps ? (
            <button
              id="onboarding-next-btn"
              type="button"
              onClick={() => {
                playSound('click');
                setStep(step + 1);
              }}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 ${theme.buttonPrimary}`}
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              id="onboarding-finish-btn"
              type="button"
              onClick={handleFinish}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 ${theme.buttonPrimary}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate My Routine</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
