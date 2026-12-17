import GameView from "@/components/GameView";
import ResultModal from "@/components/ResultModal";
import { useProfile } from "@/context/ProfileContext";
import useBotGame from "@/hooks/useBotGame";
import { getBotById } from "@/utils/bot.utils";
import { getAvatarSource } from "@/utils/profile.utils";
import { formatGameResult } from "@/utils/result.utils";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

const BotGameScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const preset = getBotById(id);
  const b = useBotGame(preset);
  const { profile } = useProfile();

  const isGameOver = b.isGameOver;
  const [modalDismissed, setModalDismissed] = useState(false);

  useEffect(() => {
    if (!isGameOver) {
      setModalDismissed(false);
    }
  }, [isGameOver, b.fen]);

  const botPlayer = {
    name: preset.name,
    elo: preset.elo,
    avatar: preset.image,
    active: b.thinking && !isGameOver,
    material: b.material.b,
  };

  const humanPlayer = {
    name: profile.username,
    elo: profile.elo ?? 400,
    avatar: getAvatarSource(profile.avatarId),
    active: b.ready && !b.thinking && !isGameOver,
    material: b.material.w,
  };

  const result = formatGameResult(b.gameResult, {
    mode: "bot",
    botName: preset.name,
  });

  return (
    <>
      <GameView
        game={b}
        players={{ top: botPlayer, bottom: humanPlayer }}
        actions={[
          { label: "Bots", onPress: () => router.back(), variant: "abyss" },
          { label: "Undo", onPress: b.undo, variant: "chrome", disabled: !b.ready },
          { label: "New Game", onPress: b.reset, variant: "sea" },
        ]}
      />

      {result && (
        <ResultModal
          visible={!modalDismissed}
          outcome={result.outcome}
          title={result.title}
          reason={result.reason}
          player={humanPlayer}
          opponent={botPlayer}
          onNewGame={b.reset}
          onClose={() => setModalDismissed(true)}
        />
      )}
    </>
  );
};

export default BotGameScreen;
