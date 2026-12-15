import { PlayerInfo } from "@/types";
import { Image } from "expo-image";
import { Text, View } from "react-native";

const PlayerBanner = ({ name, elo, avatar, active = false }: PlayerInfo) => {
  return (
    <View
      className={`flex-row items-center justify-between border-2 px-3 py-2 ${
        active
          ? "border-chrome-400 bg-surface-elevated"
          : "border-border-hard bg-surface"
      }`}
    >
      <View className="flex-1 flex-row items-center gap-3 pr-2">
        <View
          className={`h-11 w-11 overflow-hidden border-2 bg-paper ${
            active ? "border-chrome-400" : "border-border-hard"
          }`}
        >
          <Image
            source={avatar}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
          />
        </View>

        <Text
          numberOfLines={1}
          className="flex-1 font-serif text-xl text-ink"
        >
          {name}
        </Text>
      </View>

      <View className="brutal-tag-chrome -rotate-2">
        <Text className="font-sans-bold text-xs uppercase tracking-wider text-ink-dark">
          {elo}
        </Text>
      </View>
    </View>
  );
};

export default PlayerBanner;
