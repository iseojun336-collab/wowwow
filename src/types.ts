export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export type Matrix = (string | null)[][];

export interface Position {
  x: number;
  y: number;
}

export interface Piece {
  type: PieceType;
  matrix: number[][];
  position: Position;
  colorClass: string;
}

export type GameStatus = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export type GameMode = 'Classic' | 'Sprint' | 'Marathon' | 'Versus';

export interface GameStats {
  score: number;
  lines: number;
  level: number;
  combo: number;
  pps: number; // Pieces Per Second
  timeElapsed: number; // in seconds
  piecesPlaced: number;
  backToBack: boolean;
  tSpins: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number; // percentage 0-100
  unlocked: boolean;
  color: string;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  date: string;
  isCurrentUser?: boolean;
}
