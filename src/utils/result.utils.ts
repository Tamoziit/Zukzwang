import { DRAW_REASONS } from "@/constants/results";
import { FormatResultOptions, FormattedResult, GameResult } from "@/types";
import { Chess } from "chess.js";

/** Computes the current game result from a chess.js instance. */
export const computeGameResult = (game: Chess): GameResult => {
  if (!game.isGameOver()) return null;
  if (game.isCheckmate()) {
    return {
      type: "checkmate",
      winner: game.turn() === "w" ? "b" : "w",
    };
  }
  if (game.isStalemate()) return { type: "stalemate", winner: null };
  if (game.isThreefoldRepetition()) return { type: "repetition", winner: null };
  if (game.isInsufficientMaterial()) return { type: "insufficient", winner: null };
  return { type: "draw", winner: null };
};

/** Formats a chess GameResult into modal display props for bot or PvP mode. */
export const formatGameResult = (
  gameResult: GameResult,
  options: FormatResultOptions
): FormattedResult | null => {
  if (!gameResult) return null;

  if (gameResult.type !== "checkmate") {
    return {
      outcome: "draw",
      title: "Draw",
      reason: DRAW_REASONS[gameResult.type],
    };
  }

  if (options.mode === "bot") {
    const humanColor = options.humanColor ?? "w";
    return gameResult.winner === humanColor
      ? {
          outcome: "win",
          title: "You Won!",
          reason: `Checkmate against ${options.botName}`,
        }
      : {
          outcome: "loss",
          title: "You Lost",
          reason: `${options.botName} won by checkmate`,
        };
  }

  const winnerName =
    gameResult.winner === "w" ? options.whiteName : options.blackName;
  return {
    outcome: "win",
    title: `${winnerName} Wins!`,
    reason: "By checkmate",
  };
};
