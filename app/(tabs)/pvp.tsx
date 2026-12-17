import GameView from "@/components/GameView";
import ResultModal from "@/components/ResultModal";
import { AVATAR_OPTIONS } from "@/constants/avatars";
import { useProfile } from "@/context/ProfileContext";
import useChessGame from "@/hooks/useChessGame";
import { getAvatarSource } from "@/utils/profile.utils";
import { formatGameResult } from "@/utils/result.utils";
import { useEffect, useState } from "react";

const pickOpponentAvatar = (excludeId: string) => {
  const pool = AVATAR_OPTIONS.filter((a) => a.id !== excludeId);
  const list = pool.length > 0 ? pool : AVATAR_OPTIONS;
  return list[Math.floor(Math.random() * list.length)].source;
};

const PvpScreen = () => {
  const g = useChessGame();
  const { profile } = useProfile();
  const [flipped, setFlipped] = useState(false);
  const [opponentAvatar] = useState(() => pickOpponentAvatar(profile.avatarId));
  const [modalDismissed, setModalDismissed] = useState(false);

  useEffect(() => {
    if (!g.isGameOver) {
      setModalDismissed(false);
    }
  }, [g.isGameOver, g.fen]);

  const whitePlayer = {
    name: profile.username,
    elo: profile.elo ?? 400,
    avatar: getAvatarSource(profile.avatarId),
    active: !g.isGameOver && g.turn === "w",
    material: g.material.w,
  };

  const blackPlayer = {
    name: "Player 2",
    elo: 400,
    avatar: opponentAvatar,
    active: !g.isGameOver && g.turn === "b",
    material: g.material.b,
  };

  const result = formatGameResult(g.gameResult, {
    mode: "pvp",
    whiteName: whitePlayer.name,
    blackName: blackPlayer.name,
  });

  return (
    <>
      <GameView
        game={g}
        flipped={flipped}
        rotatePieces={g.turn === "b"}
        players={
          flipped
            ? { top: whitePlayer, bottom: blackPlayer }
            : { top: blackPlayer, bottom: whitePlayer }
        }
        actions={[
          { label: "Undo", onPress: () => g.undo(), variant: "chrome" },
          { label: "Flip", onPress: () => setFlipped((f) => !f), variant: "abyss" },
          { label: "New Game", onPress: g.reset, variant: "sea" },
        ]}
      />

      {result && (
        <ResultModal
          visible={!modalDismissed}
          outcome={result.outcome}
          title={result.title}
          reason={result.reason}
          player={whitePlayer}
          opponent={blackPlayer}
          onNewGame={g.reset}
          onClose={() => setModalDismissed(true)}
        />
      )}
    </>
  );
};

export default PvpScreen;