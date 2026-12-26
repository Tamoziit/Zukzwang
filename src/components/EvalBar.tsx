import { EvalBarProps } from "@/types";
import { evalToWhitePercent, formatEvalLabel } from "@/utils/engine.utils";
import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const EVAL_ANIMATION_DURATION = 240;

const EvalBar = ({
  evaluation,
  loading = false,
  width,
}: EvalBarProps) => {
  const whitePct = evalToWhitePercent(evaluation);
  const animatedPct = useSharedValue(whitePct);

  useEffect(() => {
    animatedPct.value = withTiming(whitePct, {
      duration: EVAL_ANIMATION_DURATION,
      easing: Easing.out(Easing.cubic),
    });
  }, [whitePct, animatedPct]);

  const whiteFillStyle = useAnimatedStyle(() => ({
    width: `${animatedPct.value}%`,
  }));

  const label = formatEvalLabel(evaluation);
  const whiteWinning = whitePct >= 50;

  return (
    <View
      style={{ width, height: 22 }}
      className="relative self-center overflow-hidden border-2 border-border-hard bg-paper"
    >
      {/* White always fills from the left; Black fills the remaining right half. */}
      <Animated.View
        style={[
          whiteFillStyle,
          {
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
          },
        ]}
        className="bg-board-light"
      />

      {/* Score label positioned in the winning side's end */}
      <View
        pointerEvents="none"
        className="absolute inset-y-0 justify-center"
        style={whiteWinning ? { left: 8 } : { right: 8 }}
      >
        <Text
          numberOfLines={1}
          className={`font-sans-bold text-[11px] ${
            whiteWinning ? "text-ink-dark" : "text-ink"
          }`}
          style={{ opacity: loading ? 0.6 : 1 }}
        >
          {label}
        </Text>
      </View>
    </View>
  );
};

export default EvalBar;
