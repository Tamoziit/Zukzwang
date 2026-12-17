import { PIECE_VALUES } from "@/constants/pieces";
import { CapturedPieceType, MaterialState } from "@/types";
import { Chess } from "chess.js";

const emptyCounts = (): Record<CapturedPieceType, number> => ({
    p: 0,
    b: 0,
    n: 0,
    r: 0,
    q: 0,
});

export const computeMaterialState = (game: Chess): MaterialState => {
    const whiteCaptured = emptyCounts();
    const blackCaptured = emptyCounts();

    for (const move of game.history({ verbose: true })) {
        if (!move.captured || move.captured === "k") continue;
        if (move.color === "w") {
            whiteCaptured[move.captured] += 1;
        } else {
            blackCaptured[move.captured] += 1;
        }
    }

    let whiteBoard = 0;
    let blackBoard = 0;
    for (const row of game.board()) {
        for (const cell of row) {
            if (!cell) continue;
            const val = PIECE_VALUES[cell.type];
            if (cell.color === "w") whiteBoard += val;
            else blackBoard += val;
        }
    }

    const diff = whiteBoard - blackBoard;

    return {
        w: {
            capturedColor: "b",
            counts: whiteCaptured,
            advantage: diff > 0 ? diff : 0,
        },
        b: {
            capturedColor: "w",
            counts: blackCaptured,
            advantage: diff < 0 ? -diff : 0,
        },
    };
};