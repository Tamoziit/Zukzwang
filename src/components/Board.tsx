import { BoardProps } from "@/types";
import { Chess, Square } from "chess.js";
import { Pressable, Text, useWindowDimensions, View } from "react-native";

const GLYPH: Record<string, string> = {
  k: "♚\uFE0E",
  q: "♛\uFE0E",
  r: "♜\uFE0E",
  b: "♝\uFE0E",
  n: "♞\uFE0E",
  p: "♟\uFE0E",
};

const FILES = "abcdefgh";

const Board = ({
  fen,
  selected,
  legalMoves,
  lastMove,
  flipped = false,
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
                      <View className="absolute inset-0 bg-chrome-400/35" />
                    )}
                    {isSelected && (
                      <View className="absolute inset-0 border-2 border-abyss-300 bg-abyss-300/45" />
                    )}

                    {cell && (
                      <Text
                        style={{
                          fontSize: sq * 0.78,
                          color: cell.color === "w" ? "#F5F0E8" : "#151510",
                          textShadowColor:
                            cell.color === "w" ? "#151510" : "#F5F0E8",
                          textShadowRadius: 2,
                        }}
                      >
                        {GLYPH[cell.type]}
                      </Text>
                    )}

                    {targets.has(name) && (
                      <View
                        className={
                          cell
                            ? "absolute inset-1 border-[3px] border-abyss-300 bg-transparent"
                            : "absolute border border-ink bg-abyss-500"
                        }
                        style={
                          cell
                            ? undefined
                            : { width: sq * 0.26, height: sq * 0.26 }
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
