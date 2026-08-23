import { AlarmSoundId } from '../types';

// Safe Web Audio API synthesizer for tactile UI feedback & alarms
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export type SoundEffectType = 
  | 'success' 
  | 'xp' 
  | 'timer-complete' 
  | 'warning' 
  | 'click' 
  | 'reels-penalty' 
  | 'alarm-test' 
  | AlarmSoundId;

export function playSound(type: SoundEffectType) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'success') {
      // Pleasant dual chime (C5 -> G5 -> C6)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.12, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.3);
      });
    } else if (type === 'xp') {
      // Ascending arpeggio
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.1, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.25);
      });
    } else if (type === 'zen-chime' || type === 'zen-bell' || type === 'timer-complete') {
      // 1. DEFAULT ZEN CHIME: 528Hz Solfeggio + 1056Hz harmonic with rich exponential decay
      [528, 1056, 1584].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        const initialVolume = idx === 0 ? 0.28 : 0.08 / (idx + 1);
        gain.gain.setValueAtTime(initialVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.2);
      });
    } else if (type === 'digital-beep') {
      // 2. DIGITAL BEEP: Crisp, modern digital watch double-burst
      [0, 0.12, 0.24].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1200, now + offset);
        gain.gain.setValueAtTime(0.12, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.08);
      });
    } else if (type === 'morning-bell' || type === 'gentle-birds') {
      // 3. GENTLE MORNING BELL: Warm resonant church tubular chime triad (D5 -> F#5 -> A5)
      const triad = [587.33, 739.99, 880, 1174.66];
      triad.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.15, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 1.8);
      });
    } else if (type === 'energetic-siren' || type === 'military-bugle' || type === 'alarm-test') {
      // 4. ENERGETIC SIREN: Fast wake-up rising siren sweeps (A4 -> E5 -> A5 -> E6)
      const pitches = [440, 659.25, 880, 1318.5];
      pitches.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + idx * 0.1);
        osc.frequency.exponentialRampToValueAtTime(f * 1.25, now + idx * 0.1 + 0.12);
        gain.gain.setValueAtTime(0.16, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.18);
      });
    } else if (type === 'synth-pulse') {
      // Modern electronic rhythm
      for (let i = 0; i < 4; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, now + i * 0.1);
        gain.gain.setValueAtTime(0.08, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.08);
      }
    } else if (type === 'warning' || type === 'reels-penalty') {
      // Low dual buzzer
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.setValueAtTime(130, now + 0.1);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch {
    // Audio contexts might be blocked before first user gesture
  }
}

let activeAlarmInterval: ReturnType<typeof setInterval> | null = null;

/**
 * Starts repeated alarm sound loop until explicitly stopped
 */
export function startAlarmLoop(type: AlarmSoundId = 'zen-chime') {
  stopAlarmLoop();
  playSound(type);
  activeAlarmInterval = setInterval(() => {
    playSound(type);
  }, 2200);
}

/**
 * Stops any ongoing alarm sound loop
 */
export function stopAlarmLoop() {
  if (activeAlarmInterval) {
    clearInterval(activeAlarmInterval);
    activeAlarmInterval = null;
  }
}

export const ALARM_SOUND_PRESETS: { id: AlarmSoundId; name: string; desc: string; icon: string }[] = [
  {
    id: 'zen-chime',
    name: 'Default Zen Chime',
    desc: '528Hz Solfeggio harmonic chime for calm, centered awakening',
    icon: 'Sparkles',
  },
  {
    id: 'digital-beep',
    name: 'Digital Beep',
    desc: 'Crisp, high-tempo digital pulse for instant sharp alertness',
    icon: 'Zap',
  },
  {
    id: 'morning-bell',
    name: 'Gentle Morning Bell',
    desc: 'Resonant harmonic acoustic bell chords for smooth dopamine rise',
    icon: 'Sun',
  },
  {
    id: 'energetic-siren',
    name: 'Energetic Siren',
    desc: 'Dynamic ascending fanfare sweep for zero snooze hesitation',
    icon: 'Flame',
  },
];


