import { BrutalButtonProps, BrutalButtonVariant } from "@/types";
import { Pressable, Text, View } from "react-native";

const VARIANT_STYLES: Record<
  BrutalButtonVariant,
  { face: string; text: string }
> = {
  chrome: {
    face: "bg-chrome-400",
    text: "text-ink-dark",
  },
  sea: {
    face: "bg-sea-500",
    text: "text-ink",
  },
  abyss: {
    face: "bg-abyss-500",
    text: "text-ink",
  },
};

/** Two-layered neo-brutalist button with an offset lighter-grey underlay. */
const BrutalButton = ({
  label,
  onPress,
  variant = "chrome",
  disabled = false,
  className = "",
}: BrutalButtonProps) => {
  const styles = VARIANT_STYLES[variant];

  return (
    <View
      className={`relative ${className}`}
      style={disabled ? { opacity: 0.4 } : undefined}
    >
      <View className="absolute inset-0 translate-x-1 translate-y-1 border-2 border-ink-dark bg-underlay" />
      <Pressable
        onPress={onPress}
        disabled={disabled}
        className={`border-2 border-ink-dark px-2.5 py-3 active:translate-x-1 active:translate-y-1 ${styles.face}`}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          className={`text-center font-sans-bold text-xs uppercase tracking-wider ${styles.text}`}
        >
          {label}
        </Text>
      </Pressable>
    </View>
  );
};

export default BrutalButton;
