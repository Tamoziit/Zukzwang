import { AllRecordsSummary } from "@/types";

export const SEGMENTS = [
    { key: "wins", label: "Win", colorClass: "bg-grove-400" },
    { key: "losses", label: "Loss", colorClass: "bg-destructive" },
    { key: "draws", label: "Draw", colorClass: "bg-chrome-400" },
    { key: "stalemates", label: "Stalemate", colorClass: "bg-abyss-300" },
] as const;

export const EMPTY_SUMMARY: AllRecordsSummary = {
    bot: {
        overall: {
            total: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            stalemates: 0,
            drawBreakdown: { repetition: 0, insufficient: 0, other: 0 },
        },
        white: {
            total: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            stalemates: 0,
            drawBreakdown: { repetition: 0, insufficient: 0, other: 0 },
        },
        black: {
            total: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            stalemates: 0,
            drawBreakdown: { repetition: 0, insufficient: 0, other: 0 },
        },
    },
    pvp: {
        overall: {
            total: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            stalemates: 0,
            drawBreakdown: { repetition: 0, insufficient: 0, other: 0 },
        },
        white: {
            total: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            stalemates: 0,
            drawBreakdown: { repetition: 0, insufficient: 0, other: 0 },
        },
        black: {
            total: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            stalemates: 0,
            drawBreakdown: { repetition: 0, insufficient: 0, other: 0 },
        },
    },
};