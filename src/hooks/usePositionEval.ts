import { getEngine } from "@/engine";
import { PositionEval } from "@/types";
import { Chess, DEFAULT_POSITION } from "chess.js";
import { useEffect, useRef, useState } from "react";

const FULL_STRENGTH_ELO = 3200;
const EVAL_MOVETIME_MS = 800;

const getStaticEval = (fen: string): PositionEval | null => {
  if (fen === DEFAULT_POSITION) {
    return { type: "cp", value: 0 };
  }
  const chess = new Chess(fen);
  if (chess.isCheckmate()) {
    return {
      type: "mate",
      value: 0,
      winner: chess.turn() === "w" ? "b" : "w",
    };
  }
  if (chess.isDraw()) {
    return { type: "draw" };
  }
  return null;
};

/** Evaluates a FEN position using full-strength Stockfish with an in-memory FEN cache. */
export const usePositionEval = (fen: string) => {
  const cacheRef = useRef<Record<string, PositionEval>>({});
  const [evaluation, setEvaluation] = useState<PositionEval | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const staticEval = getStaticEval(fen);
    if (staticEval) {
      cacheRef.current[fen] = staticEval;
      setEvaluation(staticEval);
      setLoading(false);
      return;
    }

    const cached = cacheRef.current[fen];
    if (cached) {
      setEvaluation(cached);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const engine = getEngine();
    engine
      .ensureStrength(FULL_STRENGTH_ELO)
      .then(() =>
        engine.evaluatePosition(
          fen,
          { movetimeMs: EVAL_MOVETIME_MS },
          (partial) => {
            if (!cancelled) setEvaluation(partial);
          }
        )
      )
      .then((result) => {
        if (cancelled) return;
        cacheRef.current[fen] = result;
        setEvaluation(result);
      })
      .catch(() => {
        // Keep last visible evaluation if interrupted
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      engine.stop();
    };
  }, [fen]);

  return { evaluation, loading };
};
