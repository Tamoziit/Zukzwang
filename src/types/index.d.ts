import { Move, Square } from "chess.js";

export type BoardProps = {
    fen: string;
    selected: Square | null;
    legalMoves: Move[];
    lastMove: Move | null;
    flipped?: boolean;
    onSquarePress: (sq: Square) => void;
};