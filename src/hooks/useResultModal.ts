import { useEffect, useState } from "react";
import { MOVE_ANIMATION_DURATION } from "./useMoveAnimation";

// Wait for the final move animation to finish plus a brief pause to see the terminal position.
const RESULT_MODAL_DELAY = MOVE_ANIMATION_DURATION + 450;

/** Delays showing the game-over modal until the final move settles on the board. */
export const useResultModal = (isGameOver: boolean, fen: string) => {
	const [ready, setReady] = useState(false);
	const [dismissed, setDismissed] = useState(false);

	useEffect(() => {
		if (!isGameOver) {
			setReady(false);
			setDismissed(false);
			return;
		}

		const timer = setTimeout(() => setReady(true), RESULT_MODAL_DELAY);
		return () => clearTimeout(timer);
	}, [isGameOver, fen]);

	return {
		visible: ready && !dismissed,
		dismiss: () => setDismissed(true),
	};
};
