import { MoveHistoryEntry } from "@/types";
import { Chess } from "chess.js";

/** Builds the ordered list of played moves with their resulting FENs. */
export const buildMoveHistory = (game: Chess): MoveHistoryEntry[] =>
	game.history({ verbose: true }).map((move, index) => ({
		moveNumber: Math.floor(index / 2) + 1,
		color: move.color,
		piece: move.piece,
		san: move.san,
		fen: move.after,
		move,
	}));

/** Formats the move number prefix (e.g. "1."). */
export const formatMovePrefix = (entry: MoveHistoryEntry): string =>
	`${entry.moveNumber}.`;
