import { BOTS } from "@/bots/presets";
import BotCard from "@/components/bots/BotCard";
import BotLineCard from "@/components/bots/BotLineCard";
import BrutalButton from "@/components/BrutalButton";
import Header from "@/components/Header";
import { BotPreset } from "@/types";
import { Href, router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const BOT_ROWS: BotPreset[][] = [];
for (let i = 0; i < BOTS.length; i += 2) {
  BOT_ROWS.push(BOTS.slice(i, i + 2));
}

const BotListScreen = () => {
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const selectedBot = BOTS.find((b) => b.id === selectedBotId) ?? null;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <Header />

      <ScrollView
        className="flex-1 px-3"
        contentContainerStyle={{ paddingVertical: 20, gap: 16 }}
      >
        <View className="gap-1 px-1">
          <Text className="font-sans-bold text-xs uppercase tracking-widest text-abyss-300">
            Select Opponent
          </Text>
          <Text className="font-serif text-3xl text-ink">Choose a Bot</Text>
        </View>

        <View className="gap-3.5">
          {BOT_ROWS.map((row, rowIdx) => (
            <View key={rowIdx} className="flex-row gap-3">
              {row.map((bot) => {
                const isSelected = bot.id === selectedBotId;

                return (
                  <BotCard
                    key={bot.id}
                    bot={bot}
                    isSelected={isSelected}
                    setSelectedBotId={setSelectedBotId}
                  />
                );
              })}

              {row.length === 1 && <View className="flex-1" />}
            </View>
          ))}
        </View>
      </ScrollView>

      {selectedBot && (
        <View className="gap-3 border-t-2 border-border bg-paper px-4 pb-4 pt-3">
          <BotLineCard
            selectedBot={selectedBot}
          />

          <BrutalButton
            label="PLAY THIS BOT"
            variant="chrome"
            onPress={() => router.push(`/bot/${selectedBot.id}` as Href)}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

export default BotListScreen;