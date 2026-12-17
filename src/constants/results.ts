import { GameResult } from "@/types";

export const DRAW_REASONS: Record<
	Exclude<NonNullable<GameResult>["type"], "checkmate">,
	string
> = {
	stalemate: "By stalemate",
	repetition: "By threefold repetition",
	insufficient: "Insufficient material",
	draw: "By 50-move rule or agreement",
};