import GameView from "@/components/GameView";
import ResultModal from "@/components/ResultModal";
import { AVATAR_OPTIONS } from "@/constants/avatars";
import { useProfile } from "@/context/ProfileContext";
import useChessGame from "@/hooks/useChessGame";
import { ResultOutcome } from "@/types";
import { getAvatarSource } from "@/utils/profile.utils";
import { useEffect, useState } from "react";

const pickOpponentAvatar = (excludeId: string) => {
  const pool = AVATAR_OPTIONS.filter((a) => a.id !== excludeId);
  const list = pool.length > 0 ? pool : AVATAR_OPTIONS;
  return list[Math.floor(Math.random() * list.length)].source;
};

const formatPvpResult = (
  gameResult: ReturnType<typeof useChessGame>["gameResult"],
  whiteName: string,
  blackName: string
): {
  outcome: ResultOutcome;
  title: string;
  reason: string;
} | null => {
  if (!gameResult) return null;

  if (gameResult.type === "checkmate") {
    const winnerName = gameResult.winner === "w" ? whiteName : blackName;
    return {
      outcome: "win",
      title: `${winnerName} Wins!`,
      reason: "By checkmate",
    };
  }
  if (gameResult.type === "stalemate") {
    return { outcome: "draw", title: "Draw", reason: "By stalemate" };
  }
  if (gameResult.type === "repetition") {
    return { outcome: "draw", title: "Draw", reason: "By threefold repetition" };
  }
  if (gameResult.type === "insufficient") {
    return { outcome: "draw", title: "Draw", reason: "Insufficient material" };
  }
  return { outcome: "draw", title: "Draw", reason: "By 50-move rule or agreement" };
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
  };

  const blackPlayer = {
    name: "Player 2",
    elo: 400,
    avatar: opponentAvatar,
    active: !g.isGameOver && g.turn === "b",
  };

  const result = formatPvpResult(g.gameResult, whitePlayer.name, blackPlayer.name);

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