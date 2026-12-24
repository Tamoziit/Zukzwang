import { PIECE_IMAGES } from "@/constants/pieces";
import { MoveHistoryBarProps } from "@/types";
import { formatMovePrefix } from "@/utils/history.utils";
import { Image } from "expo-image";
import { ComponentRef, useEffect, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import NavButton from "./NavButton";

const MoveHistoryBar = ({
  history,
  viewIndex,
  canStepBack,
  canStepForward,
  onSelectMove,
  onStepBack,
  onStepForward,
  onGoToStart,
  onGoToLatest,
}: MoveHistoryBarProps) => {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const itemLayoutsRef = useRef<Record<number, { x: number; width: number }>>({});
  const scrollWidthRef = useRef(0);

  const activeIndex =
    viewIndex === null ? history.length - 1 : viewIndex;

  useEffect(() => {
    if (history.length === 0) return;

    if (viewIndex === null) {
      const id = requestAnimationFrame(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      });
      return () => cancelAnimationFrame(id);
    }

    if (viewIndex === -1) {
      scrollRef.current?.scrollTo({ x: 0, animated: true });
      return;
    }

    const layout = itemLayoutsRef.current[viewIndex];
    if (layout && scrollWidthRef.current > 0) {
      const targetX = Math.max(
        0,
        layout.x - scrollWidthRef.current / 2 + layout.width / 2
      );
      scrollRef.current?.scrollTo({ x: targetX, animated: true });
    }
  }, [history.length, viewIndex]);

  return (
    <View className="flex-row items-center gap-2 border-2 border-border-hard bg-surface px-2 py-1.5">
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onLayout={(e) => {
          scrollWidthRef.current = e.nativeEvent.layout.width;
        }}
        contentContainerStyle={{
          alignItems: "center",
          gap: 6,
          paddingRight: 4,
          flexGrow: history.length === 0 ? 1 : 0,
        }}
        className="flex-1"
      >
        {history.length === 0 ? (
          <Text className="px-1 font-sans text-xs text-ink-ghost">
            No moves played yet
          </Text>
        ) : (
          history.map((entry, index) => {
            const isActive = activeIndex === index;
            return (
              <Pressable
                key={`${index}-${entry.san}`}
                onPress={() => onSelectMove(index)}
                onLayout={(e) => {
                  itemLayoutsRef.current[index] = {
                    x: e.nativeEvent.layout.x,
                    width: e.nativeEvent.layout.width,
                  };
                }}
                accessibilityRole="button"
                accessibilityLabel={`Move ${formatMovePrefix(entry)} ${entry.san}`}
                className={`flex-row items-center gap-1 border px-2 py-1 ${
                  isActive
                    ? "border-chrome-400 bg-chrome-400"
                    : "border-border bg-paper active:bg-surface-elevated"
                }`}
              >
                <Text
                  className={`font-sans-bold text-xs ${
                    isActive ? "text-ink-dark" : "text-ink-dim"
                  }`}
                >
                  {formatMovePrefix(entry)}
                </Text>
                <Image
                  source={PIECE_IMAGES[`${entry.color}${entry.piece}`]}
                  transition={0}
                  style={{ width: 15, height: 15 }}
                  contentFit="contain"
                />
                <Text
                  className={`font-sans-semibold text-xs ${
                    isActive ? "text-ink-dark" : "text-ink"
                  }`}
                >
                  {entry.san}
                </Text>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <View className="flex-row items-center gap-1 border-l-2 border-border pl-2">
        <NavButton
          icon="play-skip-back"
          onPress={onGoToStart}
          disabled={!canStepBack}
          accessibilityLabel="Jump to start position"
        />
        <NavButton
          icon="chevron-back"
          onPress={onStepBack}
          disabled={!canStepBack}
          accessibilityLabel="Previous move"
        />
        <NavButton
          icon="chevron-forward"
          onPress={onStepForward}
          disabled={!canStepForward}
          accessibilityLabel="Next move"
        />
        <NavButton
          icon="play-skip-forward"
          onPress={onGoToLatest}
          disabled={!canStepForward}
          highlight={canStepForward}
          accessibilityLabel="Jump to latest move"
        />
      </View>
    </View>
  );
};

export default MoveHistoryBar;
