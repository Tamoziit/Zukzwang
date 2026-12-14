import { StockfishEngine } from "./StockfishEngine";
import { dawikkTransport } from "./transport.dawikk";

let engine: StockfishEngine | null = null;
export const getEngine = () => (engine ??= new StockfishEngine(dawikkTransport));