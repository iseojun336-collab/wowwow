import { Trophy, Star, Sparkles, Play, Pause, Flame } from 'lucide-react';
import { GameStatus, Achievement } from '../types';

interface SidebarLeftProps {
  level: number;
  xp: number;
  xpNeeded: number;
  achievements: Achievement[];
  gameStatus: GameStatus;
  onStartPauseToggle: () => void;
  onAchievementClick?: (ach: Achievement) => void;
}

export default function SidebarLeft({
  level,
  xp,
  xpNeeded,
  achievements,
  gameStatus,
  onStartPauseToggle,
  onAchievementClick,
}: SidebarLeftProps) {
  const xpPercentage = Math.min(100, Math.max(0, (xp / xpNeeded) * 100));

  const getStatusText = () => {
    if (gameStatus === 'PLAYING') return 'PAUSE GAME';
    if (gameStatus === 'PAUSED') return 'RESUME GAME';
    return 'START GAME';
  };

  return (
    <aside className="w-64 max-h-[calc(100vh-64px)] overflow-y-auto shrink-0 flex flex-col p-4 gap-4 bg-surface-container/60 backdrop-blur-xl border-r border-white/10 select-none z-10">
      {/* Profile Section */}
      <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full border-2 border-primary overflow-hidden relative shadow-[0_0_12px_rgba(138,235,255,0.2)] bg-surface-container">
            <img 
              alt="Player Avatar" 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuChVuQ6FL4kCJB-La4crI9Qbr7oK9GQREqv7Rq00uJcY5ec7mjaeFdwvd0VJFifu94MQW-jLJ8Xe1_MEbh4gCqzIDEwZ-e3tGiilD4eg5X7kNlPmvn8zkYDVXNzQEIEp5-2POLfOp5F87JXXY0YnrDmYvQVVWWbkKobWRILinpwUaiLVTEWsRS4D3hBC7C7UQcSEgw7trlwySCO0OC8j7kGn3_n6aeX8JpBwPzt_wHMN4ZvGy483GpZcrm9wK24qpdowMImjxnHvVM"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <p className="font-mono text-[10px] text-on-surface-variant tracking-widest leading-none mb-1">LEVEL</p>
            <p className="font-mono text-xl font-bold text-primary leading-none">{level}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mb-1 relative border border-white/5">
            <div 
              className="h-full bg-primary neon-glow-primary transition-all duration-300"
              style={{ width: `${xpPercentage}%` }}
            />
          </div>
          <p className="text-[10px] text-on-surface-variant font-mono text-center">
            XP: {xp.toLocaleString()} / {xpNeeded.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Achievements Section */}
      <div className="flex-1 flex flex-col gap-2 min-h-[180px] overflow-hidden">
        <h3 className="font-mono text-[11px] font-bold text-on-surface-variant tracking-widest px-2 flex items-center gap-1.5 uppercase">
          <Trophy className="w-3.5 h-3.5 text-tertiary-fixed-dim" />
          Achievements
        </h3>
        
        <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1">
          {achievements.map((ach) => {
            const isUnlocked = ach.unlocked;
            return (
              <div
                key={ach.id}
                onClick={() => onAchievementClick?.(ach)}
                className={`group bg-white/5 border p-3 rounded-lg flex items-center gap-3 hover:bg-white/10 transition-all cursor-pointer ${
                  isUnlocked ? 'border-primary/20' : 'border-white/5 opacity-60 hover:opacity-100'
                }`}
              >
                <div 
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-white/5 ${
                    isUnlocked ? 'bg-primary/10 text-primary' : 'bg-white/2 text-outline'
                  }`}
                >
                  {ach.icon === 'trophy' && <Trophy className="w-4 h-4" />}
                  {ach.icon === 'star' && <Star className="w-4 h-4" />}
                  {ach.icon === 'sparkles' && <Sparkles className="w-4 h-4 animate-pulse-slow" />}
                  {ach.icon === 'flame' && <Flame className="w-4 h-4" />}
                </div>
                
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className={`text-xs font-bold leading-tight truncate ${isUnlocked ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                      {ach.title}
                    </p>
                    {isUnlocked && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                  </div>
                  <p className="text-[10px] text-on-surface-variant font-sans leading-snug truncate">
                    {ach.description}
                  </p>
                  
                  {/* Progress Line */}
                  <div className="w-full bg-white/5 h-[2px] rounded-full mt-1.5 overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-300" 
                      style={{ width: `${ach.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-2">
        <button
          onClick={onStartPauseToggle}
          className={`w-full py-4 text-xs font-mono font-bold tracking-widest rounded-xl hover:scale-[1.03] active:scale-95 transition-all text-center flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
            gameStatus === 'PLAYING'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/35'
              : 'bg-primary hover:bg-primary-container text-on-primary font-extrabold shadow-cyan-500/20 shadow-md neon-glow-primary'
          }`}
        >
          {gameStatus === 'PLAYING' ? (
            <Pause className="w-4 h-4 shrink-0" />
          ) : (
            <Play className="w-4 h-4 shrink-0 fill-current" />
          )}
          {getStatusText()}
        </button>
      </div>
    </aside>
  );
}
