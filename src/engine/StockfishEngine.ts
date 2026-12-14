import { UciTransport } from "@/types";

export class StockfishEngine {
    private startPromise: Promise<void> | null = null;
    private tail: Promise<unknown> = Promise.resolve(); // serialises searches

    constructor(private t: UciTransport) { }

    start(elo: number) {
        return (this.startPromise ??= this.boot(elo));
    }

    private async boot(elo: number) {
        await this.t.init();
        await this.handshake("uci", "uciok");
        this.t.send("setoption name UCI_LimitStrength value true");
        this.t.send(`setoption name UCI_Elo value ${elo}`);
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