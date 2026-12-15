import { BoardProps } from "@/types";
import { Chess, Square } from "chess.js";
import { Image, ImageSource } from "expo-image";
import { Pressable, Text, useWindowDimensions, View } from "react-native";

const PIECE_IMAGES: Record<string, ImageSource> = {
  wk: require("@/assets/pieces/wk.png"),
  wq: require("@/assets/pieces/wq.png"),
  wr: require("@/assets/pieces/wr.png"),
  wb: require("@/assets/pieces/wb.png"),
  wn: require("@/assets/pieces/wn.png"),
  wp: require("@/assets/pieces/wp.png"),
  bk: require("@/assets/pieces/bk.png"),
  bq: require("@/assets/pieces/bq.png"),
  br: require("@/assets/pieces/br.png"),
  bb: require("@/assets/pieces/bb.png"),
  bn: require("@/assets/pieces/bn.png"),
  bp: require("@/assets/pieces/bp.png"),
};

const FILES = "abcdefgh";

const Board = ({
  fen,
  selected,
  legalMoves,
  lastMove,
  flipped = false,
  rotatePieces = false,
  onSquarePress,
}: BoardProps) => {
  const { width } = useWindowDimensions();
  const size = Math.floor(Math.min(width - 32, 520) / 8) * 8;
  const sq = size / 8;

  const rows = new Chess(fen).board();
  const ranks = flipped ? [...rows].reverse() : rows;
  const targets = new Set(legalMoves.map((m) => m.to));

  return (
    <View className="brutal-board-frame">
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

                return (
                  <Pressable
                    key={name}
                    onPress={() => onSquarePress(name)}
                    style={{ width: sq, height: sq }}
                    className={`items-center justify-center ${
                      dark ? "bg-grove-600" : "bg-board-light"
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
                        style={{
                          width: sq * 0.9,
                          height: sq * 0.9,
                          transform: [{ rotate: rotatePieces ? "180deg" : "0deg" }],
                        }}
                        contentFit="contain"
                      />
                    )}

                    {c === 0 && (
                      <Text
                        className={`pointer-events-none absolute left-1 top-0.5 font-sans-bold ${
                          dark ? "text-board-light" : "text-grove-600"
                        }`}
                        style={{ fontSize: Math.max(9, sq * 0.2), lineHeight: Math.max(11, sq * 0.22) }}
                      >
                        {rank}
                      </Text>
                    )}

                    {r === 7 && (
                      <Text
                        className={`pointer-events-none absolute bottom-0.5 right-1 font-sans-bold ${
                          dark ? "text-board-light" : "text-grove-600"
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
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default Board;
