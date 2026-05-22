import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameMode, GameStatus, Piece, PieceType, GameStats, Achievement } from './types';
import { 
  createGrid, 
  SHAPES, 
  COLOR_CLASSES, 
  checkCollision, 
  getGhostPosition, 
  GRID_WIDTH, 
  GRID_HEIGHT 
} from './utils';
import { useSound } from './hooks/useSound';

// Import newly created components
import Header from './components/Header';
import SidebarLeft from './components/SidebarLeft';
import SidebarRight from './components/SidebarRight';
import GameGrid from './components/GameGrid';
import GameOverModal from './components/GameOverModal';
import InfoOverlay from './components/InfoOverlay';

const DEFAULT_STATS: GameStats = {
  score: 0,
  lines: 0,
  level: 1,
  combo: 0,
  pps: 0.0,
  timeElapsed: 0,
  piecesPlaced: 0,
  backToBack: false,
  tSpins: 0,
};

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 't-spin-master',
    title: 'T-Spin Master',
    description: 'Perform 3 successful T-Spins',
    icon: 'sparkles',
    progress: 0,
    unlocked: false,
    color: '#8aebff',
  },
  {
    id: 'tetris-king',
    title: 'Tetris King',
    description: 'Clear 15 standard lines of bricks',
    icon: 'trophy',
    progress: 0,
    unlocked: false,
    color: '#ffb957',
  },
  {
    id: 'combo-god',
    title: 'Combo God',
    description: 'Reach a consecutive 4x combo rating',
    icon: 'flame',
    progress: 0,
    unlocked: false,
    color: '#ddb7ff',
  },
];

export default function App() {
  const { playSound } = useSound();

  // Volume & Sound Preference States
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('sound_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  // Game setup configs
  const [startLevel, setStartLevel] = useState(1);
  const [activeMode, setActiveMode] = useState<GameMode>('Classic');
  const [gameStatus, setGameStatus] = useState<GameStatus>('MENU');
  
  // HUD Overlays
  const [dialogOpened, setDialogOpened] = useState<'settings' | 'help' | null>(null);

  // Play Board States
  const [grid, setGrid] = useState(createGrid());
  const [activePiece, setActivePiece] = useState<Piece | null>(null);
  const [nextPieceType, setNextPieceType] = useState<PieceType | null>(null);
  const [holdPieceType, setHoldPieceType] = useState<PieceType | null>(null);
  const [canHold, setCanHold] = useState(true);
  const [clearingRows, setClearingRows] = useState<number[]>([]);

  // Telemetries & Metas
  const [stats, setStats] = useState<GameStats>(DEFAULT_STATS);
  const [xp, setXp] = useState(1450);
  const [xpNeeded] = useState(3000);
  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('neon_achievements');
    return saved ? JSON.parse(saved) : DEFAULT_ACHIEVEMENTS;
  });

  // Refs for tracking mutable loop states securely (avoiding stale loop scope variables)
  const statsRef = useRef<GameStats>(DEFAULT_STATS);
  const gridRef = useRef(grid);
  const activePieceRef = useRef(activePiece);
  const canHoldRef = useRef(canHold);
  const gameStatusRef = useRef(gameStatus);
  const pieceBagRef = useRef<PieceType[]>([]);

  // Keep references updated
  useEffect(() => { statsRef.current = stats; }, [stats]);
  useEffect(() => { gridRef.current = grid; }, [grid]);
  useEffect(() => { activePieceRef.current = activePiece; }, [activePiece]);
  useEffect(() => { canHoldRef.current = canHold; }, [canHold]);
  useEffect(() => { gameStatusRef.current = gameStatus; }, [gameStatus]);

  // Save Audio State changes safely
  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('sound_enabled', String(next));
      return next;
    });
  }, []);

  const triggerSound = useCallback((type: Parameters<typeof playSound>[0]) => {
    if (soundEnabled) {
      playSound(type);
    }
  }, [soundEnabled, playSound]);

  // Modern Tetris Bag Randomizer (7-bag system preventing repetition frustration)
  const getNextPieceFromBag = useCallback((): PieceType => {
    if (pieceBagRef.current.length === 0) {
      const bag: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
      // Shuffle modern standard random set
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      pieceBagRef.current = bag;
    }
    return pieceBagRef.current.pop()!;
  }, []);

  // Initialize a new Piece descriptor
  const createNewPiece = useCallback((type: PieceType): Piece => {
    // Center column calculations based on shape sizes
    const matrix = SHAPES[type];
    const width = matrix[0]?.length || 0;
    const startX = Math.floor((GRID_WIDTH - width) / 2);
    
    return {
      type,
      matrix,
      position: { x: startX, y: type === 'I' ? -1 : 0 },
      colorClass: COLOR_CLASSES[type],
    };
  }, []);

  // Update achievements progress
  const updateAchievement = useCallback((id: string, progressDelta: number, setDirectly?: boolean) => {
    setAchievements((prev) => {
      const updated = prev.map((ach) => {
        if (ach.id !== id) return ach;
        if (ach.unlocked) return ach;

        const nextProgress = setDirectly 
          ? Math.min(100, progressDelta) 
          : Math.min(100, ach.progress + progressDelta);

        const nowUnlocked = nextProgress >= 100;
        
        if (nowUnlocked && !ach.unlocked) {
          triggerSound('levelUp');
        }

        return {
          ...ach,
          progress: nextProgress,
          unlocked: nowUnlocked,
        };
      });
      localStorage.setItem('neon_achievements', JSON.stringify(updated));
      return updated;
    });
  }, [triggerSound]);

  // Switch or trigger game over sequence
  const executeGameOver = useCallback(() => {
    setGameStatus('GAMEOVER');
    triggerSound('gameover');
  }, [triggerSound]);

  // Set next falling piece or trigger gameover
  const spawnPiece = useCallback((currentType: PieceType, nextType: PieceType) => {
    const freshPiece = createNewPiece(currentType);

    // Initial boundary check: if collided instantly, the player is topped out (GameOver)
    if (checkCollision(freshPiece, gridRef.current)) {
      executeGameOver();
      return;
    }

    setActivePiece(freshPiece);
    setNextPieceType(nextType);
    setCanHold(true);

    setStats((p) => ({
      ...p,
      piecesPlaced: p.piecesPlaced + 1,
    }));
  }, [createNewPiece, executeGameOver]);

  // Rotates block matrix clockwise with wall kick support
  const rotatePiece = useCallback(() => {
    const current = activePieceRef.current;
    if (!current || gameStatusRef.current !== 'PLAYING') return;

    const n = current.matrix.length;
    // Rotate 2D array matrix clockwise
    const rotated = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        rotated[c][n - 1 - r] = current.matrix[r][c];
      }
    }

    const testPiece: Piece = {
      ...current,
      matrix: rotated,
    };

    // Standard Wall-kick tests: attempt rotate, then try sliding left/right/up to bypass collisions
    const kicks = [
      { x: 0, y: 0 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: -1 },
      { x: -2, y: 0 },
      { x: 2, y: 0 },
    ];

    let success = false;
    for (const kick of kicks) {
      if (!checkCollision(testPiece, gridRef.current, kick)) {
        testPiece.position = {
          x: current.position.x + kick.x,
          y: current.position.y + kick.y,
        };
        success = true;
        break;
      }
    }

    if (success) {
      setActivePiece(testPiece);
      triggerSound('rotate');

      // Basic T-Spin Detection check: if piece is a T and corners are surrounded upon successful rotation
      if (current.type === 'T') {
        const { x, y } = testPiece.position;
        // Count surrounding occupied tiles of the 4 corners around T's center (x+1, y), (x+1, y+2) etc.
        let occupiedCorners = 0;
        const corners = [
          { cx: x, cy: y },
          { cx: x + 2, cy: y },
          { cx: x, cy: y + 2 },
          { cx: x + 2, cy: y + 2 },
        ];

        corners.forEach(({ cx, cy }) => {
          if (cx < 0 || cx >= GRID_WIDTH || cy >= GRID_HEIGHT) {
            occupiedCorners++;
          } else if (cy >= 0 && gridRef.current[cy][cx] !== null) {
            occupiedCorners++;
          }
        });

        // T-Spins typically require at least 3 filled corners
        if (occupiedCorners >= 3) {
          setStats((p) => {
            const nextTSpins = p.tSpins + 1;
            // Unlocks progress bar for T-spin achievement
            updateAchievement('t-spin-master', (nextTSpins / 3) * 100, true);
            return { ...p, tSpins: nextTSpins };
          });
        }
      }
    }
  }, [triggerSound, updateAchievement]);

  // Slides block horizontally
  const movePiece = useCallback((dir: -1 | 1) => {
    const current = activePieceRef.current;
    if (!current || gameStatusRef.current !== 'PLAYING') return;

    if (!checkCollision(current, gridRef.current, { x: dir, y: 0 })) {
      setActivePiece({
        ...current,
        position: {
          x: current.position.x + dir,
          y: current.position.y,
        },
      });
      triggerSound('move');
    }
  }, [triggerSound]);

  // Move down one step (gravity)
  const stepDown = useCallback(() => {
    const current = activePieceRef.current;
    if (!current || gameStatusRef.current !== 'PLAYING') return false;

    // Standard gravity shift down
    if (!checkCollision(current, gridRef.current, { x: 0, y: 1 })) {
      setActivePiece({
        ...current,
        position: {
          x: current.position.x,
          y: current.position.y + 1,
        },
      });
      return true;
    }

    // No move possible: Lock current brick into grid place
    const nextGrid = gridRef.current.map((row) => [...row]);
    const { matrix, position, type } = current;

    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] !== 0) {
          const boardY = position.y + r;
          const boardX = position.x + c;
          if (boardY >= 0 && boardY < GRID_HEIGHT && boardX >= 0 && boardX < GRID_WIDTH) {
            nextGrid[boardY][boardX] = current.colorClass;
          }
        }
      }
    }

    // Identify filled rows cleared
    const rowsToClear: number[] = [];
    for (let r = 0; r < GRID_HEIGHT; r++) {
      if (nextGrid[r].every((cell) => cell !== null)) {
        rowsToClear.push(r);
      }
    }

    if (rowsToClear.length > 0) {
      setClearingRows(rowsToClear);
      triggerSound(rowsToClear.length === 4 ? 'tetris' : 'clear');

      // Briefly hold grid state to permit glowing clear animation
      setTimeout(() => {
        const clearedGrid = nextGrid.filter((_, idx) => !rowsToClear.includes(idx));
        const emptyRowsNeeded = GRID_HEIGHT - clearedGrid.length;
        const finalGrid = [
          ...Array.from({ length: emptyRowsNeeded }, () => Array(GRID_WIDTH).fill(null)),
          ...clearedGrid,
        ];

        setGrid(finalGrid);
        setClearingRows([]);

        // Calculate and increment score, track combos, back to back
        setStats((prev) => {
          const nextLines = prev.lines + rowsToClear.length;
          const levelsTriggered = Math.floor(nextLines / 10) + startLevel;
          const curCombo = prev.combo + 1;

          // Standard score calculation
          let basePoints = 0;
          switch (rowsToClear.length) {
            case 1: basePoints = 100 * levelsTriggered; break;
            case 2: basePoints = 300 * levelsTriggered; break;
            case 3: basePoints = 500 * levelsTriggered; break;
            case 4: basePoints = 800 * levelsTriggered; break;
          }

          // Combo Multiplier bonus points
          const comboBonus = curCombo > 1 ? (curCombo - 1) * 50 * levelsTriggered : 0;
          
          // Back-to-Back Tetris checks
          let b2bTriggered = false;
          let b2bBonus = 0;
          if (rowsToClear.length === 4) {
            if (prev.backToBack) {
              b2bTriggered = true;
              b2bBonus = 400 * levelsTriggered;
            } else {
              b2bTriggered = true;
            }
          }

          // Trigger Achievements completions
          updateAchievement('tetris-king', (nextLines / 15) * 100, true);
          if (curCombo >= 4) {
            updateAchievement('combo-god', 100, true);
          }

          return {
            ...prev,
            score: prev.score + basePoints + comboBonus + b2bBonus,
            lines: nextLines,
            level: levelsTriggered,
            combo: curCombo,
            backToBack: b2bTriggered,
          };
        });

        // Shift turn to incoming piece
        const nextInLine = getNextPieceFromBag();
        spawnPiece(nextPieceType || getNextPieceFromBag(), nextInLine);
      }, 200);

    } else {
      // No rows cleared: reset combo streak immediately, shift active pieces
      setGrid(nextGrid);
      setStats((prev) => ({ ...prev, combo: 0, backToBack: false }));
      
      const nextInLine = getNextPieceFromBag();
      spawnPiece(nextPieceType || getNextPieceFromBag(), nextInLine);
    }

    return false;
  }, [nextPieceType, spawnPiece, getNextPieceFromBag, triggerSound, updateAchievement, startLevel]);

  // softDrop moves piece down instantly but adds brief drop score points
  const softDrop = useCallback(() => {
    if (gameStatusRef.current !== 'PLAYING') return;
    const moved = stepDown();
    if (moved) {
      setStats((prev) => ({
        ...prev,
        score: prev.score + 1,
      }));
      triggerSound('move');
    }
  }, [stepDown, triggerSound]);

  // hardDrop triggers infinite dropdown steps instantly
  const hardDrop = useCallback(() => {
    const current = activePieceRef.current;
    if (!current || gameStatusRef.current !== 'PLAYING') return;

    const targetPos = getGhostPosition(current, gridRef.current);
    const dropDistance = targetPos.y - current.position.y;

    const nextGrid = gridRef.current.map((row) => [...row]);
    const { matrix, type } = current;

    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] !== 0) {
          const boardY = targetPos.y + r;
          const boardX = targetPos.x + c;
          if (boardY >= 0 && boardY < GRID_HEIGHT && boardX >= 0 && boardX < GRID_WIDTH) {
            nextGrid[boardY][boardX] = current.colorClass;
          }
        }
      }
    }

    triggerSound('drop');

    // Identify rows to clear immediately
    const rowsToClear: number[] = [];
    for (let r = 0; r < GRID_HEIGHT; r++) {
      if (nextGrid[r].every((cell) => cell !== null)) {
        rowsToClear.push(r);
      }
    }

    setStats((prev) => ({
      ...prev,
      score: prev.score + dropDistance * 2,
    }));

    if (rowsToClear.length > 0) {
      setClearingRows(rowsToClear);
      triggerSound(rowsToClear.length === 4 ? 'tetris' : 'clear');

      setTimeout(() => {
        const clearedGrid = nextGrid.filter((_, idx) => !rowsToClear.includes(idx));
        const emptyRowsNeeded = GRID_HEIGHT - clearedGrid.length;
        const finalGrid = [
          ...Array.from({ length: emptyRowsNeeded }, () => Array(GRID_WIDTH).fill(null)),
          ...clearedGrid,
        ];

        setGrid(finalGrid);
        setClearingRows([]);

        setStats((prev) => {
          const nextLines = prev.lines + rowsToClear.length;
          const levelsTriggered = Math.floor(nextLines / 10) + startLevel;
          const curCombo = prev.combo + 1;

          let basePoints = 0;
          switch (rowsToClear.length) {
            case 1: basePoints = 100 * levelsTriggered; break;
            case 2: basePoints = 300 * levelsTriggered; break;
            case 3: basePoints = 500 * levelsTriggered; break;
            case 4: basePoints = 800 * levelsTriggered; break;
          }

          const comboBonus = curCombo > 1 ? (curCombo - 1) * 50 * levelsTriggered : 0;
          let b2bTriggered = false;
          let b2bBonus = 0;
          if (rowsToClear.length === 4) {
            if (prev.backToBack) {
              b2bTriggered = true;
              b2bBonus = 400 * levelsTriggered;
            } else {
              b2bTriggered = true;
            }
          }

          // Updates Achievements trackers
          updateAchievement('tetris-king', (nextLines / 15) * 100, true);
          if (curCombo >= 4) {
            updateAchievement('combo-god', 100, true);
          }

          return {
            ...prev,
            lines: nextLines,
            level: levelsTriggered,
            score: prev.score + basePoints + comboBonus + b2bBonus,
            combo: curCombo,
            backToBack: b2bTriggered,
          };
        });

        const nextInLine = getNextPieceFromBag();
        spawnPiece(nextPieceType || getNextPieceFromBag(), nextInLine);
      }, 200);

    } else {
      setGrid(nextGrid);
      setStats((prev) => ({ ...prev, combo: 0, backToBack: false }));
      const nextInLine = getNextPieceFromBag();
      spawnPiece(nextPieceType || getNextPieceFromBag(), nextInLine);
    }
  }, [nextPieceType, spawnPiece, getNextPieceFromBag, triggerSound, updateAchievement, startLevel]);

  // Hold piece swapping mechanic
  const holdPiece = useCallback(() => {
    const current = activePieceRef.current;
    if (!current || !canHoldRef.current || gameStatusRef.current !== 'PLAYING') return;

    triggerSound('rotate');
    const previousHold = holdPieceType;
    setHoldPieceType(current.type);
    setCanHold(false);

    if (previousHold) {
      // Swaps hold piece
      const freshPiece = createNewPiece(previousHold);
      setActivePiece(freshPiece);
    } else {
      // Draw new piece
      const freshType = nextPieceType || getNextPieceFromBag();
      const freshPiece = createNewPiece(freshType);
      setActivePiece(freshPiece);
      setNextPieceType(getNextPieceFromBag());
    }
  }, [holdPieceType, nextPieceType, createNewPiece, getNextPieceFromBag, triggerSound]);

  // Pause / Resume controllers
  const togglePause = useCallback(() => {
    if (gameStatusRef.current === 'PLAYING') {
      setGameStatus('PAUSED');
      triggerSound('click');
    } else if (gameStatusRef.current === 'PAUSED') {
      setGameStatus('PLAYING');
      triggerSound('click');
    }
  }, [triggerSound]);

  // Start a fresh match
  const handleStartGame = useCallback(() => {
    triggerSound('levelUp');
    pieceBagRef.current = []; // Clear old piece generation bags
    
    const initialFirst = getNextPieceFromBag();
    const initialSecond = getNextPieceFromBag();

    setGrid(createGrid());
    setHoldPieceType(null);
    setStats({
      ...DEFAULT_STATS,
      level: startLevel,
    });
    setCanHold(true);
    setClearingRows([]);
    setGameStatus('PLAYING');

    spawnPiece(initialFirst, initialSecond);
  }, [startLevel, spawnPiece, getNextPieceFromBag, triggerSound]);

  const handleStartPauseToggle = useCallback(() => {
    if (gameStatus === 'MENU' || gameStatus === 'GAMEOVER') {
      handleStartGame();
    } else {
      togglePause();
    }
  }, [gameStatus, handleStartGame, togglePause]);

  // Game Gravitational Tickers
  useEffect(() => {
    if (gameStatus !== 'PLAYING') return;

    // Gravity speed interval reduces as Levels advance
    const currentLevel = stats.level;
    const intervalMs = Math.max(80, 1000 - (currentLevel - 1) * 80);

    const gravTimer = setInterval(() => {
      // Advance step down
      stepDown();
    }, intervalMs);

    return () => clearInterval(gravTimer);
  }, [gameStatus, stats.level, stepDown]);

  // Statistics clock updating timer / Pieces Per Second (PPS) calculator
  useEffect(() => {
    if (gameStatus !== 'PLAYING') return;

    const clockTimer = setInterval(() => {
      setStats((prev) => {
        const nextTime = prev.timeElapsed + 1;
        const nextPps = nextTime > 0 ? prev.piecesPlaced / nextTime : 0.0;
        return {
          ...prev,
          timeElapsed: nextTime,
          pps: nextPps,
        };
      });
    }, 1000);

    return () => clearInterval(clockTimer);
  }, [gameStatus]);

  // Track global key binds comfortably
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (dialogOpened !== null) return; // Prevent board inputs if popup/setting is active
      
      const key = e.key.toLowerCase();
      
      if (key === 'p' || e.key === 'Escape') {
        e.preventDefault();
        togglePause();
        return;
      }

      if (gameStatusRef.current !== 'PLAYING') return;

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          movePiece(-1);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          movePiece(1);
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
        case 'x':
        case 'X':
          e.preventDefault();
          rotatePiece();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          softDrop();
          break;
        case ' ': // Space bar
          e.preventDefault();
          hardDrop();
          break;
        case 'Shift':
        case 'c':
        case 'C':
          e.preventDefault();
          holdPiece();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePiece, rotatePiece, softDrop, hardDrop, holdPiece, togglePause, dialogOpened]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background font-sans overflow-hidden select-none relative">
      
      {/* Background neon grid vector ambient */}
      <div className="fixed inset-0 pointer-events-none opacity-15 overflow-hidden z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#2fd9f415_0%,transparent_70%)]" />
        <div 
          className="absolute inset-0" 
          style={{ 
            backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1.5px, transparent 1.5px)', 
            backgroundSize: '36px 36px' 
          }} 
        />
      </div>

      {/* Top Main Navigation Bar */}
      <Header 
        activeMode={activeMode}
        onModeChange={(mode) => {
          setActiveMode(mode);
          triggerSound('click');
        }}
        onSettingsClick={() => setDialogOpened('settings')}
        onHelpClick={() => setDialogOpened('help')}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />

      {/* Center application workspace */}
      <main className="relative z-10 flex-1 flex flex-row items-stretch pt-16 h-[calc(100vh-40px)] select-none">
        
        {/* Left Side: stats, profile, rewards, action buttons */}
        <SidebarLeft 
          level={stats.level}
          xp={xp + (stats.score % 1000)} // Dynamic visual XP growth
          xpNeeded={xpNeeded}
          achievements={achievements}
          gameStatus={gameStatus}
          onStartPauseToggle={handleStartPauseToggle}
          onAchievementClick={() => triggerSound('click')}
        />

        {/* Tetris Board Space Canvas */}
        <GameGrid 
          grid={grid}
          activePiece={activePiece}
          clearingRows={clearingRows}
          combo={stats.combo}
          backToBack={stats.backToBack}
          gameStatus={gameStatus}
        />

        {/* Right HUD Column: next, hold pocket, numbers statistics */}
        <SidebarRight 
          nextPieceType={nextPieceType}
          holdPieceType={holdPieceType}
          stats={stats}
          canHold={canHold}
        />

        {/* GameOver Window Screen Overlay */}
        <AnimatePresence>
          {gameStatus === 'GAMEOVER' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30"
            >
              <GameOverModal 
                stats={stats}
                onRetry={handleStartGame}
                onBackToMenu={() => {
                  setGameStatus('MENU');
                  setGrid(createGrid());
                  setActivePiece(null);
                  setNextPieceType(null);
                  setHoldPieceType(null);
                  triggerSound('click');
                }}
                gameMode={activeMode}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Overlay Modals Dialog (Help/Settings) */}
        {dialogOpened !== null && (
          <InfoOverlay 
            type={dialogOpened}
            onClose={() => setDialogOpened(null)}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
            startLevel={startLevel}
            onStartLevelChange={(lv) => {
              setStartLevel(lv);
              setStats((p) => ({ ...p, level: lv }));
              triggerSound('click');
            }}
          />
        )}
      </main>

      {/* Footer / Control Guide toolbar */}
      <footer className="h-10 px-6 flex items-center justify-center gap-8 bg-surface-container-lowest border-t border-white/5 z-20 select-none">
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-0.5 rounded bg-surface-variant text-on-surface-variant font-mono text-[9px] font-bold">WASD / ARROWS</kbd>
          <span className="text-[9px] text-on-surface-variant font-mono tracking-widest leading-none">MOVE</span>
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-0.5 rounded bg-surface-variant text-on-surface-variant font-mono text-[9px] font-bold">SPACE</kbd>
          <span className="text-[9px] text-on-surface-variant font-mono tracking-widest leading-none">HARD DROP</span>
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-0.5 rounded bg-surface-variant text-on-surface-variant font-mono text-[9px] font-bold">SHIFT / C</kbd>
          <span className="text-[9px] text-on-surface-variant font-mono tracking-widest leading-none">HOLD</span>
        </div>
      </footer>
    </div>
  );
}
