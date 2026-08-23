import React, { useState } from 'react';
import { 
  Trophy, 
  Flame, 
  Award, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Sparkles, 
  ThumbsUp, 
  Search, 
  Shield, 
  Users, 
  GraduationCap 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SquadMember, ThemeId, UserProfile } from '../types';
import { THEMES } from '../utils/theme';
import { playSound } from '../utils/audio';

interface LeaderboardProps {
  squadMembers: SquadMember[];
  userMarks: number;
  userStreak: number;
  currentTheme: ThemeId;
  profile: UserProfile;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  squadMembers,
  userMarks,
  userStreak,
  currentTheme,
  profile,
}) => {
  const theme = THEMES[currentTheme];
  const [activeCohort, setActiveCohort] = useState<'squad' | 'batch' | 'national'>('squad');
  const [searchQuery, setSearchQuery] = useState('');
  const [cheeredMemberIds, setCheeredMemberIds] = useState<Record<string, number>>({});

  // Merge and sort squad members with live user data
  const dynamicMembers = squadMembers.map((member) => {
    if (member.isUser) {
      return {
        ...member,
        name: `${profile.name} (You)`,
        cohortTrack: profile.monikerGoal || 'Full-Stack & Competitive Track',
        college: profile.monikerGoal || 'Full-Stack & Competitive Track',
        marksScore: userMarks,
        streak: userStreak,
      };
    }
    return {
      ...member,
      cohortTrack: member.cohortTrack || member.college || 'Competitive Track',
      college: member.cohortTrack || member.college || 'Competitive Track',
    };
  });

  // Sort descending by marks score
  const sortedMembers = [...dynamicMembers].sort((a, b) => b.marksScore - a.marksScore);

  // Update ranks
  const rankedMembers = sortedMembers.map((m, idx) => ({
    ...m,
    rank: idx + 1,
  }));

  const filteredMembers = rankedMembers.filter((m) => {
    return (
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.cohortTrack && m.cohortTrack.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (m.college && m.college.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const handleCheer = (memberId: string) => {
    if (profile.soundEnabled) playSound('xp');
    try {
      confetti({
        particleCount: 20,
        spread: 40,
        origin: { y: 0.8 },
      });
    } catch {
      // ignore
    }
    setCheeredMemberIds((prev) => ({
      ...prev,
      [memberId]: (prev[memberId] || 0) + 1,
    }));
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="w-7 h-7 rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-extrabold flex items-center justify-center text-xs shadow-md shadow-amber-950">
          🥇 1
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="w-7 h-7 rounded-full bg-gradient-to-r from-slate-300 to-slate-400 text-slate-950 font-extrabold flex items-center justify-center text-xs shadow-md">
          🥈 2
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="w-7 h-7 rounded-full bg-gradient-to-r from-amber-700 to-amber-800 text-white font-extrabold flex items-center justify-center text-xs shadow-md">
          🥉 3
        </div>
      );
    }
    return (
      <div className="w-7 h-7 rounded-full bg-white/5 text-slate-400 font-bold flex items-center justify-center text-xs font-mono">
        #{rank}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className={`p-6 rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div>
          <div className="flex items-center space-x-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Weekly Youth Squad Leaderboard</h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-bold border border-amber-500/30">
              Season 4 • Live
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Compete with students across colleges. Higher productivity marks & lower doomscrolling time unlock elite squad status.
          </p>
        </div>

        {/* User live standing pill */}
        <div className="flex items-center space-x-2 bg-black/40 px-3.5 py-2 rounded-xl border border-white/10">
          <span className="text-xs text-slate-400">Your Standing:</span>
          <span className="text-xs font-mono font-bold text-emerald-400">
            #{rankedMembers.find(m => m.isUser)?.rank || 3} of {rankedMembers.length} Peers
          </span>
        </div>
      </div>

      {/* Cohort Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/20 p-2.5 rounded-xl border border-white/5">
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveCohort('squad')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
              activeCohort === 'squad' ? 'bg-white/20 text-white font-bold' : 'text-slate-400 hover:text-white bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Delta Squad #4</span>
          </button>

          <button
            onClick={() => setActiveCohort('batch')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
              activeCohort === 'batch' ? 'bg-white/20 text-white font-bold' : 'text-slate-400 hover:text-white bg-white/5'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Batch 2026</span>
          </button>

          <button
            onClick={() => setActiveCohort('national')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
              activeCohort === 'national' ? 'bg-white/20 text-white font-bold' : 'text-slate-400 hover:text-white bg-white/5'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>National Titans</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search peer or track..."
            className="w-full sm:w-56 pl-8 pr-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </div>

      </div>

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {rankedMembers.slice(0, 3).map((member, i) => {
          const isUser = member.isUser;
          const podiumColors = [
            'border-amber-400/40 bg-amber-950/20 shadow-amber-950/30',
            'border-slate-400/40 bg-slate-900/40 shadow-slate-950/30',
            'border-amber-700/40 bg-amber-950/10 shadow-amber-950/20',
          ];

          return (
            <div
              key={member.id}
              className={`p-4 rounded-2xl border ${podiumColors[i]} shadow-lg relative flex flex-col items-center text-center space-y-2.5 ${
                isUser ? 'ring-2 ring-emerald-400' : ''
              }`}
            >
              <div className="absolute top-3 left-3">{getRankBadge(member.rank)}</div>
              
              <img
                src={member.avatar}
                alt={member.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-white/20 mt-2 shadow-md"
              />

              <div className="space-y-0.5">
                <p className="text-sm font-bold text-white flex items-center justify-center space-x-1">
                  <span>{member.name}</span>
                  {isUser && <span className="text-[10px] text-emerald-400">(You)</span>}
                </p>
                <p className="text-[11px] text-slate-400 truncate max-w-[170px]">{member.college}</p>
              </div>

              <div className="flex items-center space-x-2 font-mono">
                <span className="text-lg font-black text-amber-300">{member.marksScore}</span>
                <span className="text-xs text-slate-400">Marks</span>
                <span>•</span>
                <span className="text-xs text-orange-400 flex items-center">
                  <Flame className="w-3.5 h-3.5 mr-0.5" />
                  {member.streak}d
                </span>
              </div>

              <div className="w-full pt-1">
                <button
                  onClick={() => handleCheer(member.id)}
                  className="w-full py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-semibold text-slate-200 flex items-center justify-center space-x-1 transition-colors"
                >
                  <ThumbsUp className="w-3 h-3 text-amber-400" />
                  <span>Cheer ({member.cheersReceived + (cheeredMemberIds[member.id] || 0)})</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Leaderboard Table */}
      <div className={`rounded-2xl ${theme.cardBgClass} border ${theme.cardBorderClass} overflow-hidden shadow-xl`}>
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">All Ranked Peers</span>
          <span className="text-[11px] text-slate-500">Updated in real-time</span>
        </div>

        <div className="divide-y divide-white/5">
          {filteredMembers.map((member) => {
            const isUser = member.isUser;
            return (
              <div
                key={member.id}
                className={`p-3.5 sm:p-4 flex items-center justify-between transition-colors ${
                  isUser
                    ? 'bg-emerald-500/10 border-l-4 border-emerald-400 font-medium'
                    : 'hover:bg-white/5'
                }`}
              >
                {/* Left: Rank & Avatar & Details */}
                <div className="flex items-center space-x-3">
                  {getRankBadge(member.rank)}

                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-9 h-9 rounded-full object-cover border border-white/10"
                  />

                  <div className="text-left space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs sm:text-sm font-bold ${isUser ? 'text-emerald-300' : 'text-white'}`}>
                        {member.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate max-w-[180px] sm:max-w-xs">{member.college}</p>
                  </div>
                </div>

                {/* Right: Marks, Streak, Cheer */}
                <div className="flex items-center space-x-3 sm:space-x-5">
                  <div className="flex items-center space-x-1 text-xs text-orange-400 font-mono">
                    <Flame className="w-3.5 h-3.5" />
                    <span>{member.streak}d</span>
                  </div>

                  <div className="text-right font-mono">
                    <span className="text-sm sm:text-base font-black text-white">{member.marksScore}</span>
                    <span className="text-[10px] text-slate-400 ml-1">pts</span>
                  </div>

                  <button
                    onClick={() => handleCheer(member.id)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white transition-colors"
                    title="Send a cheer to peer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-amber-400" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
