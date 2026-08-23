import React from 'react';
import { 
  BarChart, 
  Bar, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend, 
  PieChart, 
  Pie, 
  Cell,
  ReferenceLine
} from 'recharts';
import { 
  TrendingUp, 
  Clock, 
  Zap, 
  Flame, 
  Smartphone, 
  Award,
  Sparkles,
  Layers
} from 'lucide-react';
import { ThemeId, DailyReport, Task } from '../types';
import { INITIAL_WEEK_TREND } from '../utils/defaultData';
import { THEMES } from '../utils/theme';

interface AnalyticsChartsProps {
  currentTheme: ThemeId;
  dailyReport: DailyReport;
  tasks: Task[];
  totalXp: number;
  streak: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  academic: '#3b82f6',
  health: '#10b981',
  hobby: '#a855f7',
  routine: '#f59e0b',
};

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  currentTheme,
  dailyReport,
  tasks,
  totalXp,
  streak,
}) => {
  const theme = THEMES[currentTheme];

  // Dynamic 7-day trend combining preset history with today's live report
  const dynamicWeekTrend = INITIAL_WEEK_TREND.map(item => {
    if (item.day === 'Today') {
      return {
        ...item,
        productiveHours: Number((dailyReport.productiveMinutes / 60).toFixed(1)),
        distractionHours: Number((dailyReport.distractionMinutes / 60).toFixed(1)),
        marks: dailyReport.marksScore,
      };
    }
    return item;
  });

  // Calculate category distribution minutes
  const categoryMinutes: Record<string, number> = {
    academic: 0,
    health: 0,
    hobby: 0,
    routine: 0,
  };

  tasks.forEach(t => {
    categoryMinutes[t.category] = (categoryMinutes[t.category] || 0) + t.durationMinutes;
  });

  const categoryPieData = Object.keys(categoryMinutes).map(cat => ({
    name: cat.charAt(0).toUpperCase() + cat.slice(1),
    value: categoryMinutes[cat],
    color: CATEGORY_COLORS[cat] || '#94a3b8',
  }));

  return (
    <div className="space-y-6">
      
      {/* 4 Summary Stat Mini Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        
        <div className={`p-4 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-md text-left`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total XP</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white font-mono mt-1">
            {totalXp}
          </div>
          <p className="text-[11px] text-purple-300">Cumulative Focus</p>
        </div>

        <div className={`p-4 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-md text-left`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Discipline Streak</span>
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-orange-400 font-mono mt-1">
            {streak} Days
          </div>
          <p className="text-[11px] text-slate-400">Continuous Growth</p>
        </div>

        <div className={`p-4 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-md text-left`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Productive Time</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-400 font-mono mt-1">
            {(dailyReport.productiveMinutes / 60).toFixed(1)}h
          </div>
          <p className="text-[11px] text-slate-400">Today's Focus</p>
        </div>

        <div className={`p-4 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-md text-left`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Reels Penalty</span>
            <Smartphone className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-rose-400 font-mono mt-1">
            {(dailyReport.distractionMinutes / 60).toFixed(1)}h
          </div>
          <p className="text-[11px] text-rose-400/80">-{Math.round(dailyReport.distractionMinutes * 0.45)} marks</p>
        </div>

      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart 1: Productive vs Distraction Hours Area Trend (7 cols) */}
        <div className={`lg:col-span-7 p-5 sm:p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl space-y-4 text-left`}>
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">7-Day Focus vs. Distraction Hours</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">Hours / Day</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dynamicWeekTrend} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="prodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="distractGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} tickFormatter={(v) => `${v}h`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px', fontSize: '12px' }}
                  formatter={(val: number) => [`${val} Hours`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="productiveHours"
                  name="Productive Study & Routine"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#prodGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="distractionHours"
                  name="Social Media / Reels"
                  stroke="#ef4444"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#distractGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Daily Marks Score Bar Chart (5 cols) */}
        <div className={`lg:col-span-5 p-5 sm:p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl space-y-4 text-left`}>
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <Award className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Daily Marks Score (0-100)</h3>
            </div>
            <span className="text-xs font-mono text-emerald-400">Target: 75+ (Grade A)</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dynamicWeekTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px', fontSize: '12px' }}
                  formatter={(val: number) => [`${val} Marks`, 'Score']}
                />
                <ReferenceLine y={75} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'Grade A', fill: '#10b981', fontSize: 10 }} />
                <Bar dataKey="marks" radius={[6, 6, 0, 0]} barSize={24} name="Marks Scored">
                  {dynamicWeekTrend.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.marks >= 75 ? '#10b981' : entry.marks >= 55 ? '#f59e0b' : '#ef4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Routine Category Allocation Donut */}
      <div className={`p-5 sm:p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center text-left`}>
        <div className="md:col-span-5 space-y-2">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Daily Routine Allocation</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your schedule balances rigorous academic hours with physical wellness, personal passions, and recovery slots.
          </p>
          <div className="pt-2 grid grid-cols-2 gap-2">
            {categoryPieData.map((cat, idx) => (
              <div key={idx} className="p-2 rounded-xl bg-white/5 border border-white/5 text-xs">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-300 font-medium">{cat.name}</span>
                </div>
                <span className="font-mono text-white font-bold ml-4">{cat.value} mins</span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-7 h-52 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryPieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
              >
                {categoryPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px', fontSize: '12px' }}
                formatter={(val: number) => [`${val} Minutes`, 'Allocated']}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
