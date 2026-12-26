import { ResultModalProps, ResultOutcome } from "@/types";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import BrutalButton from "./BrutalButton";

const OUTCOME_BADGE: Record<ResultOutcome, { label: string; style: string; text: string }> = {
  win: {
    label: "VICTORY",
    style: "border-ink-dark bg-chrome-400",
    text: "text-ink-dark",
  },
  loss: {
    label: "DEFEAT",
    style: "border-ink-dark bg-destructive",
    text: "text-ink",
  },
  draw: {
    label: "DRAW",
    style: "border-ink-dark bg-abyss-500",
    text: "text-ink",
  },
};

const ResultModal = ({
  visible,
  outcome,
  title,
  reason,
  player,
  opponent,
  onNewGame,
  onReview,
  onClose,
}: ResultModalProps) => {
  if (!visible) return null;

  const badge = OUTCOME_BADGE[outcome];

  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 50,
        elevation: 50,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        paddingHorizontal: 20,
      }}
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

      <View className="relative w-full max-w-sm">
        <View className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-chrome-400" />
        <View className="gap-4 border-2 border-border-hard bg-surface p-5">
          <View className="flex-row items-center justify-between">
            <View className={`border-2 px-3 py-1 -rotate-2 ${badge.style}`}>
              <Text className={`font-sans-bold text-xs uppercase tracking-widest ${badge.text}`}>
                {badge.label}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="border-2 border-border-hard bg-surface-elevated px-2.5 py-0.5"
            >
              <Text className="font-sans-bold text-xs uppercase tracking-wider text-ink-dim">
                X
              </Text>
            </Pressable>
          </View>

          <View className="gap-1">
            <Text className="font-serif text-3xl text-ink">{title}</Text>
            <Text className="font-sans text-sm text-ink-dim">{reason}</Text>
          </View>

          <View className="flex-row items-center justify-between border-2 border-border bg-paper px-3 py-3">
            <View className="flex-1 items-center gap-1.5">
              <View className="h-12 w-12 overflow-hidden rounded-full border-2 border-chrome-400">
                <Image
                  source={player.avatar}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                />
              </View>
              <Text numberOfLines={1} className="font-sans-bold text-xs text-ink">
                {player.name}
              </Text>
              <Text className="font-sans text-[11px] text-ink-dim">
                {player.elo}
              </Text>
            </View>

            <Text className="px-2 font-serif text-xl text-chrome-400">VS</Text>

            <View className="flex-1 items-center gap-1.5">
              <View className="h-12 w-12 overflow-hidden rounded-full border-2 border-border-hard">
                <Image
                  source={opponent.avatar}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                />
              </View>
              <Text numberOfLines={1} className="font-sans-bold text-xs text-ink">
                {opponent.name}
              </Text>
              <Text className="font-sans text-[11px] text-ink-dim">
                {opponent.elo}
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3">
            <BrutalButton
              label="Review"
              variant="abyss"
              onPress={onReview ?? onClose}
              className="flex-1"
            />
            <BrutalButton
              label="Play Again"
              variant="chrome"
              onPress={onNewGame}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default ResultModal;
