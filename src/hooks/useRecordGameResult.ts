import { insertGameRecord } from "@/db/records";
import { GameResult, RecordOutcome, UseRecordGameResultOptions } from "@/types";
import { Color } from "chess.js";
import { useEffect, useRef } from "react";

const toRecordOutcome = (
	gameResult: NonNullable<GameResult>,
	playerColor: Color
): RecordOutcome => {
	if (gameResult.type === "checkmate") {
		return gameResult.winner === playerColor ? "win" : "loss";
	}
	if (gameResult.type === "stalemate") {
		return "stalemate";
	}
	return "draw";
};

/** Persists a finished game's result to SQLite once per game completion. */
export const useRecordGameResult = ({
	gameResult,
	playerColor,
	mode,
	opponentName,
}: UseRecordGameResultOptions) => {
	const recordedRef = useRef(false);

	useEffect(() => {
		if (!gameResult) {
			recordedRef.current = false;
			return;
		}

		if (recordedRef.current) return;
		recordedRef.current = true;

		try {
			insertGameRecord({
				mode,
				playerColor,
				outcome: toRecordOutcome(gameResult, playerColor),
				resultType: gameResult.type,
				opponentName,
			});
		} catch {
			// Ignore storage write errors so end-of-game UI is unaffected
		}
	}, [gameResult, playerColor, mode, opponentName]);
};
