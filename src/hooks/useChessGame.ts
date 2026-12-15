import { useCallback, useMemo, useRef, useState } from "react";
import { Vibration } from "react-native";
import { Chess, Color, Move, Square } from "chess.js";

type Options = { humanColor?: Color }; // undefined = both sides (pass & play)

export type GameResult =
    | { type: "checkmate"; winner: Color }
    | { type: "stalemate" | "repetition" | "insufficient" | "draw"; winner: null }
    | null;

const computeGameResult = (game: Chess): GameResult => {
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

const useChessGame = ({ humanColor }: Options = {}) => {
    const game = useRef(new Chess()).current;
    const [fen, setFen] = useState(game.fen());
    const [turn, setTurn] = useState<Color>(game.turn());
    const [lastMove, setLastMove] = useState<Move | null>(null);
    const [gameResult, setGameResult] = useState<GameResult>(null);
    const [selected, setSelected] = useState<Square | null>(null);

    const legalMoves = useMemo<Move[]>(
        () => (selected ? game.moves({
            square: selected,
            verbose: true
        }) : []),
        [selected, fen]
    );

    const isGameOver = gameResult !== null;

    const syncState = useCallback(() => {
        setFen(game.fen());
        setTurn(game.turn());
        const hist = game.history({ verbose: true });
        setLastMove(hist[hist.length - 1] ?? null);
        setGameResult(computeGameResult(game));
        setSelected(null);
    }, []);

    const status = (() => {
        if (game.isCheckmate()) {
            return `Checkmate, ${game.turn() === "w" ? "Black" : "White"} wins`;
        }

        if (game.isStalemate()) {
            return "Draw by stalemate";
        }

        if (game.isThreefoldRepetition()) {
            return "Draw by repetition";
        }

        if (game.isInsufficientMaterial()) {
            return "Draw, insufficient material";
        }

        if (game.isDraw()) {
            return "Draw";
        }

        return `${game.turn() === "w" ? "White" : "Black"} to move${game.inCheck() ? " (check)" : ""
            }`;
    })();

    const applyMove = useCallback(
        (m: { from: Square; to: Square; promotion?: string }) => {
            try {
                game.move(m);
            } catch {
                return false;
            }
            syncState();
            if (game.inCheck()) {
                Vibration.vibrate(360);
            }
            return true;
        },
        [syncState]
    );

    const onSquarePress = useCallback(
        (sq: Square) => {
            if (game.isGameOver()) return;
            if (humanColor && game.turn() !== humanColor) return;

            if (selected) {
                const move = legalMoves.find((m) => m.to === sq);

                if (move) {
                    // TODO: promotion picker (auto-queen for now)
                    applyMove({ from: selected, to: sq, promotion: "q" });
                    return;
                }
            }

            const piece = game.get(sq);
            setSelected(piece && piece.color === game.turn() ? sq : null);
        },
        [selected, legalMoves]
    );

    const undo = useCallback((plies = 1) => {
        for (let i = 0; i < plies; i++) game.undo();
        syncState();
    }, [syncState]);

    const reset = useCallback(() => {
        game.reset();
        syncState();
    }, [syncState]);

    return {
        game,
        fen,
        turn,
        selected,
        legalMoves,
        lastMove,
        status,
        isGameOver,
        gameResult,
        onSquarePress,
        applyMove,
        undo,
        reset
    };
}

export default useChessGame;
