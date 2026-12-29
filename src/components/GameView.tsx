import { Text, useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Board from './Board'
import BrutalButton from './BrutalButton'
import Header from './Header'
import MoveHistoryBar from './MoveHistoryBar'
import OpeningBanner from './OpeningBanner'
import PlayerBanner from './PlayerBanner'
import { useOpening } from '@/hooks/useOpening'
import { GameViewProps } from '@/types'
import { getBoardFrameWidth } from '@/utils/board.utils'

const GameView = ({ game: g, status, flipped, rotatePieces, actions, players }: GameViewProps) => {
	const { width, height } = useWindowDimensions();
	const maxBoardSize = Math.max(240, Math.min(width - 20, height - 340));
	const boardFrameWidth = getBoardFrameWidth(width, maxBoardSize);
	const opening = useOpening(g.history, g.viewIndex);

	return (
		<SafeAreaView edges={["top"]} className="flex-1 bg-paper">
			<Header />
			
			<View className="flex-1 items-center justify-center overflow-hidden">
				<View style={{ width: boardFrameWidth }} className="gap-1.5">
				{players ? (
					<PlayerBanner {...players.top} />
				) : (
					<View className="brutal-panel flex-row items-center justify-between">
						<View className="flex-1 gap-0.5 pr-3">
							<Text className="font-sans-bold text-xs uppercase tracking-widest text-abyss-300">
								Match Status
							</Text>
							<Text className="font-serif text-2xl text-ink">{status}</Text>
						</View>

						<View className="brutal-tag-chrome -rotate-2">
							<Text className="font-sans-bold text-xs uppercase tracking-wider text-ink-dark">
								Live
							</Text>
						</View>
					</View>
				)}

				<Board
					fen={g.displayFen}
					selected={g.selected}
					legalMoves={g.legalMoves}
					lastMove={g.displayLastMove}
					animateLastMove={g.animateLastMove}
					flipped={flipped}
					rotatePieces={rotatePieces}
					maxSize={maxBoardSize}
					onSquarePress={g.onSquarePress}
					canDragSquare={g.canDragSquare}
					onPieceDragStart={g.onPieceDragStart}
					onPieceDrop={g.onPieceDrop}
				/>

				{players && <PlayerBanner {...players.bottom} />}

				<OpeningBanner opening={opening} />

				<MoveHistoryBar
					history={g.history}
					viewIndex={g.viewIndex}
					canStepBack={g.canStepBack}
					canStepForward={g.canStepForward}
					onSelectMove={g.goToMove}
					onStepBack={g.stepBackward}
					onStepForward={g.stepForward}
					onGoToStart={g.goToStart}
					onGoToLatest={g.goToLatest}
				/>

				<View className="flex-row items-center justify-center gap-3">
					{actions.map((a) => (
						<BrutalButton
							key={a.label}
							label={a.label}
							onPress={a.onPress}
							variant={a.variant}
							disabled={a.disabled}
							className="flex-1"
						/>
					))}
				</View>
				</View>
			</View>
		</SafeAreaView>
	)
}

export default GameView;