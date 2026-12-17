import { BoardGrid, UseBoardDragOptions } from "@/types";
import { squareFromCoords } from "@/utils/board.utils";
import { Square } from "chess.js";
import { useCallback, useMemo, useRef, useState } from "react";
import { Gesture } from "react-native-gesture-handler";
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

const getPieceKeyAt = (rows: BoardGrid, sqName: Square): string | null => {
  for (const row of rows) {
    for (const cell of row) {
      if (cell && cell.square === sqName) {
        return `${cell.color}${cell.type}`;
      }
    }
  }
  return null;
};

export const useBoardDrag = ({
  sq,
  flipped,
  rotatePieces,
  rows,
  onSquarePress,
  canDragSquare,
  onPieceDragStart,
  onPieceDrop,
}: UseBoardDragOptions) => {
  const [dragging, setDragging] = useState<{
    from: Square;
    pieceKey: string;
  } | null>(null);

  const dragFromRef = useRef<Square | null>(null);

  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const hoverCol = useSharedValue(-1);
  const hoverRow = useSharedValue(-1);
  const isActive = useSharedValue(false);

  const clearDrag = useCallback(() => {
    dragFromRef.current = null;
    setDragging(null);
  }, []);

  const handleDragStart = useCallback(
    (x: number, y: number) => {
      const from = squareFromCoords(x, y, sq, flipped);
      if (!from) return;

      const allowed = canDragSquare ? canDragSquare(from) : true;
      if (!allowed) return;

      const pieceKey = getPieceKeyAt(rows, from);
      if (!pieceKey) return;

      if (onPieceDragStart && !onPieceDragStart(from)) return;

      dragFromRef.current = from;
      setDragging({ from, pieceKey });
    },
    [sq, flipped, rows, canDragSquare, onPieceDragStart]
  );

  const handleDragEnd = useCallback(
    (x: number, y: number) => {
      const from = dragFromRef.current;
      if (!from) return;

      const to = squareFromCoords(x, y, sq, flipped);
      clearDrag();

      if (to && onPieceDrop) {
        onPieceDrop(from, to);
      }
    },
    [sq, flipped, clearDrag, onPieceDrop]
  );

  const handleTap = useCallback(
    (x: number, y: number) => {
      const target = squareFromCoords(x, y, sq, flipped);
      if (target) onSquarePress(target);
    },
    [sq, flipped, onSquarePress]
  );

  const gesture = useMemo(() => {
    const pan = Gesture.Pan()
      .minDistance(2)
      .onStart((e) => {
        isActive.value = true;
        dragX.value = e.x;
        dragY.value = e.y;
        const c = Math.floor(e.x / sq);
        const r = Math.floor(e.y / sq);
        hoverCol.value = c >= 0 && c <= 7 ? c : -1;
        hoverRow.value = r >= 0 && r <= 7 ? r : -1;
        runOnJS(handleDragStart)(e.x, e.y);
      })
      .onUpdate((e) => {
        dragX.value = e.x;
        dragY.value = e.y;
        const c = Math.floor(e.x / sq);
        const r = Math.floor(e.y / sq);
        hoverCol.value = c >= 0 && c <= 7 ? c : -1;
        hoverRow.value = r >= 0 && r <= 7 ? r : -1;
      })
      .onEnd((e) => {
        isActive.value = false;
        hoverCol.value = -1;
        hoverRow.value = -1;
        runOnJS(handleDragEnd)(e.x, e.y);
      })
      .onFinalize(() => {
        isActive.value = false;
        hoverCol.value = -1;
        hoverRow.value = -1;
        runOnJS(clearDrag)();
      });

    const tap = Gesture.Tap().onEnd((e, success) => {
      if (success) {
        runOnJS(handleTap)(e.x, e.y);
      }
    });

    return Gesture.Race(pan, tap);
  }, [
    sq,
    isActive,
    dragX,
    dragY,
    hoverCol,
    hoverRow,
    handleDragStart,
    handleDragEnd,
    clearDrag,
    handleTap,
  ]);

  const floatingSize = sq * 1.15;

  const floatingStyle = useAnimatedStyle(() => ({
    position: "absolute",
    left: 0,
    top: 0,
    width: floatingSize,
    height: floatingSize,
    opacity: isActive.value ? 1 : 0,
    transform: [
      { translateX: dragX.value - floatingSize / 2 },
      { translateY: dragY.value - floatingSize / 2 },
      { rotate: rotatePieces ? "180deg" : "0deg" },
    ],
  }));

  const hoverStyle = useAnimatedStyle(() => ({
    position: "absolute",
    left: 0,
    top: 0,
    width: sq,
    height: sq,
    borderWidth: 2,
    borderColor: "#f0aa00",
    opacity: isActive.value && hoverCol.value >= 0 ? 1 : 0,
    transform: [
      { translateX: hoverCol.value * sq },
      { translateY: hoverRow.value * sq },
    ],
  }));

  return {
    gesture,
    dragging,
    floatingStyle,
    hoverStyle,
  };
};
