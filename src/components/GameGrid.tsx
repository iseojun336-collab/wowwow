import { Matrix, Piece, Position } from '../types';
import { COLOR_CLASSES, GRID_HEIGHT, GRID_WIDTH, getGhostPosition } from '../utils';

interface GameGridProps {
  grid: Matrix;
  activePiece: Piece | null;
  clearingRows: number[];
  combo: number;
  backToBack: boolean;
  gameStatus: string;
}

export default function GameGrid({
  grid,
  activePiece,
  clearingRows,
  combo,
  backToBack,
  gameStatus,
}: GameGridProps) {
  
  // Calculate ghost position
  const ghostPosition = activePiece ? getGhostPosition(activePiece, grid) : null;

  // Render cell grid combining grid base state + active falling block + ghost outline
  const renderGridCells = () => {
    // Generate a copy of the grid for rendering preview
    const renderGrid: (string | { isGhost: boolean; type: string } | null)[][] = grid.map((row) => [...row]);

    // 1. Overlay Ghost Piece (outlines only)
    if (activePiece && ghostPosition) {
      const { matrix, type } = activePiece;
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (matrix[r][c] !== 0) {
            const gy = ghostPosition.y + r;
            const gx = ghostPosition.x + c;
            if (gy >= 0 && gy < GRID_HEIGHT && gx >= 0 && gx < GRID_WIDTH) {
              // Ensure we don't overwrite set cells on the board
              if (grid[gy][gx] === null) {
                renderGrid[gy][gx] = { isGhost: true, type };
              }
            }
          }
        }
      }
    }

    // 2. Overlay Active Falling Piece
    if (activePiece) {
      const { matrix, position, type } = activePiece;
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (matrix[r][c] !== 0) {
            const py = position.y + r;
            const px = position.x + c;
            if (py >= 0 && py < GRID_HEIGHT && px >= 0 && px < GRID_WIDTH) {
              renderGrid[py][px] = COLOR_CLASSES[type];
            }
          }
        }
      }
    }

    // Convert into JSX divs
    const divs = [];
    for (let r = 0; r < GRID_HEIGHT; r++) {
      const isClearing = clearingRows.includes(r);
      for (let c = 0; c < GRID_WIDTH; c++) {
        const cell = renderGrid[r][c];
        let cellClass = 'bg-transparent border-[0.5px] border-white/[0.03] transition-colors';

        if (isClearing) {
          // Highlight cleared lines as flashing white rows
          cellClass = 'bg-white border-white animate-pulse shadow-[0_0_12px_rgba(255,255,255,0.8)] z-10';
        } else if (cell !== null) {
          if (typeof cell === 'object' && cell.isGhost) {
            // Styled ghost outline
            const type = cell.type;
            const borderColors: Record<string, string> = {
              I: 'border-[#2fd9f4]/40 bg-[#2fd9f4]/5',
              O: 'border-[#ffb957]/40 bg-[#ffb957]/5',
              T: 'border-[#ddb7ff]/40 bg-[#ddb7ff]/5',
              S: 'border-[#10b981]/40 bg-[#10b981]/5',
              Z: 'border-[#ef4444]/40 bg-[#ef4444]/5',
              J: 'border-[#3b82f6]/40 bg-[#3b82f6]/5',
              L: 'border-[#f97316]/40 bg-[#f97316]/5',
            };
            cellClass = `border-2 ${borderColors[type] || 'border-neutral-500/20'}`;
          } else {
            // Fixed or falling occupied cell
            cellClass = cell.toString();
          }
        }

        divs.push(
          <div
            key={`${r}-${c}`}
            className={`aspect-square rounded-[3px] shadow-sm transform transition-all duration-100 ${cellClass}`}
          />
        );
      }
    }

    return divs;
  };

  return (
    <section className="flex-1 flex items-center justify-center p-4 relative h-full">
      {/* Visual background guide behind the grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#2fd9f408_0%,transparent_60%)] pointer-events-none" />

      {/* Grid Container */}
      <div className="relative group max-w-full drop-shadow-2xl">
        {/* Perimeter glowing ambient container */}
        <div className="absolute -inset-1.5 bg-primary/20 rounded-md blur-xl opacity-40 group-hover:opacity-60 transition-opacity pointer-events-none" />
        
        <div 
          className="relative max-h-[70vh] aspect-[1/2] grid p-1 border-2 border-primary/90 bg-black/90 rounded-md shadow-[0_0_25px_rgba(47,217,244,0.25)] gap-[2px]"
          style={{
            gridTemplateColumns: `repeat(${GRID_WIDTH}, minmax(0, 1fr))`,
          }}
        >
          {renderGridCells()}

          {/* Interactive overlays like Pause or Menu message */}
          {gameStatus === 'PAUSED' && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center select-none z-20 gap-2">
              <span className="font-mono text-xl font-extrabold text-primary tracking-widest animate-pulse">PAUSED</span>
              <span className="font-sans text-xs text-on-surface-variant">Press START key or Resume to continue</span>
            </div>
          )}

          {gameStatus === 'MENU' && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center text-center select-none z-20 p-6 gap-3">
              <span className="font-mono text-2xl font-black text-primary tracking-widest uppercase">NEON ARCADE</span>
              <p className="font-sans text-xs text-on-surface-variant max-w-[200px]">
                Ready for the ultimate high-speed neon battle? Choose a mode and hit START!
              </p>
            </div>
          )}
        </div>

        {/* Floating Combos/Flags Panel (mockup details!) */}
        <div className="absolute -right-28 top-1/4 hidden xl:flex flex-col gap-4 pointer-events-none z-10 select-none">
          {combo > 1 && (
            <div className="glass-panel px-4 py-2 border border-primary/50 text-primary rounded-full flex items-center gap-1.5 animate-bounce shadow-[0_0_12px_rgba(47,217,244,0.3)] bg-surface/90">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
              <span className="font-mono text-xs font-bold italic tracking-wide">
                COMBO x{combo}
              </span>
            </div>
          )}
          {backToBack && (
            <div className="glass-panel px-4 py-2 border border-amber-500/50 text-amber-300 rounded-full flex items-center gap-1.5 shadow-[0_0_12px_rgba(245,158,11,0.3)] bg-surface/90">
              <span className="font-mono text-xs font-bold italic tracking-wide uppercase">
                B2B TETRIS
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
