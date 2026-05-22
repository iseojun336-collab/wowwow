import { PieceType, Matrix, Position, Piece } from './types';

export const SHAPES: Record<PieceType, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

export const COLOR_CLASSES: Record<PieceType, string> = {
  I: 'piece-i',
  O: 'piece-o',
  T: 'piece-t',
  S: 'piece-s',
  Z: 'piece-z',
  J: 'piece-j',
  L: 'piece-l',
};

export const GRID_WIDTH = 10;
export const GRID_HEIGHT = 20;

export function createGrid(): Matrix {
  return Array.from({ length: GRID_HEIGHT }, () => Array(GRID_WIDTH).fill(null));
}

export function checkCollision(
  piece: Piece,
  grid: Matrix,
  offset: Position = { x: 0, y: 0 }
): boolean {
  const { matrix, position } = piece;
  const nextX = position.x + offset.x;
  const nextY = position.y + offset.y;

  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c] !== 0) {
        const boardX = nextX + c;
        const boardY = nextY + r;

        // Check horizontal boundary collisions
        if (boardX < 0 || boardX >= GRID_WIDTH) {
          return true;
        }

        // Check vertical boundary collisions
        if (boardY >= GRID_HEIGHT) {
          return true;
        }

        // Check collision with already set blocks
        if (boardY >= 0 && grid[boardY][boardX] !== null) {
          return true;
        }
      }
    }
  }

  return false;
}

export function getGhostPosition(piece: Piece, grid: Matrix): Position {
  const ghostPos = { ...piece.position };
  const testPiece = { ...piece, position: ghostPos };

  while (!checkCollision(testPiece, grid, { x: 0, y: 1 })) {
    ghostPos.y += 1;
    testPiece.position = ghostPos;
  }

  return ghostPos;
}
