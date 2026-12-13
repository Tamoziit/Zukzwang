import Board from "@/components/Board";
import BrutalButton from "@/components/BrutalButton";
import Header from "@/components/Header";
import useChessGame from "@/hooks/useChessGame";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const g = useChessGame();

  return (
    <SafeAreaView className="flex-1 bg-paper">
      <Header />
      <View className="flex-1 justify-center gap-5 px-4">
        <View className="brutal-panel flex-row items-center justify-between">
          <View className="flex-1 gap-0.5 pr-3">
            <Text className="font-sans-bold text-xs uppercase tracking-widest text-abyss-300">
              Match Status
            </Text>
            <Text className="font-serif text-2xl text-ink">{g.status}</Text>
          </View>

          <View className="brutal-tag-chrome -rotate-2">
            <Text className="font-sans-bold text-xs uppercase tracking-wider text-ink-dark">
              Live
            </Text>
          </View>
        </View>

        <Board
          fen={g.fen}
          selected={g.selected}
          legalMoves={g.legalMoves}
          lastMove={g.lastMove}
          onSquarePress={g.onSquarePress}
        />

        <View className="flex-row justify-center gap-4">
          <BrutalButton
            label="Undo"
            onPress={g.undo}
            variant="chrome"
            className="flex-1"
          />
          <BrutalButton
            label="New Game"
            onPress={g.reset}
            variant="sea"
            className="flex-1"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
