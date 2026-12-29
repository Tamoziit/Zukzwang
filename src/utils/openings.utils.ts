import openingsData from "@/data/openings.json";
import { MoveHistoryEntry, OpeningInfo } from "@/types";

const OPENINGS_BY_FEN = openingsData as Record<string, OpeningInfo>;

/** Strips halfmove and fullmove clocks so transpositions share one lookup key. */
export const normalizeFen = (fen: string): string =>
	fen.trim().split(/\s+/).slice(0, 4).join(" ");

/** Looks up the opening for a single FEN position, or null if not in book. */
export const getOpeningForFen = (fen: string): OpeningInfo | null => {
	if (!fen) return null;
	return OPENINGS_BY_FEN[normalizeFen(fen)] ?? null;
};

/**
 * Returns the deepest recognized opening reached up to `viewIndex`
 * (or the latest move when `viewIndex` is `null`).
 */
export const getOpeningForHistory = (
	history: MoveHistoryEntry[],
	viewIndex: number | null
): OpeningInfo | null => {
	if (history.length === 0 || viewIndex === -1) return null;

	const endIndex =
		viewIndex === null
			? history.length - 1
			: Math.min(viewIndex, history.length - 1);

	for (let i = endIndex; i >= 0; i--) {
		const match = getOpeningForFen(history[i].fen);
		if (match) return match;
	}

	return null;
};
