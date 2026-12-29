import GameView from "@/components/GameView";
import ResultModal from "@/components/ResultModal";
import { useProfile } from "@/context/ProfileContext";
import { useReview } from "@/context/ReviewContext";
import useBotGame from "@/hooks/useBotGame";
import { useRecordGameResult } from "@/hooks/useRecordGameResult";
import { useResultModal } from "@/hooks/useResultModal";
import { getBotById } from "@/utils/bot.utils";
import { getAvatarSource } from "@/utils/profile.utils";
import { formatGameResult } from "@/utils/result.utils";
import { Href, router, useLocalSearchParams } from "expo-router";

const BotGameScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const preset = getBotById(id);
  const b = useBotGame(preset);
  const { profile } = useProfile();
  const { setSession } = useReview();

  const isGameOver = b.isGameOver;
  const resultModal = useResultModal(isGameOver, b.fen);

  useRecordGameResult({
    gameResult: b.gameResult,
    playerColor: b.humanColor,
    mode: "bot",
    opponentName: preset.name,
  });

  const botPlayer = {
    name: preset.name,
    elo: preset.elo,
    avatar: preset.image,
    active: b.thinking && !isGameOver,
    material: b.material[b.botColor],
  };

  const humanPlayer = {
    name: profile.username,
    elo: profile.elo ?? 400,
    avatar: getAvatarSource(profile.avatarId),
    active: b.ready && !b.thinking && !isGameOver,
    material: b.material[b.humanColor],
  };

  const result = formatGameResult(b.gameResult, {
    mode: "bot",
    botName: preset.name,
    humanColor: b.humanColor,
  });

  const flipped = b.humanColor === "b";
  const players = { top: botPlayer, bottom: humanPlayer };

  const handleReview = () => {
    setSession({
      history: b.history,
      flipped,
      players,
    });
    resultModal.dismiss();
    router.push("/review" as Href);
  };

  return (
    <>
      <GameView
        game={b}
        flipped={flipped}
        players={players}
        actions={[
          { label: "Bots", onPress: () => router.back(), variant: "abyss" },
          { label: "Undo", onPress: b.undo, variant: "chrome", disabled: !b.ready },
          { label: "New Game", onPress: b.reset, variant: "sea" },
        ]}
      />

      {result && (
        <ResultModal
          visible={resultModal.visible}
          outcome={result.outcome}
          title={result.title}
          reason={result.reason}
          player={humanPlayer}
          opponent={botPlayer}
          onNewGame={b.reset}
          onReview={handleReview}
          onClose={resultModal.dismiss}
        />
      )}
    </>
  );
};

export default BotGameScreen;
