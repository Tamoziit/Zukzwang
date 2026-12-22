import { UseBoardDragOptions } from "@/types";
import { getPieceKeyAt, squareFromCoords } from "@/utils/board.utils";
import { Square } from "chess.js";
import { useCallback, useMemo, useRef, useState } from "react";
import { Gesture } from "react-native-gesture-handler";
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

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
  const sqRef = useRef(sq);
  const flippedRef = useRef(flipped);
  const rowsRef = useRef(rows);
  const onSquarePressRef = useRef(onSquarePress);
  const canDragSquareRef = useRef(canDragSquare);
  const onPieceDragStartRef = useRef(onPieceDragStart);
  const onPieceDropRef = useRef(onPieceDrop);

  sqRef.current = sq;
  flippedRef.current = flipped;
  rowsRef.current = rows;
  onSquarePressRef.current = onSquarePress;
  canDragSquareRef.current = canDragSquare;
  onPieceDragStartRef.current = onPieceDragStart;
  onPieceDropRef.current = onPieceDrop;

  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const hoverCol = useSharedValue(-1);
  const hoverRow = useSharedValue(-1);
  const isActive = useSharedValue(false);

  const clearDrag = useCallback(() => {
    dragFromRef.current = null;
    isActive.value = false;
    setDragging(null);
  }, [isActive]);

  const handleDragStart = useCallback((x: number, y: number) => {
    const from = squareFromCoords(x, y, sqRef.current, flippedRef.current);
    if (!from) return;

    const allowed = canDragSquareRef.current
      ? canDragSquareRef.current(from)
      : true;
    if (!allowed) return;

    const pieceKey = getPieceKeyAt(rowsRef.current, from);
    if (!pieceKey) return;

    if (onPieceDragStartRef.current && !onPieceDragStartRef.current(from)) {
      return;
    }

    dragFromRef.current = from;
    setDragging({ from, pieceKey });
  }, []);

  const handleDragEnd = useCallback(
    (x: number, y: number) => {
      const from = dragFromRef.current;
      if (!from) {
        clearDrag();
        return;
      }

      const to = squareFromCoords(x, y, sqRef.current, flippedRef.current);
      if (to && onPieceDropRef.current) {
        onPieceDropRef.current(from, to);
      }
      clearDrag();
    },
    [clearDrag]
  );

  const handleTap = useCallback((x: number, y: number) => {
    const target = squareFromCoords(x, y, sqRef.current, flippedRef.current);
    if (target) onSquarePressRef.current(target);
  }, []);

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
        hoverCol.value = -1;
        hoverRow.value = -1;
        const c = Math.floor(e.x / sq);
        const r = Math.floor(e.y / sq);
        if (c >= 0 && c <= 7 && r >= 0 && r <= 7) {
          dragX.value = (c + 0.5) * sq;
          dragY.value = (r + 0.5) * sq;
        }
        runOnJS(handleDragEnd)(e.x, e.y);
      })
      .onFinalize((_e, success) => {
        if (!success) {
          isActive.value = false;
          hoverCol.value = -1;
          hoverRow.value = -1;
          runOnJS(clearDrag)();
        }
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
