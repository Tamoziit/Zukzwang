import { useEffect, useState } from "react";
import useChessGame from "./useChessGame"
import { getEngine } from "@/engine";
import { pickRandomColor } from "@/utils/board.utils";
import { getBlunderProbability, pickRandomMove } from "@/utils/engine.utils";
import { BOTS } from "@/bots/presets";
import { BotPreset } from "@/types";
import { Color, Square } from "chess.js";
import { MOVE_ANIMATION_DURATION } from "./useMoveAnimation";

// Let the player's move animation start (and finish) before the engine takes over.
const ENGINE_START_DELAY = MOVE_ANIMATION_DURATION + 80;

const useBotGame = (bot: BotPreset = BOTS[0]) => {
    const [humanColor, setHumanColor] = useState<Color>(() => pickRandomColor());
    const botColor: Color = humanColor === "w" ? "b" : "w";

    const g = useChessGame({ humanColor });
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

    // Bot replies on its turn (including move 1 when bot plays White).
    // The search is started slightly late on purpose: kicking off Stockfish in
    // the same tick as the player's move floods the JS thread with engine
    // output and delays the move animation / board commit.
    useEffect(() => {
        if (!ready || g.game.isGameOver() || g.game.turn() !== botColor) return;

        let cancelled = false;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const think = () => {
            if (cancelled) return;
            setThinking(true);

            const blunderProb = bot.blunderChance ?? getBlunderProbability(bot.elo);
            if (blunderProb > 0 && Math.random() < blunderProb) {
                const move = pickRandomMove(g.game);

                if (move) {
                    timer = setTimeout(() => {
                        if (cancelled) return;
                        g.applyMove(move);
                        setThinking(false);
                    }, bot.movetime);
                    return;
                }
            }

            getEngine()
                .getBestMove(g.fen, {
                    movetimeMs: bot.movetime,
                    depth: bot.depth,
                })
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
        };

        timer = setTimeout(think, ENGINE_START_DELAY);

        return () => {
            cancelled = true;
            clearTimeout(timer);
            getEngine().stop();
            setThinking(false);
        };
    }, [g.fen, ready, botColor, bot.elo, bot.movetime, bot.depth, bot.blunderChance]);

    const undo = () => {
        if (g.game.turn() === humanColor) {
            // If bot played White's 1st move and human hasn't moved yet, nothing to undo.
            if (humanColor === "b" && g.history.length <= 1) return;
            g.undo(2);
            return;
        }
        g.undo(1);
    };

    const reset = () => {
        setHumanColor(pickRandomColor());
        g.reset();
        getEngine().newGame();
    };

    return {
        ...g,
        humanColor,
        botColor,
        undo,
        reset,
        ready,
        thinking,
        error
    };
}

export default useBotGame;