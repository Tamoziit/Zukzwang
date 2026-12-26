import Board from "@/components/Board";
import EvalBar from "@/components/EvalBar";
import MoveHistoryBar from "@/components/MoveHistoryBar";
import PlayerBanner from "@/components/PlayerBanner";
import { useReview } from "@/context/ReviewContext";
import { usePositionEval } from "@/hooks/usePositionEval";
import { useReviewGame } from "@/hooks/useReviewGame";
import { Ionicons } from "@expo/vector-icons";
import { Move } from "chess.js";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const EMPTY_MOVES: Move[] = [];
const NOOP = () => { };
const NOOP_BOOL = () => false;

const ReviewScreen = () => {
	const { session } = useReview();
	const { width } = useWindowDimensions();
	const [flipped, setFlipped] = useState(session?.flipped ?? false);

	const history = session?.history ?? [];
	const review = useReviewGame(history);
	const { evaluation, loading } = usePositionEval(review.displayFen);

	if (!session) {
		return (
			<SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
				<View className="brutal-header">
					<Pressable
						onPress={() => router.back()}
						className="flex-row items-center gap-2 border-2 border-border-hard bg-surface-elevated px-3 py-1.5"
					>
						<Ionicons name="arrow-back" size={16} color="#f5f0e8" />
						<Text className="font-sans-bold text-xs uppercase tracking-wider text-ink">
							Back
						</Text>
					</Pressable>
					<Text className="font-serif text-xl uppercase tracking-[0.12em] text-ink">
						Review
					</Text>
					<View className="w-16" />
				</View>

				<View className="flex-1 items-center justify-center px-6">
					<Text className="text-center font-sans text-sm text-ink-dim">
						No finished game available to review.
					</Text>
				</View>
			</SafeAreaView>
		);
	}

	const boardSize = Math.floor(Math.min(width - 32, 520) / 8) * 8;
	// Matches Board's brutal-board-frame outer width (p-1 = 8px + border-2 = 4px).
	const evalBarWidth = boardSize + 12;

	const isSwapped = flipped !== session.flipped;
	const topPlayer = isSwapped ? session.players.bottom : session.players.top;
	const bottomPlayer = isSwapped ? session.players.top : session.players.bottom;

	return (
		<SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
			<View className="brutal-header">
				<Pressable
					onPress={() => router.back()}
					className="flex-row items-center gap-2 border-2 border-border-hard bg-surface-elevated px-3 py-1.5 active:translate-x-[1px] active:translate-y-[1px]"
				>
					<Ionicons name="arrow-back" size={16} color="#f5f0e8" />
					<Text className="font-sans-bold text-xs uppercase tracking-wider text-ink">
						Back
					</Text>
				</Pressable>

				<Text className="font-serif text-xl uppercase tracking-[0.12em] text-ink">
					Review
				</Text>

				<Pressable
					onPress={() => setFlipped((f) => !f)}
					accessibilityLabel="Flip board"
					className="flex-row items-center gap-1.5 border-2 border-border-hard bg-surface-elevated px-3 py-1.5 active:translate-x-[1px] active:translate-y-[1px]"
				>
					<Ionicons name="swap-vertical" size={15} color="#f5f0e8" />
					<Text className="font-sans-bold text-xs uppercase tracking-wider text-ink">
						Flip
					</Text>
				</Pressable>
			</View>

			<View className="flex-1 justify-center gap-2.5 px-4">
				<PlayerBanner {...topPlayer} active={false} />

				<View className="items-center gap-2">
					<EvalBar
						evaluation={evaluation}
						loading={loading}
						width={evalBarWidth}
					/>
					<Board
						fen={review.displayFen}
						selected={null}
						legalMoves={EMPTY_MOVES}
						lastMove={review.displayLastMove}
						animateLastMove={false}
						flipped={flipped}
						onSquarePress={NOOP}
						canDragSquare={NOOP_BOOL}
						onPieceDragStart={NOOP_BOOL}
						onPieceDrop={NOOP_BOOL}
					/>
				</View>

				<PlayerBanner {...bottomPlayer} active={false} />

				<MoveHistoryBar
					history={history}
					viewIndex={review.viewIndex}
					canStepBack={review.canStepBack}
					canStepForward={review.canStepForward}
					onSelectMove={review.goToMove}
					onStepBack={review.stepBackward}
					onStepForward={review.stepForward}
					onGoToStart={review.goToStart}
					onGoToLatest={review.goToLatest}
				/>
			</View>
		</SafeAreaView>
	);
};

export default ReviewScreen;
