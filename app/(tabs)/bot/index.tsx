import { BOTS } from "@/bots/presets";
import Header from "@/components/Header";
import { Href, router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const BotListScreen = () => {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <Header />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingVertical: 20, gap: 16 }}
      >
        <View className="gap-1">
          <Text className="font-sans-bold text-xs uppercase tracking-widest text-abyss-300">
            Select Opponent
          </Text>
          <Text className="font-serif text-3xl text-ink">Choose a Bot</Text>
        </View>

        <View className="gap-4">
          {BOTS.map((bot) => (
            <Pressable
              key={bot.id}
              onPress={() => router.push(`/bot/${bot.id}` as Href)}
              className="brutal-panel gap-2 active:translate-x-[2px] active:translate-y-[2px]"
            >
              <View className="flex-row items-center justify-between gap-2">
                <View className="flex-1">
                  <Text className="font-serif text-2xl text-ink">
                    {bot.name}
                  </Text>
                </View>

                <View className="flex-row items-center gap-2">
                  <View className="border-2 border-border-hard bg-grove-950 px-2.5 py-0.5">
                    <Text className="font-sans-bold text-xs uppercase tracking-wider text-ink">
                      {bot.elo} ELO
                    </Text>
                  </View>
                  <View className="brutal-tag-chrome -rotate-2">
                    <Text className="font-sans-bold text-xs uppercase tracking-wider text-ink-dark">
                      {bot.tag}
                    </Text>
                  </View>
                </View>
              </View>

              <Text className="font-sans text-sm text-ink-dim">
                {bot.description}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default BotListScreen;
