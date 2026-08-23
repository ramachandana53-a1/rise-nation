import React, { useState } from 'react';
import { 
  Award, 
  Flame, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Smartphone, 
  Share2, 
  Check, 
  Zap, 
  Compass, 
  ShieldAlert,
  HelpCircle,
  ListFilter,
  XCircle,
  Circle,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Activity,
  Code,
  Target,
  Bus,
  Coffee,
  CalendarDays
} from 'lucide-react';
import { DailyReport, ThemeId, Task } from '../types';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';

interface DailyReportCardProps {
  report: DailyReport;
  streak: number;
  currentTheme: ThemeId;
  tasks?: Task[];
  onToggleTask?: (taskId: string) => void;
  onOpenFocusTimer: () => void;
  onOpenDistractionTracker: () => void;
  onOpenCalendar?: () => void;
}

export const DailyReportCard: React.FC<DailyReportCardProps> = ({
  report,
  streak,
  currentTheme,
  tasks = [],
  onToggleTask,
  onOpenFocusTimer,
  onOpenDistractionTracker,
  onOpenCalendar,
}) => {
  const theme = THEMES[currentTheme];
  const [copied, setCopied] = useState(false);
  const [showItemizedList, setShowItemizedList] = useState(true);
  const [taskFilter, setTaskFilter] = useState<'all' | 'completed' | 'missed'>('all');

  const getGradeBadge = (grade: string) => {
    switch (grade) {
      case 'A+':
        return {
          color: 'from-emerald-400 to-teal-300 text-slate-950',
          bgRing: 'ring-emerald-400/40 bg-emerald-500/10',
          desc: 'Elite Focus Master (Top 5%)',
        };
      case 'A':
        return {
          color: 'from-cyan-400 to-blue-400 text-slate-950',
          bgRing: 'ring-cyan-400/40 bg-cyan-500/10',
          desc: 'High-Discipline Achiever',
        };
      case 'B':
        return {
          color: 'from-amber-400 to-yellow-300 text-slate-950',
          bgRing: 'ring-amber-400/40 bg-amber-500/10',
          desc: 'Balanced Growth Zone',
        };
      case 'C':
        return {
          color: 'from-orange-500 to-amber-600 text-slate-950',
          bgRing: 'ring-orange-500/40 bg-orange-500/10',
          desc: 'Distraction Vulnerable',
        };
      default:
        return {
          color: 'from-rose-500 to-red-600 text-white',
          bgRing: 'ring-rose-500/40 bg-rose-500/10',
          desc: 'Reels Zombie Zone (Urgent Reset)',
        };
    }
  };

  const gradeInfo = getGradeBadge(report.grade);
  const productiveHours = (report.productiveMinutes / 60).toFixed(1);
  const distractionHours = (report.distractionMinutes / 60).toFixed(1);

  // Dopamine Balance Ratio: Productive vs Distraction
  const totalTracked = report.productiveMinutes + report.distractionMinutes;
  const productiveRatioPercent = totalTracked > 0 
    ? Math.round((report.productiveMinutes / totalTracked) * 100) 
    : 100;

  const completedTasksList = tasks.filter(t => t.completed);
  const missedTasksList = tasks.filter(t => !t.completed);

  const filteredTasksToDisplay = tasks.filter(t => {
    if (taskFilter === 'completed') return t.completed;
    if (taskFilter === 'missed') return !t.completed;
    return true;
  });

  const handleShare = () => {
    playSound('click');
    const shareText = `🎓 RiseNation Daily Report Card:\n📅 Date: ${report.date}\n🏆 Score: ${report.marksScore}/100 Marks (Grade: ${report.grade})\n⚡ Tasks Completed: ${report.tasksCompleted}/${report.totalTasks}\n⏳ Productive Time: ${productiveHours}h | Distraction: ${distractionHours}h\n🔥 Streak: ${streak} Days\n\nTransform your daily discipline with RiseNation!`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getTaskCategoryIcon = (category: string) => {
    switch (category) {
      case 'academic': return <GraduationCap className="w-3.5 h-3.5 text-blue-400" />;
      case 'health': return <Activity className="w-3.5 h-3.5 text-emerald-400" />;
      case 'coding': return <Code className="w-3.5 h-3.5 text-indigo-400" />;
      case 'gate_prep': return <Target className="w-3.5 h-3.5 text-rose-400" />;
      case 'transit': return <Bus className="w-3.5 h-3.5 text-cyan-400" />;
      default: return <Coffee className="w-3.5 h-3.5 text-amber-400" />;
    }
  };

  return (
    <div className={`w-full rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} p-5 sm:p-7 relative overflow-hidden transition-all shadow-xl space-y-6`}>
      
      {/* Decorative subtle ambient background */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="text-left">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Daily Overview & Report Card</h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time score out of 100: Routine Tasks (+Marks), Deep Work, and Social Media Penalties (-Marks)
          </p>
        </div>

        {/* Share Button & Streak */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {onOpenCalendar ? (
            <button
              id="report-open-calendar-btn"
              onClick={onOpenCalendar}
              className="flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-400 text-xs font-bold transition-all hover:scale-105"
              title="Open Consistency Calendar"
            >
              <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
              <span>{streak} Day Streak</span>
              <CalendarDays className="w-3.5 h-3.5 ml-0.5 text-orange-300" />
            </button>
          ) : (
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold">
              <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
              <span>{streak} Day Streak (1.2x XP)</span>
            </div>
          )}

          <button
            id="share-report-card-btn"
            onClick={handleShare}
            className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center space-x-1.5 transition-colors"
            title="Copy Report Card Summary to Clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Score & Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Left Column: Grade & Radial Marks Gauge (5 cols) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-4 rounded-2xl bg-black/30 border border-white/5 relative">
          
          <div className="relative flex items-center justify-center my-2">
            {/* SVG Circular Progress Gauge */}
            <svg className="w-36 h-36 transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="60"
                stroke="currentColor"
                strokeWidth="10"
                className="text-white/10"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r="60"
                stroke="currentColor"
                strokeWidth="10"
                className={`transition-all duration-700 ${
                  report.marksScore >= 75 ? 'text-emerald-400' : report.marksScore >= 50 ? 'text-amber-400' : 'text-rose-500'
                }`}
                strokeDasharray={2 * Math.PI * 60}
                strokeDashoffset={2 * Math.PI * 60 * (1 - report.marksScore / 100)}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            {/* Center Grade Badge */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className={`text-3xl font-black tracking-tighter bg-gradient-to-br ${gradeInfo.color} px-2.5 py-0.5 rounded-lg shadow-md`}>
                {report.grade}
              </span>
              <div className="mt-1 flex items-baseline space-x-0.5">
                <span className="text-xl font-extrabold text-white font-mono">{report.marksScore}</span>
                <span className="text-[11px] text-slate-400 font-mono">/100</span>
              </div>
            </div>
          </div>

          <div className="text-center mt-2">
            <p className="text-sm font-bold text-white">{report.verdict}</p>
            <p className="text-[11px] text-slate-400">{gradeInfo.desc}</p>
          </div>
        </div>

        {/* Right Column: 4 Essential Stat Blocks (7 cols) */}
        <div className="md:col-span-7 grid grid-cols-2 gap-3 sm:gap-4">
          
          {/* Stat 1: Tasks Completed */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-white/5 border border-white/5 space-y-1 text-left">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium">Routine Tasks</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-xl sm:text-2xl font-black text-white font-mono">{report.tasksCompleted}</span>
              <span className="text-xs text-slate-400 font-mono">/ {report.totalTasks} Done</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
              <div 
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${(report.tasksCompleted / (report.totalTasks || 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* Stat 2: Productive Hours */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-white/5 border border-white/5 space-y-1 text-left">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium">Productive Focus</span>
              <Clock className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-xl sm:text-2xl font-black text-cyan-300 font-mono">{productiveHours}</span>
              <span className="text-xs text-slate-400">Hours</span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {report.focusTimerMinutes > 0 ? `+${report.focusTimerMinutes}m Focus sprints` : 'Routines + Studies'}
            </p>
          </div>

          {/* Stat 3: Instagram / Distraction */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-white/5 border border-white/5 space-y-1 text-left">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium">Reels / Doomscroll</span>
              <Smartphone className={`w-4 h-4 ${report.distractionMinutes > 30 ? 'text-rose-400' : 'text-slate-400'}`} />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className={`text-xl sm:text-2xl font-black font-mono ${
                report.distractionMinutes > 60 ? 'text-rose-400' : report.distractionMinutes > 30 ? 'text-amber-400' : 'text-slate-200'
              }`}>
                {distractionHours}
              </span>
              <span className="text-xs text-slate-400">Hours</span>
            </div>
            <p className="text-[11px] text-rose-300/80 truncate">
              {report.distractionMinutes > 15 ? `-${Math.round(report.distractionMinutes * 0.4)} marks penalty` : 'Zero penalty'}
            </p>
          </div>

          {/* Stat 4: Dopamine Balance Index */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-white/5 border border-white/5 space-y-1 text-left">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium">Dopamine Ratio</span>
              <Zap className="w-4 h-4 text-purple-400" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-xl sm:text-2xl font-black text-purple-300 font-mono">{productiveRatioPercent}%</span>
              <span className="text-xs text-slate-400">Clean Focus</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
              <div 
                className="h-full bg-gradient-to-r from-purple-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${productiveRatioPercent}%` }}
              />
            </div>
          </div>

        </div>

      </div>

      {/* Itemized Tasks Audit Widget: Completed vs Missed Tasks */}
      <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ListFilter className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs sm:text-sm font-bold text-white">Itemized Task Breakdown (Completed vs Missed)</h3>
          </div>
          
          <button
            onClick={() => setShowItemizedList(!showItemizedList)}
            className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-xs flex items-center space-x-1"
          >
            <span>{showItemizedList ? 'Collapse' : 'Expand'}</span>
            {showItemizedList ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showItemizedList && (
          <div className="space-y-3 pt-1">
            {/* Filter Tabs */}
            <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
              <button
                onClick={() => setTaskFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  taskFilter === 'all' ? 'bg-white/20 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                All Tasks ({tasks.length})
              </button>
              <button
                onClick={() => setTaskFilter('completed')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
                  taskFilter === 'completed' ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Completed ({completedTasksList.length})</span>
              </button>
              <button
                onClick={() => setTaskFilter('missed')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
                  taskFilter === 'missed' ? 'bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <XCircle className="w-3 h-3 text-rose-400" />
                <span>Missed / Pending ({missedTasksList.length})</span>
              </button>
            </div>

            {/* List of itemized tasks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {filteredTasksToDisplay.map((t) => (
                <div
                  key={t.id}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-left transition-all ${
                    t.completed
                      ? 'bg-emerald-950/20 border-emerald-500/30'
                      : 'bg-white/5 border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <button
                      onClick={() => onToggleTask && onToggleTask(t.id)}
                      className="flex-shrink-0 text-slate-400 hover:text-emerald-400 transition-colors"
                      title={t.completed ? "Mark pending" : "Mark complete"}
                    >
                      {t.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500" />
                      )}
                    </button>
                    
                    <div className="truncate">
                      <p className={`text-xs font-medium truncate ${t.completed ? 'text-slate-300 line-through' : 'text-white'}`}>
                        {t.title}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {t.timeSlot}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 flex-shrink-0">
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      t.completed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-400'
                    }`}>
                      +{t.marksWeight}m
                    </span>
                  </div>
                </div>
              ))}

              {filteredTasksToDisplay.length === 0 && (
                <div className="col-span-2 text-center py-4 text-xs text-slate-500">
                  No tasks found in this filter view.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Feedback Diagnosis Box & Quick Actions */}
      <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        <div className="flex items-start space-x-3 text-left">
          <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex-shrink-0 mt-0.5">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-200">Daily Anti-Distraction Diagnosis</p>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{report.feedbackTip}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <button
            id="report-open-timer-btn"
            onClick={onOpenFocusTimer}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 ${theme.buttonPrimary}`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>+25m Focus Sprint</span>
          </button>
          
          <button
            id="report-open-distraction-btn"
            onClick={onOpenDistractionTracker}
            className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 flex items-center justify-center space-x-1.5 transition-colors"
          >
            <Smartphone className="w-3.5 h-3.5 text-slate-400" />
            <span>Audit Reels</span>
          </button>
        </div>

      </div>

    </div>
  );
};
