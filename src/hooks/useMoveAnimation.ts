import { AnimatedPieceMove, UseMoveAnimationOptions } from "@/types";
import { squareToCoords } from "@/utils/board.utils";
import { Move, Square } from "chess.js";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  cancelAnimation,
  Easing,
  runOnJS,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const MOVE_ANIMATION_DURATION = 170;

const buildAnimatedPieces = (
  move: Move,
  sq: number,
  flipped: boolean
): AnimatedPieceMove[] => {
  const from = squareToCoords(move.from, sq, flipped);
  const to = squareToCoords(move.to, sq, flipped);
  const pieces: AnimatedPieceMove[] = [
    {
      fromX: from.x,
      fromY: from.y,
      toX: to.x,
      toY: to.y,
      toSquare: move.to,
      pieceKey: `${move.color}${move.promotion ?? move.piece}`,
    },
  ];

  // Animate the rook alongside the king on castling moves.
  const isKingside = move.flags.includes("k");
  const isQueenside = move.flags.includes("q");
  if (isKingside || isQueenside) {
    const rank = move.color === "w" ? "1" : "8";
    const rookFromSq = `${isKingside ? "h" : "a"}${rank}` as Square;
    const rookToSq = `${isKingside ? "f" : "d"}${rank}` as Square;
    const rookFrom = squareToCoords(rookFromSq, sq, flipped);
    const rookTo = squareToCoords(rookToSq, sq, flipped);

    pieces.push({
      fromX: rookFrom.x,
      fromY: rookFrom.y,
      toX: rookTo.x,
      toY: rookTo.y,
      toSquare: rookToSq,
      pieceKey: `${move.color}r`,
    });
  }

  return pieces;
};

/**
 * Animates non-drag chess moves (click-to-move and bot moves) smoothly across the board.
 */
export const useMoveAnimation = ({
  lastMove,
  animateLastMove = true,
  sq,
  flipped,
}: UseMoveAnimationOptions) => {
  const [activePieces, setActivePieces] = useState<AnimatedPieceMove[]>([]);
  const progress = useSharedValue(0);

  const isFirstRenderRef = useRef(true);
  const layoutRef = useRef({ sq, flipped });
  layoutRef.current = { sq, flipped };

  const clearAnimation = useCallback(() => {
    setActivePieces([]);
  }, []);

  const cancelMoveAnimation = useCallback(() => {
    cancelAnimation(progress);
    setActivePieces([]);
  }, [progress]);

  useLayoutEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (!lastMove || !animateLastMove) {
      cancelAnimation(progress);
      setActivePieces([]);
      return;
    }

    const { sq: currentSq, flipped: currentFlipped } = layoutRef.current;
    const pieces = buildAnimatedPieces(lastMove, currentSq, currentFlipped);

    cancelAnimation(progress);
    progress.value = 0;
    setActivePieces(pieces);
  }, [lastMove, animateLastMove, progress]);

  useEffect(() => {
    if (activePieces.length === 0) return;

    progress.value = withTiming(
      1,
      {
        duration: MOVE_ANIMATION_DURATION,
        easing: Easing.out(Easing.cubic),
      },
      (finished) => {
        if (finished) {
          runOnJS(clearAnimation)();
        }
      }
    );
  }, [activePieces, progress, clearAnimation]);

  const hiddenSquares = useMemo(
    () => new Set(activePieces.map((p) => p.toSquare)),
    [activePieces]
  );

  return {
    activePieces,
    progress,
    hiddenSquares,
    cancelMoveAnimation,
  };
};
