import { useCallback, useMemo, useRef, useState } from "react";
import { Chess, Color, Move, Square } from "chess.js";

type Options = { humanColor?: Color }; // undefined = both sides (pass & play)

const useChessGame = ({ humanColor }: Options = {}) => {
    const game = useRef(new Chess()).current;
    const [fen, setFen] = useState(game.fen());
    const [selected, setSelected] = useState<Square | null>(null);

    const legalMoves = useMemo<Move[]>(
        () => (selected ? game.moves({
            square: selected,
            verbose: true
        }) : []),
        [selected, fen]
    );

    const history = game.history({ verbose: true });
    const lastMove = history[history.length - 1] ?? null;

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
            setSelected(null);
            setFen(game.fen());
            return true;
        },
        []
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
        setSelected(null);
        setFen(game.fen());
    }, []);

    const reset = useCallback(() => {
        game.reset();
        setSelected(null);
        setFen(game.fen());
    }, []);

    return {
        game,
        fen,
        selected,
        legalMoves,
        lastMove,
        status,
        onSquarePress,
        applyMove,
        undo,
        reset
    };
}

export default useChessGame;
