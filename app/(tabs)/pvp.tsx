import GameView from "@/components/GameView";
import ResultModal from "@/components/ResultModal";
import { AVATAR_OPTIONS } from "@/constants/avatars";
import { useProfile } from "@/context/ProfileContext";
import { useReview } from "@/context/ReviewContext";
import useChessGame from "@/hooks/useChessGame";
import { useRecordGameResult } from "@/hooks/useRecordGameResult";
import { useResultModal } from "@/hooks/useResultModal";
import { pickRandomColor } from "@/utils/board.utils";
import { getAvatarSource } from "@/utils/profile.utils";
import { formatGameResult } from "@/utils/result.utils";
import { Color } from "chess.js";
import { Href, router } from "expo-router";
import { useState } from "react";

const pickOpponentAvatar = (excludeId: string) => {
  const pool = AVATAR_OPTIONS.filter((a) => a.id !== excludeId);
  const list = pool.length > 0 ? pool : AVATAR_OPTIONS;
  return list[Math.floor(Math.random() * list.length)].source;
};

const PvpScreen = () => {
  const g = useChessGame();
  const { profile } = useProfile();
  const { setSession } = useReview();
  const [userColor, setUserColor] = useState<Color>(() => pickRandomColor());
  const [flipped, setFlipped] = useState(false);
  const [opponentAvatar] = useState(() => pickOpponentAvatar(profile.avatarId));
  const resultModal = useResultModal(g.isGameOver, g.fen);

  useRecordGameResult({
    gameResult: g.gameResult,
    playerColor: userColor,
    mode: "pvp",
    opponentName: "Player 2",
  });

  const handleNewGame = () => {
    const nextColor = pickRandomColor();
    setUserColor(nextColor);
    setFlipped(false);
    g.reset();
  };

  const userProfilePlayer = {
    name: profile.username,
    elo: profile.elo ?? 400,
    avatar: getAvatarSource(profile.avatarId),
  };

  const guestPlayer = {
    name: "Player 2",
    elo: 400,
    avatar: opponentAvatar,
  };

  const whitePlayer = {
    ...(userColor === "w" ? userProfilePlayer : guestPlayer),
    active: !g.isGameOver && g.turn === "w",
    material: g.material.w,
  };

  const blackPlayer = {
    ...(userColor === "b" ? userProfilePlayer : guestPlayer),
    active: !g.isGameOver && g.turn === "b",
    material: g.material.b,
  };

  const result = formatGameResult(g.gameResult, {
    mode: "pvp",
    whiteName: whitePlayer.name,
    blackName: blackPlayer.name,
  });

  const players = flipped
    ? { top: whitePlayer, bottom: blackPlayer }
    : { top: blackPlayer, bottom: whitePlayer };

  const handleReview = () => {
    setSession({
      history: g.history,
      flipped,
      players,
    });
    resultModal.dismiss();
    router.push("/review" as Href);
  };

  return (
    <>
      <GameView
        game={g}
        flipped={flipped}
        rotatePieces={flipped ? g.turn === "w" : g.turn === "b"}
        players={players}
        actions={[
          { label: "Undo", onPress: () => g.undo(), variant: "chrome" },
          { label: "Flip", onPress: () => setFlipped((f) => !f), variant: "abyss" },
          { label: "New Game", onPress: handleNewGame, variant: "sea" },
        ]}
      />

      {result && (
        <ResultModal
          visible={resultModal.visible}
          outcome={result.outcome}
          title={result.title}
          reason={result.reason}
          player={userColor === "w" ? whitePlayer : blackPlayer}
          opponent={userColor === "w" ? blackPlayer : whitePlayer}
          onNewGame={handleNewGame}
          onReview={handleReview}
          onClose={resultModal.dismiss}
        />
      )}
    </>
  );
};

export default PvpScreen;
