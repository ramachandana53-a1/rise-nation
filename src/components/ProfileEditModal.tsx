import React, { useState, useRef } from 'react';
import { 
  User, 
  Clock, 
  GraduationCap, 
  Sparkles, 
  X, 
  Check, 
  RefreshCw, 
  Sun,
  Moon,
  Bus,
  Code,
  Target,
  Bell,
  Volume2,
  Activity,
  Upload,
  Camera,
  Palette,
  RotateCcw,
  BellRing,
  VolumeX,
  Image as ImageIcon
} from 'lucide-react';
import { UserProfile, ThemeId } from '../types';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';
import { useFocus } from '../context/FocusContext';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile, regenerateSchedule: boolean) => void;
  currentTheme: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
}

const PRESET_AVATARS = [
  { id: 'avatar-1', label: 'Tech Scholar', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80' },
  { id: 'avatar-2', label: 'Zen Yogi', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80' },
  { id: 'avatar-3', label: 'Cyber Coder', url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80' },
  { id: 'avatar-4', label: 'GATE Titan', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80' },
  { id: 'avatar-5', label: 'Creative Builder', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80' },
  { id: 'avatar-6', label: 'Deep Focus', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80' },
];

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  isOpen,
  onClose,
  profile,
  onUpdateProfile,
  currentTheme,
  onSelectTheme,
}) => {
  const { 
    testAlarmSound, 
    requestNotifications, 
    notificationPermission, 
    isNotificationAllowed,
    resetAllUserData 
  } = useFocus();
  const theme = THEMES[currentTheme];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'profile' | 'routine' | 'appearance'>('profile');
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age);
  const [monikerGoal, setMonikerGoal] = useState(profile.monikerGoal || 'Software Engineer & Aspirant');
  const [avatar, setAvatar] = useState(profile.avatar);
  const [uploadError, setUploadError] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  
  const [wakeUpTime, setWakeUpTime] = useState(profile.wakeUpTime || '04:00');
  const [alarmPreference, setAlarmPreference] = useState(profile.alarmPreference || 'zen-chime');
  const [exerciseDuration, setExerciseDuration] = useState(profile.exerciseDuration || 45);
  const [exerciseType, setExerciseType] = useState(profile.exerciseType || 'Morning Yoga & Pranayama');
  const [commuteStartTime, setCommuteStartTime] = useState(profile.commuteStartTime || '07:30');
  const [commuteEndTime, setCommuteEndTime] = useState(profile.commuteEndTime || '08:15');
  const [commuteTask, setCommuteTask] = useState(profile.commuteTask || 'GATE Formula Flashcards & Tech Podcast');
  const [collegeStartTime, setCollegeStartTime] = useState(profile.collegeStartTime || '08:30');
  const [collegeEndTime, setCollegeEndTime] = useState(profile.collegeEndTime || '16:00');
  const [eveningAcademicHours, setEveningAcademicHours] = useState(profile.eveningAcademicHours || 1);
  const [eveningCodingHours, setEveningCodingHours] = useState(profile.eveningCodingHours || 1);
  const [eveningGatePrepHours, setEveningGatePrepHours] = useState(profile.eveningGatePrepHours || 1);
  const [dinnerBreakMinutes, setDinnerBreakMinutes] = useState(profile.dinnerBreakMinutes || 45);
  const [sleepTime, setSleepTime] = useState(profile.sleepTime || '22:00');
  const [regenerate, setRegenerate] = useState(true);

  if (!isOpen) return null;

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size should be under 5MB.');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setAvatar(e.target.result as string);
        if (profile.soundEnabled) playSound('click');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('success');
    const updated: UserProfile = {
      ...profile,
      name: name.trim() || 'Focus Student',
      age: Number(age) || 20,
      monikerGoal: monikerGoal.trim(),
      avatar,
      wakeUpTime,
      alarmPreference,
      exerciseDuration: Number(exerciseDuration) || 45,
      exerciseType,
      commuteStartTime,
      commuteEndTime,
      commuteTask: commuteTask.trim() || 'Engineering Podcast & Review',
      collegeStartTime,
      collegeEndTime,
      eveningAcademicHours: Number(eveningAcademicHours) || 1,
      eveningCodingHours: Number(eveningCodingHours) || 1,
      eveningGatePrepHours: Number(eveningGatePrepHours) || 1,
      dinnerBreakMinutes: Number(dinnerBreakMinutes) || 45,
      sleepTime,
    };
    onUpdateProfile(updated, regenerate);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className={`w-full max-w-2xl rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} p-6 sm:p-8 space-y-5 shadow-2xl relative animate-in fade-in duration-150 text-left my-6`}>
        
        <button
          id="close-profile-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-2 border-b border-white/10 pb-3">
          <User className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Student Profile & Habit Settings</h2>
        </div>

        {/* Tab Navigation inside Modal */}
        <div className="flex items-center space-x-2 bg-black/30 p-1 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'profile' ? 'bg-white/20 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Profile Picture & Name
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('routine')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'routine' ? 'bg-white/20 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Schedule & College Hours
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('appearance')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'appearance' ? 'bg-white/20 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Themes & Aesthetic
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* TAB 1: Profile Picture & Name Editing */}
          {activeTab === 'profile' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              
              {/* Avatar Upload & Selector */}
              <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-3">
                <label className="block text-xs font-bold text-slate-200">
                  Profile Picture / Avatar
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative group">
                    <img
                      src={avatar}
                      alt={name}
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-400/60 shadow-lg"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[10px] text-white font-medium"
                    >
                      <Camera className="w-4 h-4 mb-1 text-emerald-400" />
                      <span>Change</span>
                    </button>
                  </div>

                  {/* Drag & Drop or Browse Box */}
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 w-full border-2 border-dashed border-white/15 hover:border-emerald-400/50 rounded-xl p-3.5 text-center cursor-pointer transition-colors bg-white/5 hover:bg-white/10"
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <Upload className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                    <p className="text-xs font-bold text-white">
                      Upload Custom Picture
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Drag and drop image here, or click to browse (PNG, JPG, WebP)
                    </p>
                  </div>
                </div>

                {uploadError && (
                  <p className="text-xs text-rose-400 font-semibold">{uploadError}</p>
                )}

                {/* Preset Avatars */}
                <div className="pt-2">
                  <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                    Or select an avatar preset:
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {PRESET_AVATARS.map((p) => {
                      const isSel = avatar === p.url;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            if (profile.soundEnabled) playSound('click');
                            setAvatar(p.url);
                          }}
                          className={`p-1 rounded-xl border transition-all text-center flex flex-col items-center ${
                            isSel
                              ? 'border-emerald-400 ring-2 ring-emerald-400/40 bg-emerald-500/20'
                              : 'border-white/10 bg-white/5 hover:bg-white/10'
                          }`}
                        >
                          <img
                            src={p.url}
                            alt={p.label}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <span className="text-[9px] text-slate-300 mt-1 truncate max-w-[50px]">
                            {p.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Name & Primary Goal Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                  <input
                    id="edit-profile-name-input"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Age</label>
                  <input
                    type="number"
                    min={14}
                    max={35}
                    value={age}
                    onChange={(e) => setAge(parseInt(e.target.value, 10) || 20)}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Moniker / Goal Track</label>
                  <input
                    type="text"
                    value={monikerGoal}
                    onChange={(e) => setMonikerGoal(e.target.value)}
                    placeholder="e.g. Software Engineer & Aspirant"
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: Schedule & Routine Calibration */}
          {activeTab === 'routine' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              
              {/* Morning Wake Up & Exercise */}
              <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 space-y-3">
                <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400">
                  <Sun className="w-4 h-4" />
                  <span>Morning Wake-Up & Exercise Routine</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">Wake-Up Time (+15 Marks)</label>
                    <input
                      type="time"
                      value={wakeUpTime}
                      onChange={(e) => setWakeUpTime(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-emerald-400 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[10px] text-slate-300">Alarm Tone Preset</label>
                      <button
                        type="button"
                        onClick={() => playSound(alarmPreference)}
                        className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Test Alarm</span>
                      </button>
                    </div>
                    <select
                      value={alarmPreference}
                      onChange={(e) => setAlarmPreference(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                    >
                      <option value="zen-chime">Zen Chime (528Hz)</option>
                      <option value="digital-beep">Digital Beep</option>
                      <option value="morning-bell">Gentle Morning Bell</option>
                      <option value="energetic-siren">Energetic Siren</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">Exercise Duration</label>
                    <select
                      value={exerciseDuration}
                      onChange={(e) => setExerciseDuration(parseInt(e.target.value, 10))}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                    >
                      <option value={15}>15 Minutes</option>
                      <option value={30}>30 Minutes</option>
                      <option value={45}>45 Minutes</option>
                      <option value={60}>60 Minutes</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Real Browser Notifications Integration Block */}
              <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <BellRing className="w-4 h-4 text-emerald-400" />
                    <div>
                      <p className="text-xs font-bold text-white">Browser Alarm & Schedule Notifications</p>
                      <p className="text-[10px] text-slate-400">
                        Status: <span className="font-semibold text-emerald-300 capitalize">{isNotificationAllowed || notificationPermission === 'granted' ? 'Active (Granted)' : notificationPermission}</span>
                      </p>
                    </div>
                  </div>
                  {(!isNotificationAllowed && notificationPermission !== 'granted') ? (
                    <button
                      type="button"
                      onClick={requestNotifications}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow"
                    >
                      Enable Alerts
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      ✓ Active
                    </span>
                  )}
                </div>
              </div>

              {/* Commute & Transit Task */}
              <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 space-y-3">
                <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400">
                  <Bus className="w-4 h-4" />
                  <span>Bus Commute & Transit Task (+15 Marks)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">Commute Start</label>
                    <input
                      type="time"
                      value={commuteStartTime}
                      onChange={(e) => setCommuteStartTime(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">Reach Campus</label>
                    <input
                      type="time"
                      value={commuteEndTime}
                      onChange={(e) => setCommuteEndTime(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">Assigned Transit Task</label>
                    <input
                      type="text"
                      value={commuteTask}
                      onChange={(e) => setCommuteTask(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* College Timings & Evening Study Slots */}
              <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 space-y-3">
                <div className="flex items-center space-x-2 text-xs font-bold text-blue-400">
                  <GraduationCap className="w-4 h-4" />
                  <span>College Timings & Post-College Study Hours</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">College Start</label>
                    <input
                      type="time"
                      value={collegeStartTime}
                      onChange={(e) => setCollegeStartTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">College End</label>
                    <input
                      type="time"
                      value={collegeEndTime}
                      onChange={(e) => setCollegeEndTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">Academic Study (+20m)</label>
                    <input
                      type="number"
                      step={0.5}
                      min={0.5}
                      max={3}
                      value={eveningAcademicHours}
                      onChange={(e) => setEveningAcademicHours(parseFloat(e.target.value) || 1)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">Coding (+20m)</label>
                    <input
                      type="number"
                      step={0.5}
                      min={0.5}
                      max={3}
                      value={eveningCodingHours}
                      onChange={(e) => setEveningCodingHours(parseFloat(e.target.value) || 1)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">GATE Prep (+25m)</label>
                    <input
                      type="number"
                      step={0.5}
                      min={0.5}
                      max={3}
                      value={eveningGatePrepHours}
                      onChange={(e) => setEveningGatePrepHours(parseFloat(e.target.value) || 1)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-300 mb-1">Bedtime (Sleep Time)</label>
                    <input
                      type="time"
                      value={sleepTime}
                      onChange={(e) => setSleepTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-purple-500/40 text-xs text-purple-300 font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Re-generate Schedule Option */}
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 text-purple-400" />
                  <div>
                    <p className="text-xs font-bold text-white">Re-generate Daily Routine Timeline</p>
                    <p className="text-[10px] text-slate-400">Re-synthesizes timeline slots according to above timings</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={regenerate}
                  onChange={(e) => setRegenerate(e.target.checked)}
                  className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                />
              </div>

            </div>
          )}

          {/* TAB 3: Appearance & Themes */}
          {activeTab === 'appearance' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
                  <Palette className="w-4 h-4 text-emerald-400" />
                  <span>Choose App Theme</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Select your daily color palette to maintain focus and reduce eye strain.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {(['minimal-dark', 'cyberpunk', 'forest-focus', 'sunset-warmth'] as ThemeId[]).map((tId) => {
                  const t = THEMES[tId];
                  const isSelected = currentTheme === tId;
                  return (
                    <button
                      key={tId}
                      type="button"
                      onClick={() => {
                        playSound('click');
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
            </div>
          )}

          {/* Footer actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/10">
            <div>
              {!showResetConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center space-x-1 font-medium transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Progress (Start Fresh with 0 XP & 0 Streak)</span>
                </button>
              ) : (
                <div className="flex items-center space-x-2 bg-rose-950/60 border border-rose-500/50 p-2 rounded-xl">
                  <span className="text-[11px] text-rose-200 font-semibold">Clear all data and start fresh?</span>
                  <button
                    type="button"
                    onClick={() => {
                      resetAllUserData();
                      setShowResetConfirm(false);
                      onClose();
                    }}
                    className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(false)}
                    className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[11px]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/5"
              >
                Cancel
              </button>
              <button
                id="save-profile-btn"
                type="submit"
                className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 ${theme.buttonPrimary}`}
              >
                <Check className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
