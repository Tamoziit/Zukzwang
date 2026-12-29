import Board from "@/components/Board";
import EvalBar from "@/components/EvalBar";
import MoveHistoryBar from "@/components/MoveHistoryBar";
import OpeningBanner from "@/components/OpeningBanner";
import PlayerBanner from "@/components/PlayerBanner";
import { useReview } from "@/context/ReviewContext";
import { useOpening } from "@/hooks/useOpening";
import { usePositionEval } from "@/hooks/usePositionEval";
import { useReviewGame } from "@/hooks/useReviewGame";
import { getBoardFrameWidth } from "@/utils/board.utils";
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
	const { width, height } = useWindowDimensions();
	const [flipped, setFlipped] = useState(session?.flipped ?? false);

	const history = session?.history ?? [];
	const review = useReviewGame(history);
	const { evaluation, loading } = usePositionEval(review.displayFen);
	const opening = useOpening(history, review.viewIndex);

	if (!session) {
		return (
			<SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
				<View className="brutal-header">
					<Pressable
						onPress={() => router.back()}
						className="flex-row items-center gap-1.5 border-2 border-border-hard bg-surface-elevated px-2.5 py-1"
					>
						<Ionicons name="arrow-back" size={14} color="#f5f0e8" />
						<Text className="font-sans-bold text-xs uppercase tracking-wider text-ink">
							Back
						</Text>
					</Pressable>
					<Text className="font-serif text-lg uppercase tracking-[0.12em] text-ink">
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

	const maxBoardSize = Math.max(240, Math.min(width - 20, height - 360));
	const boardFrameWidth = getBoardFrameWidth(width, maxBoardSize);

	const isSwapped = flipped !== session.flipped;
	const topPlayer = isSwapped ? session.players.bottom : session.players.top;
	const bottomPlayer = isSwapped ? session.players.top : session.players.bottom;

	return (
		<SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
			<View className="brutal-header">
				<Pressable
					onPress={() => router.back()}
					className="flex-row items-center gap-1.5 border-2 border-border-hard bg-surface-elevated px-2.5 py-1 active:translate-x-[1px] active:translate-y-[1px]"
				>
					<Ionicons name="arrow-back" size={14} color="#f5f0e8" />
					<Text className="font-sans-bold text-xs uppercase tracking-wider text-ink">
						Back
					</Text>
				</Pressable>

				<Text className="font-serif text-lg uppercase tracking-[0.12em] text-ink">
					Review
				</Text>

				<Pressable
					onPress={() => setFlipped((f) => !f)}
					accessibilityLabel="Flip board"
					className="flex-row items-center gap-1.5 border-2 border-border-hard bg-surface-elevated px-2.5 py-1 active:translate-x-[1px] active:translate-y-[1px]"
				>
					<Ionicons name="swap-vertical" size={14} color="#f5f0e8" />
					<Text className="font-sans-bold text-xs uppercase tracking-wider text-ink">
						Flip
					</Text>
				</Pressable>
			</View>

			<View className="flex-1 items-center justify-center overflow-hidden">
				<View style={{ width: boardFrameWidth }} className="gap-1.5">
					<EvalBar
						evaluation={evaluation}
						loading={loading}
						width={boardFrameWidth}
					/>

					<PlayerBanner {...topPlayer} active={false} />

					<Board
						fen={review.displayFen}
						selected={null}
						legalMoves={EMPTY_MOVES}
						lastMove={review.displayLastMove}
						animateLastMove={false}
						flipped={flipped}
						maxSize={maxBoardSize}
						onSquarePress={NOOP}
						canDragSquare={NOOP_BOOL}
						onPieceDragStart={NOOP_BOOL}
						onPieceDrop={NOOP_BOOL}
					/>

					<PlayerBanner {...bottomPlayer} active={false} />

					<OpeningBanner opening={opening} />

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
			</View>
		</SafeAreaView>
	);
};

export default ReviewScreen;
