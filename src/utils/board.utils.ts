import { Square } from "chess.js";

export const FILES = "abcdefgh";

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
