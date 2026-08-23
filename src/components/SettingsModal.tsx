import React, { useState } from 'react';
import { 
  Settings, 
  X, 
  Bell, 
  Volume2, 
  VolumeX, 
  BellRing, 
  Check, 
  Play, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  RotateCcw,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { UserProfile, ThemeId, AlarmSoundId } from '../types';
import { THEMES } from '../utils/theme';
import { playSound, ALARM_SOUND_PRESETS } from '../utils/audio';
import { useFocus } from '../context/FocusContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeId;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
}) => {
  const { 
    profile, 
    updateProfile, 
    requestNotifications, 
    notificationPermission, 
    isNotificationAllowed,
    testAlarmSound,
    dismissAlarm
  } = useFocus();

  const theme = THEMES[currentTheme];
  
  const [masterAlarmEnabled, setMasterAlarmEnabled] = useState<boolean>(
    profile.alarmMasterEnabled !== false
  );
  const [selectedSound, setSelectedSound] = useState<AlarmSoundId>(
    profile.alarmPreference || 'zen-chime'
  );
  const [previewingSound, setPreviewingSound] = useState<AlarmSoundId | null>(null);

  if (!isOpen) return null;

  const handleTestSound = (soundId: AlarmSoundId) => {
    setPreviewingSound(soundId);
    playSound(soundId);
    setTimeout(() => {
      setPreviewingSound(null);
    }, 1500);
  };

  const handleSave = () => {
    const updated: UserProfile = {
      ...profile,
      alarmMasterEnabled: masterAlarmEnabled,
      alarmPreference: selectedSound,
    };
    updateProfile(updated, false);
    if (profile.soundEnabled) playSound('success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className={`w-full max-w-lg rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} p-6 space-y-5 shadow-2xl relative animate-in fade-in duration-150 text-left my-6`}>
        
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Alarm & Audio Settings</h2>
              <p className="text-xs text-slate-400">Configure real-time alarms, browser alerts, and sound presets</p>
            </div>
          </div>
          <button
            id="close-settings-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          
          {/* 1. Master Alarm Switch */}
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center space-x-2">
                <Bell className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">Master Real-Time Alarm Switch</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Trigger audio rings and screen banners whenever scheduled routine tasks start.
              </p>
            </div>

            <button
              id="master-alarm-toggle"
              type="button"
              onClick={() => {
                const nextVal = !masterAlarmEnabled;
                setMasterAlarmEnabled(nextVal);
                if (profile.soundEnabled) playSound('click');
              }}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                masterAlarmEnabled ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  masterAlarmEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* 2. Alarm Sound Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-200">
              Selectable Alarm Sound Presets
            </label>
            
            <div className="grid grid-cols-1 gap-2">
              {ALARM_SOUND_PRESETS.map((preset) => {
                const isSelected = selectedSound === preset.id;
                const isPlaying = previewingSound === preset.id;

                return (
                  <div
                    key={preset.id}
                    className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-500/15 text-white shadow-md'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSound(preset.id);
                        if (profile.soundEnabled) playSound('click');
                      }}
                      className="flex-1 text-left flex items-start space-x-2.5"
                    >
                      <div className={`w-4 h-4 rounded-full border mt-0.5 flex items-center justify-center ${
                        isSelected ? 'border-emerald-400 bg-emerald-400' : 'border-slate-500'
                      }`}>
                        {isSelected && <Check className="w-2.5 h-2.5 text-black stroke-[3]" />}
                      </div>
                      <div>
                        <span className="text-xs font-bold block">{preset.name}</span>
                        <span className="text-[10px] text-slate-400">{preset.desc}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      id={`test-sound-btn-${preset.id}`}
                      onClick={() => handleTestSound(preset.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                        isPlaying 
                          ? 'bg-emerald-400 text-slate-950 font-bold scale-105 shadow' 
                          : 'bg-white/10 hover:bg-white/20 text-slate-200 hover:text-emerald-300'
                      }`}
                      title="Preview preset tone"
                    >
                      {isPlaying ? (
                        <>
                          <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                          <span>Playing...</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 fill-current" />
                          <span>Test Sound</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Browser Push & Notification Permission */}
          <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <BellRing className="w-4 h-4 text-emerald-400" />
                <div>
                  <p className="text-xs font-bold text-white">Browser Real-Time Notifications</p>
                  <p className="text-[10px] text-slate-400">
                    Status: <span className="font-semibold text-emerald-300 capitalize">{isNotificationAllowed || notificationPermission === 'granted' ? 'Active (Granted)' : notificationPermission}</span>
                  </p>
                </div>
              </div>

              {(!isNotificationAllowed && notificationPermission !== 'granted') ? (
                <button
                  type="button"
                  id="enable-browser-alerts-btn"
                  onClick={requestNotifications}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow transition-colors"
                >
                  Enable Alerts
                </button>
              ) : (
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Allowed</span>
                </span>
              )}
            </div>
          </div>

        </div>

        {/* Action Footer */}
        <div className="flex items-center justify-end space-x-3 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            id="save-settings-btn"
            onClick={handleSave}
            className={`px-5 py-2 rounded-xl text-xs font-bold ${theme.buttonPrimary} shadow-lg transition-transform active:scale-95 flex items-center space-x-1.5`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save Settings</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default SettingsModal;
