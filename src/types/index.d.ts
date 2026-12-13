import { Move, Square } from "chess.js";

export type BoardProps = {
    fen: string;
    selected: Square | null;
    legalMoves: Move[];
    lastMove: Move | null;
    flipped?: boolean;
    onSquarePress: (sq: Square) => void;
};

export type BrutalButtonVariant = "chrome" | "sea" | "abyss";

export type BrutalButtonProps = {
    label: string;
    onPress: () => void;
    variant?: BrutalButtonVariant;
    className?: string;
};