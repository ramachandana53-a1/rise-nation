import { Task, UserProfile } from '../types';

export function generateDailySchedule(profile: UserProfile): Task[] {
  const tasks: Task[] = [];

  const parseHourMin = (timeStr: string, fallbackH: number, fallbackM: number) => {
    if (!timeStr || !timeStr.includes(':')) return { h: fallbackH, m: fallbackM };
    const parts = timeStr.split(':');
    return {
      h: parseInt(parts[0], 10) || fallbackH,
      m: parseInt(parts[1], 10) || fallbackM,
    };
  };

  const formatTime = (h: number, m: number) => {
    const normH = ((h % 24) + 24) % 24;
    const pad = (n: number) => n.toString().padStart(2, '0');
    const period = normH >= 12 ? 'PM' : 'AM';
    const displayH = normH % 12 === 0 ? 12 : normH % 12;
    return `${displayH}:${pad(m)} ${period}`;
  };

  const addMinutes = (h: number, m: number, addM: number) => {
    const total = h * 60 + m + addM;
    const finalH = Math.floor(total / 60) % 24;
    const finalM = total % 60;
    return { h: finalH, m: finalM };
  };

  // 1. Wake Up & Morning Alarm Task (+15 Marks)
  const wake = parseHourMin(profile.wakeUpTime || '04:00', 4, 0);
  const wakeEnd = addMinutes(wake.h, wake.m, 20);
  tasks.push({
    id: 'routine-wake-alarm',
    title: `Wake Up on Alarm (${formatTime(wake.h, wake.m)}) - No Snooze`,
    category: 'routine',
    timeSlot: `${formatTime(wake.h, wake.m)} - ${formatTime(wakeEnd.h, wakeEnd.m)}`,
    durationMinutes: 20,
    completed: false,
    xp: 50,
    marksWeight: 15,
    description: `Zero-snooze alarm jumpstart with ${profile.alarmPreference || 'zen chime'}. Hydrate with 500ml water and avoid screen lock checking.`,
    iconType: 'alarm',
  });

  // 2. Morning Exercise & Yoga (+20 Marks)
  const exStart = wakeEnd;
  const exDuration = profile.exerciseDuration || 45;
  const exEnd = addMinutes(exStart.h, exStart.m, exDuration);
  tasks.push({
    id: 'health-morning-workout',
    title: `${profile.exerciseType || 'Morning Yoga & Pranayama'} (${exDuration} min)`,
    category: 'health',
    timeSlot: `${formatTime(exStart.h, exStart.m)} - ${formatTime(exEnd.h, exEnd.m)}`,
    durationMinutes: exDuration,
    completed: false,
    xp: 80,
    marksWeight: 20,
    description: 'Physical movement, Surya Namaskar / high-intensity circuit to stimulate endorphins and dopamine baseline.',
    iconType: 'activity',
  });

  // 3. Morning Breakfast & Shower Reset
  const bfastStart = exEnd;
  const bfastEnd = addMinutes(bfastStart.h, bfastStart.m, 35);
  tasks.push({
    id: 'routine-breakfast-prep',
    title: 'High-Protein Breakfast, Shower & College Bag Readiness',
    category: 'routine',
    timeSlot: `${formatTime(bfastStart.h, bfastStart.m)} - ${formatTime(bfastEnd.h, bfastEnd.m)}`,
    durationMinutes: 35,
    completed: false,
    xp: 40,
    marksWeight: 10,
    description: 'Nutritious breakfast, review notes checklist, zero social media feed browsing.',
    iconType: 'coffee',
  });

  // 4. College Commute / Bus Time Transit Task (+15 Marks)
  const commuteStart = parseHourMin(profile.commuteStartTime || '07:30', 7, 30);
  const commuteEnd = parseHourMin(profile.commuteEndTime || '08:15', 8, 15);
  const commuteDuration = Math.max(15, (commuteEnd.h * 60 + commuteEnd.m) - (commuteStart.h * 60 + commuteStart.m));
  tasks.push({
    id: 'transit-commute-task',
    title: `Commute Task: ${profile.commuteTask || 'GATE Formula Flashcards & Tech Podcast'}`,
    category: 'transit',
    timeSlot: `${formatTime(commuteStart.h, commuteStart.m)} - ${formatTime(commuteEnd.h, commuteEnd.m)}`,
    durationMinutes: commuteDuration,
    completed: false,
    xp: 60,
    marksWeight: 15,
    description: `Utilize transit / bus journey constructively: ${profile.commuteTask || 'active recall & educational audio'}.`,
    iconType: 'bus',
  });

  // 5. Core Study / Work Hours (Silence / Do Not Disturb Mode)
  const collegeStart = parseHourMin(profile.collegeStartTime || '08:30', 8, 30);
  const collegeEnd = parseHourMin(profile.collegeEndTime || '16:00', 16, 0);
  const collegeDuration = Math.max(60, (collegeEnd.h * 60 + collegeEnd.m) - (collegeStart.h * 60 + collegeStart.m));
  tasks.push({
    id: 'academic-college-lectures',
    title: `Core Lectures, Labs & Focus Block (DND Silence Mode)`,
    category: 'academic',
    timeSlot: `${formatTime(collegeStart.h, collegeStart.m)} - ${formatTime(collegeEnd.h, collegeEnd.m)}`,
    durationMinutes: collegeDuration,
    completed: false,
    xp: 120,
    marksWeight: 25,
    description: `Deep academic and core focus block. Silence Mode active: notifications suppressed, distractions eliminated.`,
    isDND: true,
    iconType: 'graduation',
  });

  // 6. Post-College Reset & Refreshment
  const postCollegeStart = collegeEnd;
  const postCollegeEnd = addMinutes(postCollegeStart.h, postCollegeStart.m, 40);
  tasks.push({
    id: 'routine-post-college-reset',
    title: 'Post-College Commute Return & 30-Min Mental Reset',
    category: 'routine',
    timeSlot: `${formatTime(postCollegeStart.h, postCollegeStart.m)} - ${formatTime(postCollegeEnd.h, postCollegeEnd.m)}`,
    durationMinutes: 40,
    completed: false,
    xp: 35,
    marksWeight: 10,
    description: 'Decompress from classes, hydrate, light protein snack, stretch (strict zero doomscrolling).',
    iconType: 'coffee',
  });

  // 7. Post-College Academic Study (+20 Marks)
  let currentSlot = postCollegeEnd;
  const academicHours = profile.eveningAcademicHours || 1;
  const academicEnd = addMinutes(currentSlot.h, currentSlot.m, academicHours * 60);
  tasks.push({
    id: 'academic-evening-study',
    title: `Post-College Academic Study (${academicHours} hr) - Core Curriculum`,
    category: 'academic',
    timeSlot: `${formatTime(currentSlot.h, currentSlot.m)} - ${formatTime(academicEnd.h, academicEnd.m)}`,
    durationMinutes: academicHours * 60,
    completed: false,
    xp: 80,
    marksWeight: 20,
    description: 'Revision of day’s college lecture slides, lab reports, and upcoming semester exam problem sets.',
    iconType: 'book',
  });
  currentSlot = academicEnd;

  // 8. Post-College Coding (+20 Marks)
  const codingHours = profile.eveningCodingHours || 1;
  const codingEnd = addMinutes(currentSlot.h, currentSlot.m, codingHours * 60);
  tasks.push({
    id: 'coding-evening-practice',
    title: `Post-College Coding Practice (${codingHours} hr) - DSA & Projects`,
    category: 'coding',
    timeSlot: `${formatTime(currentSlot.h, currentSlot.m)} - ${formatTime(codingEnd.h, codingEnd.m)}`,
    durationMinutes: codingHours * 60,
    completed: false,
    xp: 85,
    marksWeight: 20,
    description: 'Solve 2 LeetCode/HackerRank algorithm challenges or build real-world web/mobile features on GitHub.',
    iconType: 'code',
  });
  currentSlot = codingEnd;

  // 9. Dinner & Break Slot
  const dinnerMins = profile.dinnerBreakMinutes || 45;
  const dinnerEnd = addMinutes(currentSlot.h, currentSlot.m, dinnerMins);
  tasks.push({
    id: 'routine-dinner-break',
    title: 'Mindful Dinner & Family/Peer Social Connection',
    category: 'routine',
    timeSlot: `${formatTime(currentSlot.h, currentSlot.m)} - ${formatTime(dinnerEnd.h, dinnerEnd.m)}`,
    durationMinutes: dinnerMins,
    completed: false,
    xp: 30,
    marksWeight: 5,
    description: 'Eat wholesome meal mindfully without watching reels or phone screens.',
    iconType: 'utensils',
  });
  currentSlot = dinnerEnd;

  // 10. GATE Exam Prep / Competitive Study (+25 Marks)
  const gateHours = profile.eveningGatePrepHours || 1;
  const gateEnd = addMinutes(currentSlot.h, currentSlot.m, gateHours * 60);
  tasks.push({
    id: 'gate-prep-deep-work',
    title: `GATE Exam Prep / Core Engineering Deep Work (${gateHours} hr)`,
    category: 'gate_prep',
    timeSlot: `${formatTime(currentSlot.h, currentSlot.m)} - ${formatTime(gateEnd.h, gateEnd.m)}`,
    durationMinutes: gateHours * 60,
    completed: false,
    xp: 100,
    marksWeight: 25,
    description: 'Solve previous year GATE engineering questions, mock tests, and high-yield formula derivations.',
    iconType: 'target',
  });
  currentSlot = gateEnd;

  // 11. Night Sleep Preparation & Distraction Audit
  const sleep = parseHourMin(profile.sleepTime || '22:00', 22, 0);
  const auditStart = addMinutes(sleep.h, sleep.m, -30);
  tasks.push({
    id: 'routine-night-sleep-prep',
    title: `Night Screen Curfew & Sleep Wind-Down (${formatTime(sleep.h, sleep.m)})`,
    category: 'routine',
    timeSlot: `${formatTime(auditStart.h, auditStart.m)} - ${formatTime(sleep.h, sleep.m)}`,
    durationMinutes: 30,
    completed: false,
    xp: 40,
    marksWeight: 10,
    description: `Review daily report card marks, set ${profile.alarmPreference || 'alarm'} for tomorrow, disable blue light for 6-8 hrs deep REM sleep.`,
    iconType: 'moon',
  });

  return tasks;
}
