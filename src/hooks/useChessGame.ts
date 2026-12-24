import { GameResult, MaterialState, MoveHistoryEntry, Options } from "@/types";
import { buildMoveHistory } from "@/utils/history.utils";
import { computeMaterialState } from "@/utils/material.util";
import { computeGameResult } from "@/utils/result.utils";
import { Chess, Color, DEFAULT_POSITION, Move, Square } from "chess.js";
import { useCallback, useMemo, useRef, useState } from "react";
import { Vibration } from "react-native";

const EMPTY_MOVES: Move[] = [];

const useChessGame = ({ humanColor }: Options = {}) => {
    const game = useRef(new Chess()).current;
    const [fen, setFen] = useState(game.fen());
    const [turn, setTurn] = useState<Color>(game.turn());
    const [history, setHistory] = useState<MoveHistoryEntry[]>(() => buildMoveHistory(game));
    const [viewIndex, setViewIndex] = useState<number | null>(null);
    const [lastMove, setLastMove] = useState<Move | null>(null);
    const [animateLastMove, setAnimateLastMove] = useState(false);
    const [gameResult, setGameResult] = useState<GameResult>(null);
    const [material, setMaterial] = useState<MaterialState>(() => computeMaterialState(game));
    const [selected, setSelected] = useState<Square | null>(null);

    const isViewingHistory = viewIndex !== null;

    const legalMoves = useMemo<Move[]>(
        () => (selected && !isViewingHistory ? game.moves({
            square: selected,
            verbose: true
        }) : EMPTY_MOVES),
        [selected, fen, isViewingHistory]
    );

    const isGameOver = gameResult !== null;

    const displayFen = useMemo(() => {
        if (viewIndex === null) return fen;
        if (viewIndex === -1) return DEFAULT_POSITION;
        return history[viewIndex]?.fen ?? fen;
    }, [viewIndex, fen, history]);

    const displayLastMove = useMemo(() => {
        if (viewIndex === null) return lastMove;
        if (viewIndex === -1) return null;
        return history[viewIndex]?.move ?? null;
    }, [viewIndex, lastMove, history]);

    const syncState = useCallback((animate = false) => {
        setFen(game.fen());
        setTurn(game.turn());
        const nextHistory = buildMoveHistory(game);
        setHistory(nextHistory);
        setLastMove(nextHistory[nextHistory.length - 1]?.move ?? null);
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
            if (isViewingHistory) return;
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
        [selected, legalMoves, isViewingHistory, humanColor, applyMove]
    );

    const canDragSquare = useCallback(
        (sq: Square) => {
            if (isViewingHistory) return false;
            if (game.isGameOver()) return false;
            if (humanColor && game.turn() !== humanColor) return false;
            const piece = game.get(sq);
            return Boolean(piece && piece.color === game.turn());
        },
        [humanColor, isViewingHistory]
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
            if (isViewingHistory) return false;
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
        [humanColor, applyMove, isViewingHistory]
    );

    const goToMove = useCallback(
        (index: number | null) => {
            setAnimateLastMove(false);
            setSelected(null);
            if (index === null || history.length === 0) {
                setViewIndex(null);
                return;
            }
            if (index >= history.length - 1) {
                setViewIndex(null);
                return;
            }
            setViewIndex(Math.max(-1, index));
        },
        [history.length]
    );

    const stepBackward = useCallback(() => {
        if (history.length === 0) return;
        const next = viewIndex === null ? history.length - 2 : viewIndex - 1;
        if (next < -1) return;
        goToMove(next);
    }, [history.length, viewIndex, goToMove]);

    const stepForward = useCallback(() => {
        if (viewIndex === null) return;
        const next = viewIndex + 1;
        goToMove(next >= history.length - 1 ? null : next);
    }, [history.length, viewIndex, goToMove]);

    const goToStart = useCallback(() => {
        if (history.length === 0) return;
        goToMove(-1);
    }, [history.length, goToMove]);

    const goToLatest = useCallback(() => {
        goToMove(null);
    }, [goToMove]);

    const canStepBack = history.length > 0 && viewIndex !== -1;
    const canStepForward = viewIndex !== null;

    const undo = useCallback((plies = 1) => {
        for (let i = 0; i < plies; i++) game.undo();
        setViewIndex(null);
        syncState();
    }, [syncState]);

    const reset = useCallback(() => {
        game.reset();
        setViewIndex(null);
        syncState();
    }, [syncState]);

    return {
        game,
        fen,
        displayFen,
        turn,
        history,
        viewIndex,
        isViewingHistory,
        canStepBack,
        canStepForward,
        selected: isViewingHistory ? null : selected,
        legalMoves,
        lastMove,
        displayLastMove,
        animateLastMove: isViewingHistory ? false : animateLastMove,
        status,
        isGameOver,
        gameResult,
        material,
        onSquarePress,
        canDragSquare,
        onPieceDragStart,
        onPieceDrop,
        applyMove,
        goToMove,
        stepBackward,
        stepForward,
        goToStart,
        goToLatest,
        undo,
        reset
    };
}

export default useChessGame;
