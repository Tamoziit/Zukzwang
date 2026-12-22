import { GameResult, MaterialState, Options } from "@/types";
import { computeMaterialState } from "@/utils/material.util";
import { computeGameResult } from "@/utils/result.utils";
import { Chess, Color, Move, Square } from "chess.js";
import { useCallback, useMemo, useRef, useState } from "react";
import { Vibration } from "react-native";

const useChessGame = ({ humanColor }: Options = {}) => {
    const game = useRef(new Chess()).current;
    const [fen, setFen] = useState(game.fen());
    const [turn, setTurn] = useState<Color>(game.turn());
    const [lastMove, setLastMove] = useState<Move | null>(null);
    const [animateLastMove, setAnimateLastMove] = useState(false);
    const [gameResult, setGameResult] = useState<GameResult>(null);
    const [material, setMaterial] = useState<MaterialState>(() => computeMaterialState(game));
    const [selected, setSelected] = useState<Square | null>(null);

    const legalMoves = useMemo<Move[]>(
        () => (selected ? game.moves({
            square: selected,
            verbose: true
        }) : []),
        [selected, fen]
    );

    const isGameOver = gameResult !== null;

    const syncState = useCallback((animate = false) => {
        setFen(game.fen());
        setTurn(game.turn());
        const hist = game.history({ verbose: true });
        setLastMove(hist[hist.length - 1] ?? null);
        setAnimateLastMove(animate);
        setGameResult(computeGameResult(game));
        setMaterial(computeMaterialState(game));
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
        (
            m: { from: Square; to: Square; promotion?: string },
            { animate = true }: { animate?: boolean } = {}
        ) => {
            try {
                game.move(m);
            } catch {
                return false;
            }
            syncState(animate);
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

    const canDragSquare = useCallback(
        (sq: Square) => {
            if (game.isGameOver()) return false;
            if (humanColor && game.turn() !== humanColor) return false;
            const piece = game.get(sq);
            return Boolean(piece && piece.color === game.turn());
        },
        [humanColor]
    );

    const onPieceDragStart = useCallback(
        (sq: Square) => {
            if (!canDragSquare(sq)) return false;
            setSelected(sq);
            return true;
        },
        [canDragSquare]
    );

    const onPieceDrop = useCallback(
        (from: Square, to: Square) => {
            if (game.isGameOver()) return false;
            if (humanColor && game.turn() !== humanColor) return false;
            if (from === to) return false;

            const isLegal = game
                .moves({ square: from, verbose: true })
                .some((m) => m.to === to);

            if (!isLegal) {
                setSelected(null);
                return false;
            }

            // TODO: promotion picker (auto-queen for now)
            return applyMove({ from, to, promotion: "q" }, { animate: false });
        },
        [humanColor, applyMove]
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
        animateLastMove,
        status,
        isGameOver,
        gameResult,
        material,
        onSquarePress,
        canDragSquare,
        onPieceDragStart,
        onPieceDrop,
        applyMove,
        undo,
        reset
    };
}

export default useChessGame;
