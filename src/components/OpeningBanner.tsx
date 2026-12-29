import { OpeningBannerProps } from "@/types";
import { Text, View } from "react-native";

const OpeningBanner = ({ opening }: OpeningBannerProps) => {
  return (
    <View className="px-0.5 py-0.5">
      <Text
        numberOfLines={1}
        className={`font-sans-medium text-xs ${
          opening ? "text-ink-dim" : "text-ink-ghost"
        }`}
      >
        {opening ? opening.name : "Opening: —"}
      </Text>
    </View>
  );
};

export default OpeningBanner;
