import Stockfish, { StockfishEventEmitter } from "dawikk-stockfish";
import { UciTransport } from "@/types";

export const dawikkTransport: UciTransport = {
    init: async () => {
        Stockfish.setConfig({
            throttling: {
                analysisInterval: 0,
                messageInterval: 0
            }
        });
        await Stockfish.init();
    },

    send: (cmd) => {
        void Stockfish.sendCommand(cmd);
    },

    onLine: (cb) => {
        // Subscribe to raw native output directly: Stockfish.addMessageListener drops
        // all buffered lines except the last one (losing `info` lines before `bestmove`).
        const sub = StockfishEventEmitter.addListener(
            "stockfish-output",
            (msg: unknown) => {
                if (typeof msg !== "string") return;
                msg.split("\n").forEach((l) => {
                    const line = l.trim();

                    if (line) cb(line);
                });
            }
        );
        return () => sub.remove();
    },
    
    shutdown: async () => {
        await Stockfish.shutdown();
    },
};