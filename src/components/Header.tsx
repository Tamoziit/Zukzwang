import { Image } from "expo-image";
import { Text, View } from "react-native";

type HeaderProps = {
  title?: string;
};

const Header = ({ title = "ZUKZWANG" }: HeaderProps) => {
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

      <View className="border-2 border-chrome-400 bg-grove-950 px-3 py-1">
        <Text className="font-sans-bold text-xs uppercase tracking-widest text-chrome-200">
          1V1
        </Text>
      </View>
    </View>
  );
};

export default Header;
