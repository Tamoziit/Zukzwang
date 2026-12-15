import { UciTransport } from "@/types";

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

    private async boot() {
        await this.t.init();
        await this.handshake("uci", "uciok", (line) => {
            const match = line.match(
                /^option name UCI_Elo type spin default \d+ min (\d+) max (\d+)/
            );
            if (match) {
                this.eloMin = Number(match[1]);
                this.eloMax = Number(match[2]);
            }
        });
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

    private handshake(cmd: string, expect: string, onLine?: (line: string) => void) {
        return new Promise<void>((resolve) => {
            const off = this.t.onLine((line) => {
                onLine?.(line);
                if (line === expect) {
                    off();
                    resolve();
                }
            });

            this.t.send(cmd); // listener is attached before sending
        });
    }

    /** Resolves with a UCI move like "e7e5" or "e7e8q". */
    getBestMove(fen: string, movetimeMs: number): Promise<string> {
        const run = () =>
            new Promise<string>((resolve, reject) => {
                const off = this.t.onLine((line) => {
                    if (!line.startsWith("bestmove")) return;
                    off();

                    const mv = line.split(" ")[1];
                    mv && mv !== "(none)" ? resolve(mv) : reject(new Error("no legal move"));
                });

                this.t.send(`position fen ${fen}`);
                this.t.send(`go movetime ${movetimeMs}`)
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