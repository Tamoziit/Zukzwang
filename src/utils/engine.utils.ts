import { PositionEval } from "@/types";
import { Chess, Color, Square } from "chess.js";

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

const UCI_SCORE_REGEX = /\bscore\s+(cp|mate)\s+(-?\d+)/;

/**
 * Parses a Stockfish UCI `info` line and normalizes the score to White's perspective.
 * Positive values favor White; negative values favor Black.
 */
export const parseUciScore = (line: string, turn: Color): PositionEval | null => {
  const match = UCI_SCORE_REGEX.exec(line);
  if (!match) return null;

  const kind = match[1];
  const raw = Number(match[2]);
  const sign = turn === "w" ? 1 : -1;
  const normalized = raw * sign;

  if (kind === "cp") {
    return { type: "cp", value: normalized };
  }

  return {
    type: "mate",
    value: Math.abs(normalized),
    winner: normalized >= 0 ? "w" : "b",
  };
};

/** Converts a White-perspective PositionEval into a 0..100 percentage for White's bar. */
export const evalToWhitePercent = (evaluation: PositionEval | null): number => {
  if (!evaluation || evaluation.type === "draw") return 50;
  if (evaluation.type === "mate") {
    return evaluation.winner === "w" ? 100 : 0;
  }

  const pct = 50 + 50 * (2 / (1 + Math.exp(-0.004 * evaluation.value)) - 1);
  return Math.max(5, Math.min(95, pct));
};

/** Formats a PositionEval into a compact label (e.g. "+1.4", "M3", "1-0", "0-1", "1/2-1/2"). */
export const formatEvalLabel = (evaluation: PositionEval | null): string => {
  if (!evaluation) return "0.0";
  if (evaluation.type === "draw") return "1/2-1/2";
  if (evaluation.type === "mate") {
    if (evaluation.value === 0) {
      return evaluation.winner === "w" ? "1-0" : "0-1";
    }
    return `M${evaluation.value}`;
  }

  const pawns = evaluation.value / 100;
  if (Math.abs(pawns) < 0.05) return "0.0";
  const rounded = pawns.toFixed(1);
  return pawns > 0 ? `+${rounded}` : rounded;
};
