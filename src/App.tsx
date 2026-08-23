import React from 'react';
import { FocusProvider, useFocus } from './context/FocusContext';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { OnboardingModal } from './components/OnboardingModal';
import { DailyReportCard } from './components/DailyReportCard';
import { ScheduleEngine } from './components/ScheduleEngine';
import { DistractionTracker } from './components/DistractionTracker';
import { ThemeSelector } from './components/ThemeSelector';
import { Leaderboard } from './components/Leaderboard';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { FocusTimer } from './components/FocusTimer';
import { ProfileEditModal } from './components/ProfileEditModal';
import { BadgesModal } from './components/BadgesModal';
import { ConsistencyCalendar } from './components/ConsistencyCalendar';
import { AlarmNotificationBanner } from './components/AlarmNotificationBanner';
import { SettingsModal } from './components/SettingsModal';
import { THEMES } from './utils/theme';
import { playSound } from './utils/audio';

function MainAppContent() {
  const {
    profile,
    setProfile,
    updateProfile,
    currentTheme,
    setCurrentTheme,
    tasks,
    toggleTask,
    addTask,
    editTask,
    deleteTask,
    distractionLogs,
    addDistractionLog,
    deleteDistractionLog,
    clearDistractionLogs,
    focusTimerMinutes,
    addFocusMinutes,
    streak,
    dailyReport,
    totalXp,
    badges,
    squadMembers,
    activeTab,
    setActiveTab,
    isOnboardingOpen,
    setIsOnboardingOpen,
    isProfileEditOpen,
    setIsProfileEditOpen,
    isBadgesModalOpen,
    setIsBadgesModalOpen,
    isFocusTimerOpen,
    setIsFocusTimerOpen,
    isSettingsModalOpen,
    setIsSettingsModalOpen,
    activeFocusTask,
    startFocusOnTask,
  } = useFocus();

  const activeThemeConfig = THEMES[currentTheme];

  return (
    <div className={`min-h-screen ${activeThemeConfig.bgClass} flex flex-col font-sans selection:bg-emerald-500 selection:text-black antialiased transition-colors duration-300 pb-20 md:pb-8`}>
      
      {/* 1. DUOLINGO-STYLE GLOBAL PERSISTENT HEADER (Pinned across all views & scrolls) */}
      <Navbar
        profile={profile}
        currentTheme={currentTheme}
        onSelectTheme={setCurrentTheme}
        onToggleSound={() => setProfile(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
        onOpenProfile={() => setIsProfileEditOpen(true)}
        onOpenBadges={() => setIsBadgesModalOpen(true)}
        todayMarks={dailyReport.marksScore}
        totalXp={totalXp}
        streak={streak}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* 2. MAIN VIEW CONTAINER (Renders active view with zero header flicker) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
        
        {/* VIEW 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            
            {/* Daily Report Card with Itemized Breakdown & Radial Gauge */}
            <DailyReportCard
              report={dailyReport}
              streak={streak}
              currentTheme={currentTheme}
              tasks={tasks}
              onToggleTask={toggleTask}
              onOpenFocusTimer={() => startFocusOnTask(null)}
              onOpenDistractionTracker={() => setActiveTab('distraction')}
              onOpenCalendar={() => setActiveTab('calendar')}
            />

            {/* Core Routine Snapshot */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">Today’s Schedule & Custom Tasks</h2>
                <button
                  onClick={() => setActiveTab('schedule')}
                  className="text-xs font-semibold text-emerald-400 hover:underline"
                >
                  View Full Schedule & Add Tasks →
                </button>
              </div>

              <ScheduleEngine
                tasks={tasks}
                onToggleTask={toggleTask}
                onAddTask={addTask}
                onEditTask={editTask}
                onDeleteTask={deleteTask}
                onStartFocusOnTask={startFocusOnTask}
                currentTheme={currentTheme}
                profile={profile}
              />
            </div>

            {/* Performance Analytics & Trends */}
            <div className="space-y-3 pt-3 border-t border-white/10">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">Productivity vs. Distraction Insights</h2>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className="text-xs font-semibold text-cyan-400 hover:underline"
                >
                  View Detailed Trends →
                </button>
              </div>

              <AnalyticsCharts
                currentTheme={currentTheme}
                dailyReport={dailyReport}
                tasks={tasks}
                totalXp={totalXp}
                streak={streak}
              />
            </div>

          </div>
        )}

        {/* VIEW 2: DAILY ROUTINE & DYNAMIC CUSTOM TASKS */}
        {activeTab === 'schedule' && (
          <div className="animate-in fade-in duration-150">
            <ScheduleEngine
              tasks={tasks}
              onToggleTask={toggleTask}
              onAddTask={addTask}
              onEditTask={editTask}
              onDeleteTask={deleteTask}
              onStartFocusOnTask={startFocusOnTask}
              currentTheme={currentTheme}
              profile={profile}
            />
          </div>
        )}

        {/* VIEW: CONSISTENCY CALENDAR & MULTI-YEAR TRACKING */}
        {activeTab === 'calendar' && (
          <div className="animate-in fade-in duration-150">
            <ConsistencyCalendar />
          </div>
        )}

        {/* VIEW 3: ANALYTICS & WEEKLY TRENDS */}
        {activeTab === 'analytics' && (
          <div className="animate-in fade-in duration-150">
            <AnalyticsCharts
              currentTheme={currentTheme}
              dailyReport={dailyReport}
              tasks={tasks}
              totalXp={totalXp}
              streak={streak}
            />
          </div>
        )}

        {/* VIEW 4: SQUAD LEADERBOARD */}
        {activeTab === 'leaderboard' && (
          <div className="animate-in fade-in duration-150">
            <Leaderboard
              squadMembers={squadMembers}
              userMarks={dailyReport.marksScore}
              userStreak={streak}
              currentTheme={currentTheme}
              profile={profile}
            />
          </div>
        )}

        {/* VIEW 5: ANTI-REELS & INSTAGRAM DISTRACTION TRACKER */}
        {activeTab === 'distraction' && (
          <div className="animate-in fade-in duration-150">
            <DistractionTracker
              distractionLogs={distractionLogs}
              onAddDistractionLog={addDistractionLog}
              onClearLogs={clearDistractionLogs}
              onDeleteLog={deleteDistractionLog}
              dailyReport={dailyReport}
              currentTheme={currentTheme}
              profile={profile}
            />
          </div>
        )}

        {/* VIEW 6: THEMES */}
        {activeTab === 'themes' && (
          <div className="animate-in fade-in duration-150">
            <ThemeSelector
              currentTheme={currentTheme}
              onSelectTheme={setCurrentTheme}
              soundEnabled={profile.soundEnabled}
            />
          </div>
        )}

      </main>

      {/* 3. MOBILE BOTTOM NAVIGATION (Fixed at bottom for thumb-friendly switching) */}
      <BottomNav />

      {/* 4. FLOATING FOCUS SPRINT ACTION BUTTON */}
      {!isFocusTimerOpen && (
        <button
          id="floating-focus-btn"
          onClick={() => {
            if (profile.soundEnabled) playSound('click');
            startFocusOnTask(null);
          }}
          className={`fixed bottom-18 md:bottom-6 right-4 sm:right-6 z-30 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl font-bold shadow-2xl flex items-center space-x-2 transition-transform hover:scale-105 active:scale-95 ${activeThemeConfig.buttonPrimary}`}
        >
          <span className="text-xs uppercase tracking-wider font-extrabold">⚡ 25m Focus Sprint</span>
        </button>
      )}

      {/* 5. MODALS */}
      {/* Onboarding */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onComplete={(newProfile) => {
          updateProfile(newProfile, true);
          setIsOnboardingOpen(false);
        }}
        currentTheme={currentTheme}
        onSelectTheme={setCurrentTheme}
      />

      {/* Focus Timer */}
      <FocusTimer
        isOpen={isFocusTimerOpen}
        onClose={() => setIsFocusTimerOpen(false)}
        activeTask={activeFocusTask}
        onSessionCompleted={addFocusMinutes}
        currentTheme={currentTheme}
        soundEnabled={profile.soundEnabled}
      />

      {/* Profile & Routine Settings Edit Modal */}
      <ProfileEditModal
        isOpen={isProfileEditOpen}
        onClose={() => setIsProfileEditOpen(false)}
        profile={profile}
        onUpdateProfile={(updated, regen) => updateProfile(updated, regen)}
        currentTheme={currentTheme}
        onSelectTheme={setCurrentTheme}
      />

      {/* Badges & XP Milestones Modal */}
      <BadgesModal
        isOpen={isBadgesModalOpen}
        onClose={() => setIsBadgesModalOpen(false)}
        badges={badges}
        currentTheme={currentTheme}
        totalXp={totalXp}
      />

      {/* Alarm & Sound Settings Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        currentTheme={currentTheme}
      />

      {/* Real-time Alarm Ringing & Permission Notification Banner */}
      <AlarmNotificationBanner />

    </div>
  );
}

export default function App() {
  return (
    <FocusProvider>
      <MainAppContent />
    </FocusProvider>
  );
}
