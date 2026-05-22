import { Settings, HelpCircle, User, Volume2, VolumeX } from 'lucide-react';
import { GameMode } from '../types';

interface HeaderProps {
  activeMode: GameMode;
  onModeChange: (mode: GameMode) => void;
  onSettingsClick: () => void;
  onHelpClick: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function Header({
  activeMode,
  onModeChange,
  onSettingsClick,
  onHelpClick,
  soundEnabled,
  onToggleSound,
}: HeaderProps) {
  const modes: GameMode[] = ['Classic', 'Sprint', 'Marathon', 'Versus'];

  return (
    <header className="fixed top-0 left-0 w-full h-16 bg-surface/80 backdrop-blur-xl border-b border-white/10 flex justify-between items-center px-6 z-40 select-none">
      <div className="flex items-center gap-8">
        <h1 
          className="font-mono text-3xl font-extrabold text-primary tracking-tighter cursor-pointer select-none active:scale-95 transition-transform"
          style={{ textShadow: '0 0 10px rgba(138, 235, 255, 0.4)' }}
          onClick={() => onModeChange('Classic')}
        >
          NEON TETRIS
        </h1>
        <nav className="hidden md:flex gap-6 items-center">
          {modes.map((mode) => {
            const isActive = activeMode === mode;
            return (
              <button
                key={mode}
                onClick={() => onModeChange(mode)}
                className={`text-xs font-mono font-bold uppercase tracking-widest relative py-2 px-1 transition-all active:scale-95 cursor-pointer ${
                  isActive 
                    ? 'text-primary' 
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {mode}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-primary shadow-[0_0_8px_#2fd9f4]" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-4 text-on-surface-variant">
        <button
          onClick={onToggleSound}
          title={soundEnabled ? 'Disable Sound' : 'Enable Sound'}
          className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/5 hover:text-primary transition-all active:scale-90 cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="w-[18px] h-[18px]" />
          ) : (
            <VolumeX className="w-[18px] h-[18px]" />
          )}
        </button>

        <button
          onClick={onSettingsClick}
          title="Settings"
          className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/5 hover:text-primary transition-all active:scale-90 cursor-pointer"
        >
          <Settings className="w-[18px] h-[18px]" />
        </button>

        <button
          onClick={onHelpClick}
          title="How to Play"
          className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/5 hover:text-primary transition-all active:scale-90 cursor-pointer"
        >
          <HelpCircle className="w-[18px] h-[18px]" />
        </button>

        <div 
          className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/5 hover:text-primary transition-all cursor-pointer border border-white/10 bg-white/5"
          title="Profile Context"
        >
          <User className="w-[18px] h-[18px] text-primary" />
        </div>
      </div>
    </header>
  );
}
