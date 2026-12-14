import Stockfish from "dawikk-stockfish";
import { UciTransport } from "@/types";

export const dawikkTransport: UciTransport = {
    init: async () => {
        // Throttling is meant for analysis streams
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

    onLine: (cb) =>
        Stockfish.addMessageListener((msg: string) => {
            msg.split("\n").forEach((l) => {
                const line = l.trim();

                if (line) cb(line);
            });
        }),
    shutdown: async () => {
        await Stockfish.shutdown();
    },
};