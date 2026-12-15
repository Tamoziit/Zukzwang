import GameView from "@/components/GameView";
import useBotGame from "@/hooks/useBotGame";
import { getBotById } from "@/utils/bot.utils";
import { router, useLocalSearchParams } from "expo-router";

const BotGameScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const preset = getBotById(id);
  const b = useBotGame(preset);

  const status =
    b.error ??
    (!b.ready
      ? `Starting ${preset.name}…`
      : b.thinking
        ? `${preset.name} is thinking…`
        : b.status);

  return (
    <GameView
      game={b}
      status={status}
      actions={[
        { label: "Bots", onPress: () => router.back(), variant: "abyss" },
        { label: "Undo", onPress: b.undo, variant: "chrome", disabled: !b.ready },
        { label: "New Game", onPress: b.reset, variant: "sea" },
      ]}
    />
  );
};

export default BotGameScreen;
