import AnimatedBoardPiece from "@/components/AnimatedBoardPiece";
import { PIECE_IMAGES } from "@/constants/pieces";
import { useBoardDrag } from "@/hooks/useBoardDrag";
import { useMoveAnimation } from "@/hooks/useMoveAnimation";
import { BoardProps } from "@/types";
import { FILES, getBoardSize, PIECE_SIZE_RATIO } from "@/utils/board.utils";
import { Chess, Square } from "chess.js";
import { Image } from "expo-image";
import { useMemo } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";

const Board = ({
  fen,
  selected,
  legalMoves,
  lastMove,
  animateLastMove = true,
  flipped = false,
  rotatePieces = false,
  maxSize,
  onSquarePress,
  canDragSquare,
  onPieceDragStart,
  onPieceDrop,
}: BoardProps) => {
  const { width } = useWindowDimensions();
  const size = getBoardSize(width, maxSize);
  const sq = size / 8;

  const { rows, checkedKingSquare } = useMemo(() => {
    const game = new Chess(fen);
    const boardRows = game.board();
    let checkSquare: Square | null = null;
    if (game.inCheck()) {
      const turn = game.turn();
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const piece = boardRows[r][c];
          if (piece && piece.type === "k" && piece.color === turn) {
            checkSquare = piece.square;
            break;
          }
        }
        if (checkSquare) break;
      }
    }
    return { rows: boardRows, checkedKingSquare: checkSquare };
  }, [fen]);
  const ranks = useMemo(
    () => (flipped ? [...rows].reverse() : rows),
    [rows, flipped]
  );
  const targets = useMemo(
    () => new Set(legalMoves.map((m) => m.to)),
    [legalMoves]
  );

  const { activePieces, progress, hiddenSquares } = useMoveAnimation({
    lastMove,
    animateLastMove,
    sq,
    flipped,
  });

  const { gesture, dragging, floatingStyle, hoverStyle } = useBoardDrag({
    sq,
    flipped,
    rotatePieces,
    rows,
    onSquarePress,
    canDragSquare,
    onPieceDragStart,
    onPieceDrop,
  });

  return (
    <View className="brutal-board-frame">
      <GestureDetector gesture={gesture}>
        <View style={{ width: size, height: size }}>
          {ranks.map((row, r) => {
            const cells = flipped ? [...row].reverse() : row;

            return (
              <View key={r} className="flex-row">
                {cells.map((cell, c) => {
                  const file = flipped ? 7 - c : c;
                  const rank = flipped ? r + 1 : 8 - r;
                  const name = `${FILES[file]}${rank}` as Square;
                  const dark = (file + rank) % 2 === 1;
                  const isLast =
                    lastMove?.from === name || lastMove?.to === name;
                  const isSelected = selected === name;
                  const isChecked = checkedKingSquare === name;
                  const isDraggedOrigin = dragging?.from === name;
                  const isAnimatedTarget = hiddenSquares.has(name);

                  return (
                    <View
                      key={name}
                      style={{ width: sq, height: sq }}
                      className={`items-center justify-center ${
                        isChecked
                          ? "bg-destructive"
                          : dark
                            ? "bg-grove-600"
                            : "bg-board-light"
                      }`}
                    >
                    {isLast && (
                      <View
                        pointerEvents="none"
                        className="absolute inset-0"
                        style={{ backgroundColor: "rgba(240, 170, 0, 0.35)" }}
                      />
                    )}
                    {isSelected && (
                      <View
                        pointerEvents="none"
                        className="absolute inset-0 border-2"
                        style={{
                          borderColor: "#2b71b6",
                          backgroundColor: "rgba(43, 113, 182, 0.45)",
                        }}
                      />
                    )}

                    {cell && (
                      <Image
                        source={PIECE_IMAGES[`${cell.color}${cell.type}`]}
                        transition={0}
                        style={{
                          width: sq * PIECE_SIZE_RATIO,
                          height: sq * PIECE_SIZE_RATIO,
                          opacity: isDraggedOrigin || isAnimatedTarget ? 0 : 1,
                          transform: [{ rotate: rotatePieces ? "180deg" : "0deg" }],
                        }}
                        contentFit="contain"
                      />
                    )}

                    {c === 0 && (
                      <Text
                        className={`pointer-events-none absolute left-1 top-0.5 font-sans-bold ${
                          dark || isChecked ? "text-board-light" : "text-grove-600"
                        }`}
                        style={{ fontSize: Math.max(9, sq * 0.2), lineHeight: Math.max(11, sq * 0.22) }}
                      >
                        {rank}
                      </Text>
                    )}

                    {r === 7 && (
                      <Text
                        className={`pointer-events-none absolute bottom-0.5 right-1 font-sans-bold ${
                          dark || isChecked ? "text-board-light" : "text-grove-600"
                        }`}
                        style={{ fontSize: Math.max(9, sq * 0.2), lineHeight: Math.max(11, sq * 0.22) }}
                      >
                        {FILES[file]}
                      </Text>
                    )}

                    {targets.has(name) && (
                      <View
                        pointerEvents="none"
                        className="absolute"
                        style={
                          cell
                            ? {
                                width: sq * 0.88,
                                height: sq * 0.88,
                                borderRadius: sq * 0.44,
                                borderWidth: Math.max(3, sq * 0.08),
                                borderColor: "rgba(21, 21, 16, 0.25)",
                              }
                            : {
                                width: sq * 0.28,
                                height: sq * 0.28,
                                borderRadius: sq * 0.14,
                                backgroundColor: "rgba(21, 21, 16, 0.25)",
                              }
                        }
                      />
                    )}
                    </View>
                  );
                })}
              </View>
            );
          })}

          {activePieces.map((piece) => (
            <AnimatedBoardPiece
              key={piece.toSquare}
              piece={piece}
              progress={progress}
              sq={sq}
              rotatePieces={rotatePieces}
            />
          ))}

          {dragging && (
            <>
              <Animated.View pointerEvents="none" style={hoverStyle} />
              <Animated.View pointerEvents="none" style={floatingStyle}>
                <Image
                  source={PIECE_IMAGES[dragging.pieceKey]}
                  transition={0}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="contain"
                />
              </Animated.View>
            </>
          )}
        </View>
      </GestureDetector>
    </View>
  );
};

export default Board;
