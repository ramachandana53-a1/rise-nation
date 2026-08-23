import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  X, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  CheckCircle2, 
  Zap, 
  Headphones 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Task, ThemeId } from '../types';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';

interface FocusTimerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTask?: Task | null;
  onSessionCompleted: (minutes: number) => void;
  currentTheme: ThemeId;
  soundEnabled: boolean;
}

export const FocusTimer: React.FC<FocusTimerProps> = ({
  isOpen,
  onClose,
  activeTask,
  onSessionCompleted,
  currentTheme,
  soundEnabled,
}) => {
  const theme = THEMES[currentTheme];

  const [mode, setMode] = useState<'25' | '50' | '5'>('25');
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [ambientSound, setAmbientSound] = useState<'none' | 'whitenoise' | 'binaural'>('none');

  // Ambient sound synthesizer ref
  const audioContextRef = useRef<AudioContext | null>(null);
  const ambientNodeRef = useRef<{ source: AudioNode; gain: GainNode } | null>(null);

  // Set initial duration when mode changes
  const switchMode = (m: '25' | '50' | '5') => {
    playSound('click');
    setMode(m);
    const secs = parseInt(m, 10) * 60;
    setTotalSeconds(secs);
    setSecondsLeft(secs);
    setIsRunning(false);
  };

  // Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            if (soundEnabled) playSound('timer-complete');
            try {
              confetti({
                particleCount: 60,
                spread: 70,
                origin: { y: 0.6 },
              });
            } catch {
              // ignore
            }
            const completedMins = Math.round(totalSeconds / 60);
            onSessionCompleted(completedMins);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, secondsLeft, totalSeconds, soundEnabled, onSessionCompleted]);

  // Ambient sound generator via Web Audio API
  useEffect(() => {
    if (!isOpen || ambientSound === 'none') {
      if (ambientNodeRef.current) {
        try {
          ambientNodeRef.current.gain.gain.setValueAtTime(0, audioContextRef.current?.currentTime || 0);
        } catch {
          // ignore
        }
      }
      return;
    }

    try {
      if (!audioContextRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioContextRef.current = new AudioCtx();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      if (ambientSound === 'binaural') {
        // 40Hz Gamma Focus frequency modulation
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(210, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        ambientNodeRef.current = { source: osc, gain };
      } else if (ambientSound === 'whitenoise') {
        // Soft white noise buffer
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.015, ctx.currentTime);
        whiteNoise.connect(gain);
        gain.connect(ctx.destination);
        whiteNoise.start();
        ambientNodeRef.current = { source: whiteNoise, gain };
      }
    } catch {
      // ignore
    }

    return () => {
      if (ambientNodeRef.current) {
        try {
          (ambientNodeRef.current.source as AudioScheduledSourceNode).stop();
        } catch {
          // ignore
        }
      }
    };
  }, [ambientSound, isOpen]);

  if (!isOpen) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const progressPercent = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  const togglePlay = () => {
    playSound('click');
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    playSound('click');
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className={`w-full max-w-md rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} p-6 sm:p-8 space-y-6 shadow-2xl relative animate-in fade-in duration-200`}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-bold mb-1">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>Deep Work Sprint</span>
          </div>
          <h2 className="text-xl font-bold text-white">Pomodoro Focus Timer</h2>
          {activeTask ? (
            <p className="text-xs text-emerald-400 font-semibold truncate max-w-xs mx-auto">
              Focusing on: {activeTask.title}
            </p>
          ) : (
            <p className="text-xs text-slate-400">Zero phone distractions • Laser attention</p>
          )}
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-3 gap-2 bg-black/30 p-1.5 rounded-xl border border-white/5">
          <button
            onClick={() => switchMode('25')}
            className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
              mode === '25' ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            25m Focus
          </button>
          <button
            onClick={() => switchMode('50')}
            className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
              mode === '50' ? 'bg-purple-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            50m Deep Sprint
          </button>
          <button
            onClick={() => switchMode('5')}
            className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
              mode === '5' ? 'bg-emerald-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            5m Reset
          </button>
        </div>

        {/* Circular Countdown Gauge */}
        <div className="relative flex items-center justify-center my-4">
          <svg className="w-48 h-48 transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="80"
              stroke="currentColor"
              strokeWidth="8"
              className="text-white/10"
              fill="transparent"
            />
            <circle
              cx="96"
              cy="96"
              r="80"
              stroke="currentColor"
              strokeWidth="8"
              className="text-cyan-400 transition-all duration-300"
              strokeDasharray={2 * Math.PI * 80}
              strokeDashoffset={2 * Math.PI * 80 * (1 - secondsLeft / totalSeconds)}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-4xl font-black text-white font-mono tracking-tighter">
              {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
            </span>
            <span className="text-[11px] text-slate-400 font-semibold mt-1 uppercase tracking-wider">
              {isRunning ? 'Session Active' : secondsLeft === 0 ? 'Completed!' : 'Ready'}
            </span>
          </div>
        </div>

        {/* Ambient Sound Toggles */}
        <div className="p-3 rounded-xl bg-black/30 border border-white/5 space-y-1.5 text-left">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center space-x-1 font-semibold text-slate-300">
              <Headphones className="w-3.5 h-3.5 text-purple-400" />
              <span>Ambient Study Audio</span>
            </span>
            <span className="text-[10px] uppercase font-mono">{ambientSound}</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <button
              onClick={() => setAmbientSound('none')}
              className={`py-1 rounded text-[11px] font-semibold ${
                ambientSound === 'none' ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              Silent
            </button>
            <button
              onClick={() => setAmbientSound('whitenoise')}
              className={`py-1 rounded text-[11px] font-semibold ${
                ambientSound === 'whitenoise' ? 'bg-purple-500/30 text-purple-300 border border-purple-500/40' : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              White Noise
            </button>
            <button
              onClick={() => setAmbientSound('binaural')}
              className={`py-1 rounded text-[11px] font-semibold ${
                ambientSound === 'binaural' ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/40' : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              40Hz Binaural
            </button>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-center space-x-3 pt-2">
          <button
            onClick={handleReset}
            className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white"
            title="Reset Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={togglePlay}
            className={`px-8 py-3 rounded-xl text-sm font-bold flex items-center space-x-2 ${theme.buttonPrimary}`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>{secondsLeft === totalSeconds ? 'Start Sprint' : 'Resume'}</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
