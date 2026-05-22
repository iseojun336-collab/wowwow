import { X, Volume2, VolumeX, Keyboard, HelpCircle } from 'lucide-react';

interface InfoOverlayProps {
  type: 'settings' | 'help';
  onClose: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  startLevel: number;
  onStartLevelChange: (level: number) => void;
}

export default function InfoOverlay({
  type,
  onClose,
  soundEnabled,
  onToggleSound,
  startLevel,
  onStartLevelChange,
}: InfoOverlayProps) {
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-30 flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-[#1a2122]/95 border border-white/10 rounded-2xl shadow-[0_0_35px_rgba(0,0,0,0.5)] p-6 flex flex-col gap-5 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header toolbar */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <h3 className="font-mono text-base font-extrabold text-primary tracking-widest uppercase flex items-center gap-2">
            {type === 'settings' ? <Volume2 className="w-5 h-5 text-primary" /> : <HelpCircle className="w-5 h-5 text-primary" />}
            {type === 'settings' ? 'GAME SETTINGS' : 'ARCADE GUIDE'}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Settings Body content */}
        {type === 'settings' ? (
          <div className="flex flex-col gap-5 py-2">
            {/* Audio configuration */}
            <div className="flex items-center justify-between p-3.5 bg-white/2 rounded-xl border border-white/5">
              <div>
                <p className="font-mono text-xs font-bold text-on-surface tracking-wide">Retro Synthesizer Sound</p>
                <p className="text-[10px] text-on-surface-variant">Procedural tone generator for rotations and clearances</p>
              </div>
              <button
                onClick={onToggleSound}
                className={`px-4 py-2 rounded-lg font-mono text-[10px] font-bold tracking-widest transition-all cursor-pointer flex items-center gap-1.5 ${
                  soundEnabled
                    ? 'bg-primary/10 border border-primary/20 text-primary'
                    : 'bg-white/5 border border-white/5 text-on-surface-variant'
                }`}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {soundEnabled ? 'ENABLED' : 'MUTED'}
              </button>
            </div>

            {/* Start level speed */}
            <div className="flex flex-col gap-2 p-3.5 bg-white/2 rounded-xl border border-white/5">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-mono text-xs font-bold text-on-surface tracking-wide">Starting Level Speed</p>
                  <p className="text-[10px] text-on-surface-variant">Influences block drop speed from start of play</p>
                </div>
                <span className="font-mono text-sm font-bold text-primary px-2.5 py-0.5 rounded bg-primary/10 border border-primary/25">
                  Lv. {startLevel}
                </span>
              </div>
              
              <input 
                type="range" 
                min="1" 
                max="15" 
                value={startLevel} 
                onChange={(e) => onStartLevelChange(parseInt(e.target.value) || 1)}
                className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-primary mt-2" 
              />
              <div className="flex justify-between text-[8px] text-on-surface-variant font-mono mt-0.5">
                <span>Lv. 1 (Chill)</span>
                <span>Lv. 8 (Standard)</span>
                <span>Lv. 15 (Grandmaster)</span>
              </div>
            </div>
          </div>
        ) : (
          /* Controls guide body content */
          <div className="flex flex-col gap-4 py-2">
            <div className="p-3 bg-white/2 rounded-xl border border-white/5 flex items-start gap-3">
              <Keyboard className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-xs font-bold text-on-surface tracking-wide">Gameplay Controls</p>
                <p className="text-[11px] text-on-surface-variant mt-1 leading-snug">
                  Use your standard keyboard commands to slide, rotate, swap and drop falling bricks comfortably:
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5 font-mono text-[11px]">
              <div className="flex items-center justify-between p-2.5 bg-white/2 rounded-lg border border-white/5">
                <span className="text-on-surface-variant">Move Left/Right</span>
                <kbd className="px-2 py-0.5 rounded bg-white/10 text-on-surface border border-white/5">← / →</kbd>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-white/2 rounded-lg border border-white/5">
                <span className="text-on-surface-variant">Soft Drop</span>
                <kbd className="px-2 py-0.5 rounded bg-white/10 text-on-surface border border-white/5">↓</kbd>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-white/2 rounded-lg border border-white/5">
                <span className="text-on-surface-variant">Hard Drop</span>
                <kbd className="px-2 py-0.5 rounded bg-white/10 text-on-surface border border-white/5">Space</kbd>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-white/2 rounded-lg border border-white/5">
                <span className="text-on-surface-variant">Rotate Piece</span>
                <kbd className="px-2 py-0.5 rounded bg-white/10 text-on-surface border border-white/5">↑ / X</kbd>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-white/2 rounded-lg border border-white/5">
                <span className="text-on-surface-variant">Hold / Swap Piece</span>
                <kbd className="px-2 py-0.5 rounded bg-white/10 text-on-surface border border-white/5">Shift / C</kbd>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-white/2 rounded-lg border border-white/5">
                <span className="text-on-surface-variant">Pause Game</span>
                <kbd className="px-2 py-0.5 rounded bg-white/10 text-on-surface border border-white/5">P</kbd>
              </div>
            </div>
          </div>
        )}

        {/* Footer controls */}
        <div className="border-t border-white/5 pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 h-10 bg-primary hover:bg-primary-container text-on-primary font-mono font-bold text-xs tracking-widest rounded-xl transition-all cursor-pointer hover:scale-105 active:scale-95"
          >
            CONFIRM & CLOSE
          </button>
        </div>

      </div>
    </div>
  );
}
