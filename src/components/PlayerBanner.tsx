import { PIECE_IMAGES, PIECE_ORDER } from "@/constants/pieces";
import { PlayerInfo } from "@/types";
import { Image } from "expo-image";
import { Text, View } from "react-native";

const PlayerBanner = ({
  name,
  elo,
  avatar,
  active = false,
  material,
}: PlayerInfo) => {
  return (
    <View
      className={`flex-row items-center justify-between border-2 px-2.5 py-1.5 ${
        active
          ? "border-chrome-400 bg-surface-elevated"
          : "border-border-hard bg-surface"
      }`}
    >
      <View className="flex-1 flex-row items-center gap-2.5 pr-2">
        <View
          className={`h-9 w-9 overflow-hidden border-2 bg-paper ${
            active ? "border-chrome-400" : "border-border-hard"
          }`}
        >
          <Image
            source={avatar}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
          />
        </View>

        <View className="flex-1 justify-center">
          <Text
            numberOfLines={1}
            className="font-serif text-lg leading-tight text-ink"
          >
            {name}
          </Text>

          {material &&
          (PIECE_ORDER.some((type) => material.counts[type] > 0) ||
            material.advantage > 0) ? (
            <View
              className="mt-0.5 min-h-[16px] flex-row flex-wrap items-center"
              style={{ marginLeft: -4 }}
            >
              {(() => {
                const groups = PIECE_ORDER.filter(
                  (type) => material.counts[type] > 0
                );
                return groups.map((type, groupIdx) => {
                  const count = material.counts[type];
                  return (
                    <View
                      key={type}
                      className="flex-row items-center"
                      style={{ marginLeft: groupIdx === 0 ? 0 : -4 }}
                    >
                      {Array.from({ length: count }).map((_, idx) => (
                        <Image
                          key={idx}
                          source={
                            PIECE_IMAGES[`${material.capturedColor}${type}`]
                          }
                          style={{
                            width: 16,
                            height: 16,
                            marginLeft: idx === 0 ? 0 : -10,
                          }}
                          contentFit="contain"
                        />
                      ))}
                    </View>
                  );
                });
              })()}

              {material.advantage > 0 && (
                <Text className="ml-0.5 font-sans-semibold text-xs text-ink-dim">
                  +{material.advantage}
                </Text>
              )}
            </View>
          ) : (
            <View className="mt-0.5 min-h-[16px]" />
          )}
        </View>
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
