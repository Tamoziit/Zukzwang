import { BoardGrid } from "@/types";
import { Color, Square } from "chess.js";

export const FILES = "abcdefgh";
export const PIECE_SIZE_RATIO = 0.95;
/** Outer frame padding + border of Board's brutal-board-frame (p-1 = 8px + border-2 = 4px). */
export const BOARD_FRAME_CHROME = 12;

/** Computes the board pixel size (a multiple of 8) from the viewport width. */
export const getBoardSize = (width: number, maxSize?: number): number =>
  Math.floor(Math.min(maxSize ?? width - 20, 560) / 8) * 8;

/** Computes the outer width of the Board including its brutal-board-frame. */
export const getBoardFrameWidth = (width: number, maxSize?: number): number =>
  getBoardSize(width, maxSize) + BOARD_FRAME_CHROME;

/** Picks a random chess side ("w" or "b"). */
export const pickRandomColor = (): Color => (Math.random() < 0.5 ? "w" : "b");

/** Converts board-relative (x, y) coordinates into a chess Square, or null if out of bounds. */
export const squareFromCoords = (
  x: number,
  y: number,
  sq: number,
  flipped: boolean
): Square | null => {
  const c = Math.floor(x / sq);
  const r = Math.floor(y / sq);
  if (c < 0 || c > 7 || r < 0 || r > 7) return null;

  const file = flipped ? 7 - c : c;
  const rank = flipped ? r + 1 : 8 - r;
  return `${FILES[file]}${rank}` as Square;
};

/** Converts a chess Square into board-relative top-left (x, y) pixel coordinates. */
export const squareToCoords = (
  square: Square,
  sq: number,
  flipped: boolean
): { x: number; y: number } => {
  const file = FILES.indexOf(square[0]);
  const rank = Number(square[1]);
  const c = flipped ? 7 - file : file;
  const r = flipped ? rank - 1 : 8 - rank;
  return { x: c * sq, y: r * sq };
};

/** Returns the piece image key (e.g. "wp", "bk") at a given square, or null if empty. */
export const getPieceKeyAt = (rows: BoardGrid, sqName: Square): string | null => {
  for (const row of rows) {
    for (const cell of row) {
      if (cell && cell.square === sqName) {
        return `${cell.color}${cell.type}`;
      }
    }
  }
  return null;
};
