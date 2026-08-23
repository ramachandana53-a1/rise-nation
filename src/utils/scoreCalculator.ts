import { Task, DistractionLogItem, DailyReport } from '../types';

export function calculateDailyMarks(
  tasks: Task[],
  distractionLogs: DistractionLogItem[],
  focusTimerMinutes: number = 0
): DailyReport {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed);
  const tasksCompleted = completedTasks.length;

  // 1. Calculate productive minutes and base task score
  let productiveMinutes = 0;
  let rawTaskMarks = 0;
  let xpEarned = 0;

  completedTasks.forEach(task => {
    productiveMinutes += task.durationMinutes;
    rawTaskMarks += task.marksWeight;
    xpEarned += task.xp;
  });

  // Focus timer extra minutes
  productiveMinutes += focusTimerMinutes;
  const focusBonusMarks = Math.min(20, Math.floor(focusTimerMinutes / 10) * 3);
  xpEarned += Math.floor(focusTimerMinutes * 2);

  // Total possible task weight
  const totalPossibleTaskMarks = tasks.reduce((acc, t) => acc + t.marksWeight, 0) || 100;
  // Normalized base score out of 85
  const normalizedTaskScore = Math.min(85, (rawTaskMarks / totalPossibleTaskMarks) * 85);

  // 2. Calculate Distraction Time & Penalty:
  // Subtracted marks for every 30 minutes spent scrolling reels (~10 marks deducted per 30 mins)
  const totalDistractionMinutes = distractionLogs.reduce((acc, log) => acc + log.minutes, 0);

  let distractionPenalty = 0;
  if (totalDistractionMinutes <= 15) {
    distractionPenalty = 0; // Grace period under 15m
  } else {
    // Proportional penalty: 10 marks per 30 mins (0.33 marks per min after grace period)
    const excessMinutes = totalDistractionMinutes - 15;
    distractionPenalty = Math.round((excessMinutes / 30) * 12);
  }

  // 3. Final Marks (0 - 100)
  const rawScore = normalizedTaskScore + focusBonusMarks - distractionPenalty;
  const marksScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  // 4. Grade & Feedback
  let grade: 'A+' | 'A' | 'B' | 'C' | 'F' = 'F';
  let verdict = '';
  let feedbackTip = '';

  if (marksScore >= 90) {
    grade = 'A+';
    verdict = 'Elite Focus Titan';
    feedbackTip = 'Flawless discipline! You completed your core study and transit tasks with zero doomscrolling.';
  } else if (marksScore >= 75) {
    grade = 'A';
    verdict = 'High-Discipline Achiever';
    feedbackTip = 'Strong execution! You crushed your routine and morning workouts while keeping reels firmly in check.';
  } else if (marksScore >= 60) {
    grade = 'B';
    verdict = 'Balanced Growth';
    feedbackTip = 'Decent progress today. Cut down on 20-30 mins of social media reels to unlock Grade A territory tomorrow.';
  } else if (marksScore >= 40) {
    grade = 'C';
    verdict = 'Distraction Danger Zone';
    feedbackTip = 'Algorithm trap detected: Your social media scroll time is starting to penalize your daily report card.';
  } else {
    grade = 'F';
    verdict = 'Dopamine Zombie Trap';
    feedbackTip = 'Urgent Reset Needed! High reels exposure has stripped your daily marks. Use the 5-min Dopamine Urge Surfer now.';
  }

  const todayStr = new Date().toISOString().split('T')[0];

  return {
    date: todayStr,
    marksScore,
    grade,
    tasksCompleted,
    totalTasks,
    productiveMinutes,
    distractionMinutes: totalDistractionMinutes,
    focusTimerMinutes,
    xpEarned,
    verdict,
    feedbackTip,
    penaltiesApplied: distractionPenalty,
  };
}
