import { Chess, Square } from "chess.js";

const DEFAULT_MIN_ENGINE_ELO = 1320;
const MAX_BLUNDER_PROBABILITY = 0.9;

/**
 * Computes a blunder probability (0..0.9) for bots rated below Stockfish's
 * minimum UCI_Elo (~1320), scaling linearly down to ~90% at 0 ELO.
 */
export const getBlunderProbability = (
  elo: number,
  minEngineElo = DEFAULT_MIN_ENGINE_ELO
): number => {
  if (elo >= minEngineElo) return 0;
  const ratio = (minEngineElo - Math.max(0, elo)) / minEngineElo;
  return Math.min(MAX_BLUNDER_PROBABILITY, ratio * MAX_BLUNDER_PROBABILITY);
};

/** Picks a uniformly random legal move from the current position. */
export const pickRandomMove = (
  game: Chess
): { from: Square; to: Square; promotion?: string } | null => {
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;
  const move = moves[Math.floor(Math.random() * moves.length)];
  return {
    from: move.from,
    to: move.to,
    promotion: move.promotion,
  };
};
