import { UseBoardDragOptions } from "@/types";
import { getPieceKeyAt, PIECE_SIZE_RATIO, squareFromCoords } from "@/utils/board.utils";
import { Square } from "chess.js";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Gesture } from "react-native-gesture-handler";
import {
	runOnJS,
	useAnimatedStyle,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";

// After an accepted drop the floating piece stays on the target square until the
// board has re-rendered with the new FEN, then lingers briefly so the freshly
// mounted piece image is on screen before the floating copy goes away.
const SETTLE_GRACE_MS = 60;
// Safety net: never leave the floating piece up if the board doesn't update.
const SETTLE_TIMEOUT_MS = 400;
const DRAG_LIFT_SCALE = 1.15;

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
	const settlingRef = useRef(false);
	const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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
	const dragScale = useSharedValue(DRAG_LIFT_SCALE);

	const clearSettleTimer = useCallback(() => {
		if (settleTimerRef.current) {
			clearTimeout(settleTimerRef.current);
			settleTimerRef.current = null;
		}
	}, []);

	const clearDrag = useCallback(() => {
		clearSettleTimer();
		settlingRef.current = false;
		dragFromRef.current = null;
		isActive.value = false;
		setDragging(null);
	}, [isActive, clearSettleTimer]);

	// Once the board re-renders with the new position, release the floating piece.
	useLayoutEffect(() => {
		if (!settlingRef.current) return;
		settlingRef.current = false;
		clearSettleTimer();
		settleTimerRef.current = setTimeout(clearDrag, SETTLE_GRACE_MS);
	}, [rows, clearDrag, clearSettleTimer]);

	useEffect(() => clearSettleTimer, [clearSettleTimer]);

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

		clearSettleTimer();
		settlingRef.current = false;
		dragFromRef.current = from;
		setDragging({ from, pieceKey });
	}, [clearSettleTimer]);

	const handleDragEnd = useCallback(
		(x: number, y: number) => {
			const from = dragFromRef.current;
			if (!from) {
				clearDrag();
				return;
			}

			const to = squareFromCoords(x, y, sqRef.current, flippedRef.current);
			const accepted = Boolean(
				to && onPieceDropRef.current && onPieceDropRef.current(from, to)
			);

			if (!accepted) {
				clearDrag();
				return;
			}

			// Keep the floating piece parked on the target square (and the origin
			// hidden) until the new position is actually on screen.
			settlingRef.current = true;
			dragScale.value = withTiming(1, { duration: 80 });
			clearSettleTimer();
			settleTimerRef.current = setTimeout(clearDrag, SETTLE_TIMEOUT_MS);
		},
		[clearDrag, clearSettleTimer, dragScale]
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
				dragScale.value = withTiming(DRAG_LIFT_SCALE, { duration: 80 });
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
		dragScale,
		dragX,
		dragY,
		hoverCol,
		hoverRow,
		handleDragStart,
		handleDragEnd,
		clearDrag,
		handleTap,
	]);

	// Same size as a resting piece; the lift is done with a scale transform.
	const floatingSize = sq * PIECE_SIZE_RATIO;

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
			{ scale: dragScale.value },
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
