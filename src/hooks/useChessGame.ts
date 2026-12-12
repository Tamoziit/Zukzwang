import { useCallback, useMemo, useRef, useState } from "react";
import { Chess, Move, Square } from "chess.js";

const useChessGame = () => {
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

    const onSquarePress = useCallback(
        (sq: Square) => {
            if (game.isGameOver()) return;

            if (selected) {
                const move = legalMoves.find((m) => m.to === sq);

                if (move) {
                    // TODO: promotion picker (auto-queen for now)
                    game.move({
                        from: selected,
                        to: sq,
                        promotion: "q"
                    });

                    setSelected(null);
                    setFen(game.fen());
                    return;
                }
            }

            const piece = game.get(sq);
            setSelected(piece && piece.color === game.turn() ? sq : null);
        },
        [selected, legalMoves]
    );

    const undo = () => {
        game.undo();
        setSelected(null);
        setFen(game.fen());
    }

    const reset = () => {
        game.reset();
        setSelected(null);
        setFen(game.fen());
    }

    return {
        game,
        fen,
        selected,
        legalMoves,
        lastMove,
        status,
        onSquarePress,
        undo,
        reset
    };
}

export default useChessGame;
