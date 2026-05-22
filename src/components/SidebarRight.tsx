import { PieceType, GameStats } from '../types';
import { SHAPES, COLOR_CLASSES } from '../utils';

interface SidebarRightProps {
  nextPieceType: PieceType | null;
  holdPieceType: PieceType | null;
  stats: GameStats;
  canHold: boolean;
}

export default function SidebarRight({
  nextPieceType,
  holdPieceType,
  stats,
  canHold,
}: SidebarRightProps) {
  
  // Render shape grid for preview panel
  const renderPreviewGrid = (type: PieceType | null, isGrayscale: boolean) => {
    if (!type) {
      return (
        <div className="flex flex-row gap-1 h-8 w-24 items-center justify-center opacity-20">
          <span className="font-mono text-[10px] tracking-widest text-on-surface-variant">EMPTY</span>
        </div>
      );
    }

    const matrix = SHAPES[type];
    const colorClass = COLOR_CLASSES[type];
    
    // Size check for offset adjustments
    const rows = matrix.length;
    const cols = matrix[0]?.length || 0;

    return (
      <div 
        className={`grid gap-1 transition-all duration-300 ${isGrayscale ? 'grayscale opacity-40' : ''}`}
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          width: `${cols * 16}px`,
          height: `${rows * 16}px`,
        }}
        aria-label={`Preview of ${type} shape`}
      >
        {matrix.map((row, r) =>
          row.map((val, c) => (
            <div
              key={`${r}-${c}`}
              className={`w-4 h-4 rounded-[3px] transition-all ${
                val !== 0 ? colorClass : 'bg-transparent border border-white/[0.02]'
              }`}
            />
          ))
        )}
      </div>
    );
  };

  return (
    <aside className="w-64 max-h-[calc(100vh-64px)] overflow-y-auto shrink-0 flex flex-col p-4 gap-6 bg-surface-container/60 backdrop-blur-xl border-l border-white/10 select-none z-10 text-right">
      
      {/* Next Piece */}
      <div className="flex flex-col gap-2">
        <h3 className="font-mono text-[10px] font-bold text-on-surface-variant tracking-widest uppercase">
          NEXT PIECE
        </h3>
        <div className="bg-white/5 border border-white/10 aspect-square rounded-xl flex items-center justify-center relative overflow-hidden p-4 group">
          <div className="absolute -inset-1 bg-primary/5 blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
          <div className="relative z-10 flex items-center justify-center min-h-[80px]">
            {renderPreviewGrid(nextPieceType, false)}
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/3 to-transparent pointer-events-none" />
        </div>
      </div>

      {/* Hold Piece */}
      <div className="flex flex-col gap-2">
        <h3 className="font-mono text-[10px] font-bold text-on-surface-variant tracking-widest uppercase">
          HOLD
        </h3>
        <div className="bg-white/5 border border-white/10 aspect-square rounded-xl flex items-center justify-center relative overflow-hidden p-4 group">
          <div className="absolute -inset-1 bg-secondary/5 blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
          <div className="relative z-10 flex items-center justify-center min-h-[80px]">
            {renderPreviewGrid(holdPieceType, !canHold)}
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/3 to-transparent pointer-events-none" />
        </div>
      </div>

      {/* Game Stats Telemetry */}
      <div className="flex-1 flex flex-col justify-end gap-6 mb-2">
        <div>
          <p className="font-mono text-[10px] text-on-surface-variant tracking-widest font-bold mb-1">SCORE</p>
          <div className="font-mono text-3xl font-extrabold text-primary tracking-tight transition-all duration-300">
            {stats.score.toLocaleString('en-US', { minimumIntegerDigits: 6, useGrouping: false })}
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] text-on-surface-variant tracking-widest font-bold mb-1">LINES</p>
          <div className="font-mono text-xl font-bold text-on-surface">
            {stats.lines}
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] text-on-surface-variant tracking-widest font-bold mb-1">PPS (Speed)</p>
          <div className="font-mono text-lg font-bold text-secondary">
            {stats.pps.toFixed(2)}
          </div>
        </div>
      </div>
    </aside>
  );
}
