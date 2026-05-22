import { useRef, useState } from 'react';
import { RotateCcw, Home, Share2, Award } from 'lucide-react';
import { GameStats, LeaderboardEntry } from '../types';

interface GameOverModalProps {
  stats: GameStats;
  onRetry: () => void;
  onBackToMenu: () => void;
  gameMode: string;
}

export default function GameOverModal({
  stats,
  onRetry,
  onBackToMenu,
  gameMode,
}: GameOverModalProps) {
  const [copied, setCopied] = useState(false);
  
  // Format seconds into MM:SS
  const formatTime = (timeInSecs: number) => {
    const mins = Math.floor(timeInSecs / 60);
    const secs = timeInSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Generate dynamic mockup leaderboard including user's latest score!
  const defaultHigh = 41200;
  const isNewRecord = stats.score > defaultHigh;

  const leaderboard: LeaderboardEntry[] = [
    {
      rank: 1,
      name: 'YOU',
      score: stats.score,
      date: 'Today',
      isCurrentUser: true,
    },
    {
      rank: 2,
      name: 'CYBER_PUNK',
      score: Math.max(defaultHigh, isNewRecord ? defaultHigh : stats.score - 1200),
      date: 'Yesterday',
    },
  ];

  // Sort descending by score
  leaderboard.sort((a, b) => b.score - a.score);
  // Re-index ranks
  leaderboard.forEach((entry, idx) => {
    entry.rank = idx + 1;
  });

  const handleShare = async () => {
    const textToCopy = `🎮 NEON TETRIS [${gameMode}] - I scored ${stats.score.toLocaleString()} points and cleared ${stats.lines} lines! Can you beat me? 🚀 Play here!`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Clipboard failed, falling back', err);
    }
  };

  return (
    <div className="absolute inset-0 bg-black/85 z-30 flex items-center justify-center p-4 select-none backdrop-blur-md">
      {/* Container scanline overlay */}
      <div className="absolute inset-0 bg-cover bg-center pointer-events-none opacity-5 mix-blend-color-dodge" />
      <div className="scanline z-10 pointer-events-none" />

      {/* Main glass box */}
      <div className="relative z-20 w-full max-w-2xl bg-[#1e2325]/90 border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.6)] p-10 flex flex-col items-center animate-in fade-in zoom-in-95 duration-300">
        
        {/* Game Over Neon Title */}
        <h2 
          className="font-mono text-5xl md:text-6xl font-black italic tracking-tighter text-center uppercase neon-text-error mb-10 text-rose-300 transform -skew-x-6"
          style={{ textShadow: '0 0 25px rgba(239, 68, 68, 0.7)' }}
        >
          GAME OVER
        </h2>

        {/* Game summary stats grids */}
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="flex flex-col items-center p-4 bg-white/2 rounded-xl border border-white/5">
            <span className="font-mono text-[10px] text-on-surface-variant font-bold mb-1 uppercase tracking-widest">FINAL SCORE</span>
            <span className="font-mono text-3xl font-extrabold text-primary">
              {stats.score.toLocaleString('en-US', { minimumIntegerDigits: 6, useGrouping: false })}
            </span>
          </div>

          <div className="flex flex-col items-center p-4 bg-white/2 rounded-xl border border-white/5 animate-pulse">
            <span className="font-mono text-[10px] text-on-surface-variant font-bold mb-1 uppercase tracking-widest">LINES CLEARED</span>
            <span className="font-mono text-3xl font-extrabold text-tertiary">
              {stats.lines}
            </span>
          </div>

          <div className="flex flex-col items-center p-4 bg-white/2 rounded-xl border border-white/5">
            <span className="font-mono text-[10px] text-on-surface-variant font-bold mb-1 uppercase tracking-widest">TIME PLAYED</span>
            <span className="font-mono text-3xl font-extrabold text-secondary">
              {formatTime(stats.timeElapsed)}
            </span>
          </div>
        </div>

        {/* Leaderboard panel list */}
        <div className="w-full mb-10 px-2">
          <div className="flex justify-between items-center mb-4">
            <span className="font-mono text-[11px] font-bold text-on-primary-fixed-variant flex items-center gap-1.5 uppercase tracking-wide">
              <Award className="w-4 h-4 text-primary" />
              Leaderboard Stats
            </span>
            {isNewRecord && (
              <span className="text-[10px] font-mono text-primary animate-bounce shrink-0 px-2 py-0.5 rounded bg-primary/10 border border-primary/25">
                NEW HIGH SCORE!
              </span>
            )}
          </div>

          <div className="space-y-3">
            {leaderboard.map((entry) => {
              const isUser = entry.isCurrentUser;
              return (
                <div 
                  key={entry.rank}
                  className={`flex justify-between items-center py-3 px-4 rounded-xl border transition-all ${
                    isUser 
                      ? 'bg-primary/10 border-primary/30 text-primary shadow-[0_0_12px_rgba(47,217,244,0.15)] font-bold' 
                      : 'bg-white/2 border-white/5 opacity-55 text-on-surface-variant'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-on-surface-variant">
                      0{entry.rank}.
                    </span>
                    <span className="font-mono text-sm tracking-widest">{entry.name}</span>
                  </div>
                  <span className="font-mono text-sm">
                    {entry.score.toLocaleString('en-US', { minimumIntegerDigits: 6, useGrouping: false })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Control inputs list */}
        <div className="flex flex-col sm:flex-row gap-4 w-full">
          <button 
            onClick={onRetry}
            className="flex-1 h-14 bg-primary hover:bg-primary-container text-on-primary font-mono font-black tracking-widest rounded-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer neon-glow-primary shadow-lg shadow-cyan-500/20"
          >
            <RotateCcw className="w-4 h-4 shrink-0 transition-transform hover:rotate-180" />
            RETRY
          </button>
          
          <button 
            onClick={onBackToMenu}
            className="flex-1 h-14 bg-transparent border-2 border-white/10 hover:border-white/25 hover:bg-white/5 text-on-surface font-mono font-bold tracking-widest rounded-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Home className="w-4 h-4 shrink-0" />
            BACK TO MENU
          </button>
        </div>

        {/* Share Score widget */}
        <button 
          onClick={handleShare}
          className="mt-6 text-xs text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5 cursor-pointer group select-none py-1 px-3 rounded hover:bg-white/5"
        >
          <Share2 className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
          <span className="font-mono uppercase tracking-wider">
            {copied ? 'Copied Link/Score to Clipboard!' : 'Share Score'}
          </span>
        </button>
      </div>
    </div>
  );
}
