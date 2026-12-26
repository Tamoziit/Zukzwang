import { PositionEval, UciTransport } from "@/types";
import { parseUciScore } from "@/utils/engine.utils";
import { Color } from "chess.js";

export type SearchOptions = {
    movetimeMs: number;
    depth?: number;
};

export class StockfishEngine {
    private startPromise: Promise<void> | null = null;
    private currentElo: number | null = null;
    private eloMin = 1320;
    private eloMax = 3190;
    private tail: Promise<unknown> = Promise.resolve(); // serialises searches

    constructor(private t: UciTransport) { }

    async start(elo: number) {
        await (this.startPromise ??= this.boot());
        if (this.currentElo !== elo) {
            await this.applyStrength(elo);
            this.currentElo = elo;
        }
        this.newGame();
    }

    /** Ensures the engine is booted at the requested ELO without interrupting active searches. */
    async ensureStrength(elo: number) {
        await (this.startPromise ??= this.boot());
        if (this.currentElo !== elo) {
            await this.applyStrength(elo);
            this.currentElo = elo;
        }
    }

    private async boot() {
        await this.t.init();
        await this.handshake("uci", "uciok");
    }

    private async applyStrength(elo: number) {
        const limitStrength = elo <= this.eloMax;
        this.t.send(`setoption name UCI_LimitStrength value ${limitStrength}`);
        if (limitStrength) {
            const clamped = Math.max(this.eloMin, elo);
            this.t.send(`setoption name UCI_Elo value ${clamped}`);
        }
        await this.handshake("isready", "readyok");
    }

    private handshake(cmd: string, expect: string) {
        return new Promise<void>((resolve) => {
            const off = this.t.onLine((line) => {
                if (line === expect) {
                    off();
                    resolve();
                }
            });

            this.t.send(cmd); // listener is attached before sending
        });
    }

    /** Resolves with a UCI move like "e7e5" or "e7e8q". */
    getBestMove(fen: string, opts: SearchOptions): Promise<string> {
        const { movetimeMs, depth } = opts;

        const run = () =>
            new Promise<string>((resolve, reject) => {
                const off = this.t.onLine((line) => {
                    if (!line.startsWith("bestmove")) return;
                    off();

                    const best = line.split(" ")[1];
                    best && best !== "(none)"
                        ? resolve(best)
                        : reject(new Error("no legal move"));
                });

                this.t.send(`position fen ${fen}`);
                this.t.send(
                    depth !== undefined ? `go depth ${depth}` : `go movetime ${movetimeMs}`
                );
            });

        const p = this.tail.then(run, run);
        this.tail = p.catch(() => { });
        return p;
    }

    /** Evaluates a FEN position and resolves with a White-perspective PositionEval. */
    evaluatePosition(
        fen: string,
        opts: SearchOptions,
        onProgress?: (evalResult: PositionEval) => void
    ): Promise<PositionEval> {
        const { movetimeMs, depth } = opts;
        const turn = (fen.split(" ")[1] as Color) || "w";

        const run = () =>
            new Promise<PositionEval>((resolve) => {
                let latest: PositionEval = { type: "cp", value: 0 };

                const off = this.t.onLine((line) => {
                    if (line.startsWith("info")) {
                        const parsed = parseUciScore(line, turn);
                        if (parsed) {
                            latest = parsed;
                            onProgress?.(parsed);
                        }
                        return;
                    }

                    if (!line.startsWith("bestmove")) return;
                    off();
                    resolve(latest);
                });

                this.t.send(`position fen ${fen}`);
                this.t.send(
                    depth !== undefined ? `go depth ${depth}` : `go movetime ${movetimeMs}`
                );
            });

        const p = this.tail.then(run, run);
        this.tail = p.catch(() => { });
        return p;
    }

    /** Ends the current search early; harmless if idle. */
    stop() {
        this.t.send("stop");
    }

    newGame() {
        this.t.send("ucinewgame");
    }
}