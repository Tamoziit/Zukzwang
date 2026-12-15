import useChessGame from "@/hooks/useChessGame";
import { Move, Square } from "chess.js";
import { ImageSource } from "expo-image";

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
    disabled?: boolean;
    className?: string;
};

export interface UciTransport {
    init(): Promise<void>;
    send(cmd: string): void;
    onLine(cb: (line: string) => void): () => void; // returns unsubscribe
    shutdown(): Promise<void>;
}

export type Action = {
    label: string;
    onPress: () => void;
    variant?: BrutalButtonVariant;
    disabled?: boolean;
};

export type GameViewProps = {
    game: ReturnType<typeof useChessGame>;
    status: string;
    flipped?: boolean;
    actions: Action[];
};

export type BotPreset = {
    id: string;
    name: string;
    image: ImageSource;
    elo: number;
    movetime: number;
    botLine: string;
};

export type BotCardProps = {
    bot: BotPreset;
    isSelected: boolean;
    setSelectedBotId: (id: string) => void;
};

export type BotLineProps = {
    selectedBot: BotPreset;
}