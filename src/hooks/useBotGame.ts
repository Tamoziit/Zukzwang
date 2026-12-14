import { useEffect, useState } from "react";
import useChessGame from "./useChessGame"
import { getEngine } from "@/engine";
import { BOTS, BotPreset } from "@/bots/presets";
import { Square } from "chess.js";

const useBotGame = (bot: BotPreset = BOTS[0]) => {
    const g = useChessGame({ humanColor: "w" });
    const [ready, setReady] = useState(false);
    const [thinking, setThinking] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let alive = true;
        setReady(false);
        setError(null);
        getEngine()
            .start(bot.elo)
            .then(() => alive && setReady(true))
            .catch((e) => alive && setError(String(e)));

        return () => {
            alive = false;
        }
    }, [bot.elo]);

    // Bot replies on Black's turn
    useEffect(() => {
        if (!ready || g.game.isGameOver() || g.game.turn() !== "b") return;

        let cancelled = false;
        setThinking(true);

        getEngine()
            .getBestMove(g.fen, bot.movetime)
            .then((uci) => {
                if (cancelled) return;

                g.applyMove({
                    from: uci.slice(0, 2) as Square,
                    to: uci.slice(2, 4) as Square,
                    promotion: uci[4]
                });
            })
            .catch((e) => !cancelled && setError(String(e)))
            .finally(() => !cancelled && setThinking(false));

        return () => {
            cancelled = true;
            getEngine().stop();
            setThinking(false);
        };
    }, [g.fen, ready, bot.movetime]);

    const undo = () => g.undo(g.game.turn() === "w" ? 2 : 1); // back to white's turn

    const reset = () => {
        g.reset();
        getEngine().newGame();
    };

    return {
        ...g,
        undo,
        reset,
        ready,
        thinking,
        error
    };
}

export default useBotGame;