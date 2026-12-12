import Board from "@/components/Board";
import useChessGame from "@/hooks/useChessGame";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const g = useChessGame();

  return (
    <SafeAreaView className="flex-1 bg-neutral-900">
      <View className="flex-1 justify-center gap-4">
        <Text className="text-center text-lg font-semibold text-white">
          {g.status}
        </Text>

        <Board
          fen={g.fen}
          selected={g.selected}
          legalMoves={g.legalMoves}
          lastMove={g.lastMove}
          onSquarePress={g.onSquarePress}
        />

        <View className="flex-row justify-center gap-3">
          {[["Undo", g.undo], ["New game", g.reset]].map(([label, fn]) => (
            <Pressable
              key={label as string}
              onPress={fn as () => void}
              className="rounded-lg bg-neutral-700 px-5 py-3 active:bg-neutral-600"
            >
              <Text className="text-white">{label as string}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}