import { MoveHistoryEntry, OpeningInfo } from "@/types";
import { getOpeningForHistory } from "@/utils/openings.utils";
import { useMemo } from "react";

/** Resolves the deepest recognized opening for the current game/review position. */
export const useOpening = (
	history: MoveHistoryEntry[],
	viewIndex: number | null
): OpeningInfo | null => {
	return useMemo(
		() => getOpeningForHistory(history, viewIndex),
		[history, viewIndex]
	);
};
