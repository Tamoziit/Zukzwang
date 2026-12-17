import { CapturedPieceType } from "@/types";
import { PieceSymbol } from "chess.js";
import { ImageSource } from "expo-image";

export const PIECE_IMAGES: Record<string, ImageSource> = {
	wk: require("@/assets/pieces/wk.png"),
	wq: require("@/assets/pieces/wq.png"),
	wr: require("@/assets/pieces/wr.png"),
	wb: require("@/assets/pieces/wb.png"),
	wn: require("@/assets/pieces/wn.png"),
	wp: require("@/assets/pieces/wp.png"),
	bk: require("@/assets/pieces/bk.png"),
	bq: require("@/assets/pieces/bq.png"),
	br: require("@/assets/pieces/br.png"),
	bb: require("@/assets/pieces/bb.png"),
	bn: require("@/assets/pieces/bn.png"),
	bp: require("@/assets/pieces/bp.png"),
};

export const PIECE_VALUES: Record<PieceSymbol, number> = {
	p: 1,
	n: 3,
	b: 3,
	r: 5,
	q: 9,
	k: 0,
};

export const PIECE_ORDER: CapturedPieceType[] = ["p", "b", "n", "r", "q"];