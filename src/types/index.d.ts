import useChessGame from "@/hooks/useChessGame";
import { Chess, Color, Move, Square } from "chess.js";
import { ImageSource } from "expo-image";

export type HeaderProps = {
    title?: string;
};

export type BoardProps = {
    fen: string;
    selected: Square | null;
    legalMoves: Move[];
    lastMove: Move | null;
    animateLastMove?: boolean;
    flipped?: boolean;
    rotatePieces?: boolean;
    onSquarePress: (sq: Square) => void;
    canDragSquare?: (sq: Square) => boolean;
    onPieceDragStart?: (sq: Square) => boolean;
    onPieceDrop?: (from: Square, to: Square) => boolean;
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
};

export type Action = {
    label: string;
    onPress: () => void;
    variant?: BrutalButtonVariant;
    disabled?: boolean;
};

export type CapturedPieceType = "p" | "b" | "n" | "r" | "q";

export type PlayerMaterial = {
    /** Color of the captured pieces displayed under this player (opponent's color). */
    capturedColor: Color;
    counts: Record<CapturedPieceType, number>;
    /** Positive material lead on the board (0 if behind or equal). */
    advantage: number;
};

export type MaterialState = Record<Color, PlayerMaterial>;

export type PlayerInfo = {
    name: string;
    elo: number;
    avatar: ImageSource;
    active?: boolean;
    material?: PlayerMaterial;
};

export type GameViewProps = {
    game: ReturnType<typeof useChessGame>;
    status?: string;
    flipped?: boolean;
    rotatePieces?: boolean;
    actions: Action[];
    players?: {
        top: PlayerInfo;
        bottom: PlayerInfo;
    };
};

export type Options = { humanColor?: Color }; // undefined = both sides (pass & play)


export type ResultOutcome = "win" | "loss" | "draw";

export type ResultModalProps = {
    visible: boolean;
    outcome: ResultOutcome;
    title: string;
    reason: string;
    player: PlayerInfo;
    opponent: PlayerInfo;
    onNewGame: () => void;
    onClose: () => void;
};

export type GameResult =
    { type: "checkmate"; winner: Color }
    | { type: "stalemate" | "repetition" | "insufficient" | "draw"; winner: null }
    | null;

export type FormattedResult = {
    outcome: ResultOutcome;
    title: string;
    reason: string;
};

export type FormatResultOptions =
    | {
        mode: "bot";
        botName: string;
        humanColor?: Color;
    }
    | {
        mode: "pvp";
        whiteName: string;
        blackName: string;
    };

export type BotPreset = {
    id: string;
    name: string;
    image: ImageSource;
    elo: number;
    movetime: number;
    depth?: number;
    blunderChance?: number;
    botLine: string;
};

export type BotCardProps = {
    bot: BotPreset;
    isSelected: boolean;
    setSelectedBotId: (id: string) => void;
};

export type BotLineProps = {
    selectedBot: BotPreset;
};

export type UserProfile = {
    username: string;
    avatarId: string;
    elo?: number;
};

export type ProfileContextValue = {
    profile: UserProfile;
    updateProfile: (next: Partial<UserProfile>) => void;
};

export type AvatarOption = {
    id: string;
    label: string;
    source: ImageSource;
};

export type PressableAvatarProps = {
    avatar: AvatarOption;
    isSelected: boolean;
    setAvatarId: (id: string) => void;
};

export type BoardGrid = ReturnType<Chess["board"]>;

export type UseBoardDragOptions = {
    sq: number;
    flipped: boolean;
    rotatePieces: boolean;
    rows: BoardGrid;
    onSquarePress: (sq: Square) => void;
    canDragSquare?: (sq: Square) => boolean;
    onPieceDragStart?: (sq: Square) => boolean;
    onPieceDrop?: (from: Square, to: Square) => boolean;
};

export type AnimatedPieceMove = {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    toSquare: Square;
    pieceKey: string;
};

export type UseMoveAnimationOptions = {
    lastMove: Move | null;
    animateLastMove?: boolean;
    sq: number;
    flipped: boolean;
};

export type AnimatedBoardPieceProps = {
    piece: AnimatedPieceMove;
    progress: SharedValue<number>;
    sq: number;
    rotatePieces: boolean;
};