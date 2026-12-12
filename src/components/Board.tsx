import { BoardProps } from '@/types';
import { Chess, Square } from 'chess.js';
import { View, Text, useWindowDimensions, Pressable } from 'react-native';

const GLYPH: Record<string, string> = {
	k: "♚\uFE0E", q: "♛\uFE0E", r: "♜\uFE0E",
	b: "♝\uFE0E", n: "♞\uFE0E", p: "♟\uFE0E",
};

const FILES = "abcdefgh";

const Board = ({
	fen,
	selected,
	legalMoves,
	lastMove,
	flipped = false,
	onSquarePress,
}: BoardProps) => {
	const { width } = useWindowDimensions();
	const size = Math.floor(Math.min(width, 520) / 8) * 8;
	const sq = size / 8;

	const rows = new Chess(fen).board(); // rank 8 -> 1
	const ranks = flipped ? [...rows].reverse() : rows; // reversing the ranks
	const targets = new Set(legalMoves.map((m) => m.to));

	return (
		<View style={{ width: size, height: size }} className='self-center'>
			{ranks.map((row, r) => {
				const cells = flipped ? [...row].reverse() : row;

				return (
					<View key={r} className='flex-row'>
						{cells.map((cell, c) => {
							const file = flipped ? 7 - c : c;
							const rank = flipped ? r + 1 : 8 - r;
							const name = `${FILES[file]}${rank}` as Square;
							const dark = (file + rank) % 2 === 1;
							const isLast = lastMove?.from === name || lastMove?.to === name;

							return (
								<Pressable
									key={name}
									onPress={() => onSquarePress(name)}
									style={{ width: sq, height: sq }}
									className={`items-center justify-center ${dark ? "bg-emerald-700" : "bg-emerald-100"
										}`}
								>
									{isLast && <View className='absolute inset-0 bg-yellow-300/50' />}
									{selected === name && (
										<View className='absolute inset-0 bg-sky-400/50' />
									)}

									{cell && (
										<Text
											style={{
												fontSize: sq * 0.8,
												color: cell.color === "w" ? "#fff" : "#111",
												textShadowColor: cell.color === "w" ? "#000" : "#fff",
												textShadowRadius: 2,
											}}
										>
											{GLYPH[cell.type]}
										</Text>
									)}

									{targets.has(name) && (
										<View
											className={`absolute rounded-full bg-black/30 ${cell ? "inset-1 bg-transparent border-4 border-black/30" : ""
												}`}
											style={cell ? undefined : { width: sq * 0.3, height: sq * 0.3 }}
										/>
									)}
								</Pressable>
							);
						})}
					</View>
				);
			})}
		</View>
	);
}

export default Board