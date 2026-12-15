import { useProfile } from "@/context/ProfileContext";
import { HeaderProps } from "@/types";
import { getAvatarSource } from "@/utils/profile.utils";
import { Image } from "expo-image";
import { Href, router } from "expo-router";
import { Pressable, Text, View } from "react-native";

const Header = ({ title = "ZUKZWANG" }: HeaderProps) => {
  const { profile } = useProfile();

  return (
    <View className="brutal-header">
      <View className="flex-row items-center gap-3">
        <View className="border-2 border-border-hard bg-grove-950 p-0.5">
          <Image
            source={require("@/assets/icon.png")}
            style={{ width: 34, height: 34 }}
            contentFit="cover"
            accessibilityLabel={`${title} logo`}
          />
        </View>
        <Text className="font-serif text-2xl uppercase tracking-[0.14em] text-ink">
          {title.toUpperCase()}
        </Text>
      </View>

      <Pressable
        onPress={() => router.push("/profile" as Href)}
        accessibilityLabel="Open profile"
        className="h-10 w-10 overflow-hidden rounded-full border-2 border-chrome-400 bg-grove-950 active:opacity-80"
      >
        <Image
          source={getAvatarSource(profile.avatarId)}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
        />
      </Pressable>
    </View>
  );
};

export default Header;
