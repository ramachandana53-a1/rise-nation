import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Moon, 
  Sun, 
  Sparkles, 
  Plus, 
  Play, 
  CheckCircle2, 
  ChevronRight, 
  ArrowDown, 
  Zap, 
  AlertCircle,
  GraduationCap,
  Activity,
  Coffee,
  Bus,
  Code,
  Target,
  Pencil
} from 'lucide-react';
import { Task, ThemeId, UserProfile, FlowchartSlot } from '../types';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';
import { 
  generate24HourFlowchartSlots, 
  getCurrentTimeInMinutes,
  minsToTimeInputValue,
  formatDurationDisplay
} from '../utils/timeUtils';

interface ScheduleFlowchartProps {
  tasks: Task[];
  profile: UserProfile;
  currentTheme: ThemeId;
  onToggleTask: (taskId: string) => void;
  onStartFocusOnTask: (task: Task) => void;
  onOpenEditTask: (task: Task) => void;
  onOpenAddTaskAt: (startMins: number, durationMins: number) => void;
}

export const ScheduleFlowchart: React.FC<ScheduleFlowchartProps> = ({
  tasks,
  profile,
  currentTheme,
  onToggleTask,
  onStartFocusOnTask,
  onOpenEditTask,
  onOpenAddTaskAt,
}) => {
  const theme = THEMES[currentTheme];
  const [currentTimeMins, setCurrentTimeMins] = useState<number>(getCurrentTimeInMinutes());

  useEffect(() => {
    const updateTime = () => setCurrentTimeMins(getCurrentTimeInMinutes());
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  const flowchartSlots: FlowchartSlot[] = generate24HourFlowchartSlots(
    tasks,
    profile.wakeUpTime || '04:00',
    profile.sleepTime || '22:00'
  );

  const getSlotCategoryIcon = (category?: string, type?: string) => {
    if (type === 'sleep') return <Moon className="w-4 h-4 text-indigo-400" />;
    if (type === 'free') return <Sparkles className="w-4 h-4 text-slate-400" />;
    
    switch (category) {
      case 'academic': return <GraduationCap className="w-4 h-4 text-blue-400" />;
      case 'health': return <Activity className="w-4 h-4 text-emerald-400" />;
      case 'hobby': return <Sparkles className="w-4 h-4 text-purple-400" />;
      case 'routine': return <Coffee className="w-4 h-4 text-amber-400" />;
      case 'transit': return <Bus className="w-4 h-4 text-cyan-400" />;
      case 'coding': return <Code className="w-4 h-4 text-indigo-400" />;
      case 'gate_prep': return <Target className="w-4 h-4 text-rose-400" />;
      default: return <Clock className="w-4 h-4 text-emerald-400" />;
    }
  };

  const getSlotColorClasses = (slot: FlowchartSlot, isLive: boolean) => {
    if (isLive) {
      return 'border-emerald-400/90 bg-emerald-950/40 shadow-[0_0_20px_rgba(52,211,153,0.25)] ring-2 ring-emerald-400/50';
    }

    if (slot.type === 'sleep') {
      return 'border-indigo-500/30 bg-indigo-950/20 text-indigo-200';
    }

    if (slot.type === 'free') {
      return 'border-dashed border-white/20 bg-white/[0.02] hover:bg-white/[0.05] text-slate-400';
    }

    switch (slot.task?.category) {
      case 'academic':
        return 'border-blue-500/30 bg-blue-950/20 hover:border-blue-500/50';
      case 'health':
        return 'border-emerald-500/30 bg-emerald-950/20 hover:border-emerald-500/50';
      case 'hobby':
        return 'border-purple-500/30 bg-purple-950/20 hover:border-purple-500/50';
      case 'routine':
        return 'border-amber-500/30 bg-amber-950/20 hover:border-amber-500/50';
      case 'transit':
        return 'border-cyan-500/30 bg-cyan-950/20 hover:border-cyan-500/50';
      case 'coding':
        return 'border-indigo-500/30 bg-indigo-950/20 hover:border-indigo-500/50';
      case 'gate_prep':
        return 'border-rose-500/30 bg-rose-950/20 hover:border-rose-500/50';
      default:
        return 'border-white/10 bg-white/5 hover:border-white/20';
    }
  };

  const activeSlot = flowchartSlots.find(s => {
    if (s.startMins <= s.endMins) {
      return currentTimeMins >= s.startMins && currentTimeMins < s.endMins;
    }
    // Overnight slot (crosses midnight)
    return currentTimeMins >= s.startMins || currentTimeMins < s.endMins;
  });

  const calculateRemainingInSlot = (slot: FlowchartSlot): number => {
    if (slot.startMins <= slot.endMins) {
      return Math.max(0, slot.endMins - currentTimeMins);
    }
    // overnight
    if (currentTimeMins >= slot.startMins) {
      return (1440 - currentTimeMins) + slot.endMins;
    }
    return Math.max(0, slot.endMins - currentTimeMins);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Flowchart Header & Live Active Anchor */}
      <div className={`p-5 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
              24-Hour Continuous Routine Flowchart
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              00:00 - 23:59 Timeline
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Complete daily timeline illustrating sleep cycles, routine tasks, and unallocated focus intervals.
          </p>
        </div>

        {/* Live Active Block Pill */}
        {activeSlot && (
          <div className="flex items-center space-x-3 bg-emerald-500/10 border border-emerald-400/40 px-4 py-2.5 rounded-xl shadow-md">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <div className="text-left">
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-400">Live Active Slot</span>
                <span className="text-[10px] text-slate-400 font-mono">({activeSlot.timeDisplay || activeSlot.timeSlotStr})</span>
              </div>
              <p className="text-xs font-bold text-white truncate max-w-[200px]">
                {activeSlot.title}
              </p>
            </div>
            <div className="pl-2 border-l border-emerald-500/20 text-right font-mono">
              <span className="text-xs font-black text-emerald-300">
                {calculateRemainingInSlot(activeSlot)}m
              </span>
              <span className="text-[9px] text-slate-400 block leading-none">left</span>
            </div>
          </div>
        )}
      </div>

      {/* Visual Flowchart Stack */}
      <div className="relative pl-6 sm:pl-10 space-y-3">
        {/* Continuous Center Track Line */}
        <div className="absolute left-2.5 sm:left-4 top-4 bottom-4 w-0.5 bg-gradient-to-b from-indigo-500 via-emerald-500 to-indigo-500/40 rounded-full" />

        {flowchartSlots.map((slot, index) => {
          const isLive = activeSlot?.id === slot.id;
          const isTask = slot.type === 'task' && slot.task;
          const isFree = slot.type === 'free';
          const isSleep = slot.type === 'sleep';

          return (
            <div key={slot.id} className="relative group">
              
              {/* Timeline Node Bead */}
              <div className={`absolute -left-6 sm:-left-10 top-5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                isLive
                  ? 'border-emerald-400 bg-emerald-500 text-black scale-110 shadow-[0_0_10px_rgba(52,211,153,0.8)]'
                  : isSleep
                  ? 'border-indigo-400 bg-indigo-950 text-indigo-400'
                  : isFree
                  ? 'border-slate-600 bg-slate-900 text-slate-500'
                  : slot.task?.completed
                  ? 'border-emerald-500 bg-emerald-950 text-emerald-400'
                  : 'border-white/30 bg-[#0a0d18] text-white'
              }`}>
                {isSleep ? (
                  <Moon className="w-2.5 h-2.5" />
                ) : isFree ? (
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                ) : slot.task?.completed ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </div>

              {/* Slot Card */}
              <div className={`p-4 rounded-2xl border transition-all duration-200 ${getSlotColorClasses(slot, isLive)}`}>
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  
                  {/* Left: Time & Icon & Title */}
                  <div className="flex items-start space-x-3 text-left">
                    <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex-shrink-0 mt-0.5">
                      {getSlotCategoryIcon(slot.task?.category, slot.type)}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-slate-300">
                          {slot.timeDisplay || slot.timeSlotStr}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/10 text-slate-400 font-mono">
                          {formatDurationDisplay(slot.durationMinutes)}
                        </span>

                        {isLive && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 flex items-center space-x-1 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-black animate-ping" />
                            <span>LIVE NOW</span>
                          </span>
                        )}

                        {isSleep && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            Rest & Recovery Cycle
                          </span>
                        )}

                        {isFree && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-500/20 text-slate-300 border border-slate-500/30">
                            Unallocated Focus Opportunity
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        <h3 className={`text-sm font-bold ${
                          isTask && slot.task?.completed ? 'line-through text-slate-400' : 'text-white'
                        }`}>
                          {slot.title}
                        </h3>

                        {isTask && slot.task && (
                          <span className="text-[10px] font-mono text-amber-400 font-bold">
                            +{slot.task.marksWeight} Marks
                          </span>
                        )}
                      </div>

                      {(slot.description || slot.task?.description) && (
                        <p className="text-xs text-slate-400">{slot.description || slot.task?.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Right: Interactive Actions */}
                  <div className="flex items-center space-x-2 flex-shrink-0 self-end sm:self-center">
                    {isFree && (
                      <button
                        type="button"
                        id={`fill-focus-block-${index}`}
                        onClick={() => {
                          if (profile.soundEnabled) playSound('click');
                          onOpenAddTaskAt(slot.startMins, slot.durationMinutes);
                        }}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 border border-emerald-400/30 transition-all flex items-center space-x-1.5 shadow-sm group-hover:scale-105"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Fill Focus Block</span>
                      </button>
                    )}

                    {isTask && slot.task && (
                      <div className="flex items-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (profile.soundEnabled) playSound('click');
                            onStartFocusOnTask(slot.task!);
                          }}
                          className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/15 text-slate-200 hover:text-white border border-white/10 transition-colors flex items-center space-x-1"
                          title="Start Focus Timer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span className="hidden sm:inline">Focus</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (profile.soundEnabled) playSound('click');
                            onOpenEditTask(slot.task!);
                          }}
                          className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white border border-white/10 transition-colors"
                          title="Edit Task Slot"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleTask(slot.task!.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                            slot.task.completed
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-white/10 hover:bg-emerald-500 text-white hover:text-slate-950'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{slot.task.completed ? 'Done' : 'Mark Done'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                </div>

              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
