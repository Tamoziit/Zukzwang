import { MoveHistoryEntry } from "@/types";
import { DEFAULT_POSITION } from "chess.js";
import { useCallback, useMemo, useState } from "react";

/** Manages non-mutating move navigation for a completed game's history. */
export const useReviewGame = (history: MoveHistoryEntry[]) => {
  const [viewIndex, setViewIndex] = useState<number | null>(() =>
    history.length > 0 ? -1 : null
  );

  const displayFen = useMemo(() => {
    if (history.length === 0 || viewIndex === -1) return DEFAULT_POSITION;
    if (viewIndex === null) return history[history.length - 1].fen;
    return history[viewIndex]?.fen ?? DEFAULT_POSITION;
  }, [history, viewIndex]);

  const displayLastMove = useMemo(() => {
    if (history.length === 0 || viewIndex === -1) return null;
    if (viewIndex === null) return history[history.length - 1].move;
    return history[viewIndex]?.move ?? null;
  }, [history, viewIndex]);

  const goToMove = useCallback(
    (index: number | null) => {
      if (index === null || history.length === 0 || index >= history.length - 1) {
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

  return {
    viewIndex,
    displayFen,
    displayLastMove,
    canStepBack,
    canStepForward,
    goToMove,
    stepBackward,
    stepForward,
    goToStart,
    goToLatest,
  };
};
