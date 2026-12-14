import useBotGame from '@/hooks/useBotGame';
import GameView from '@/components/GameView';

const bot = () => {
	const b = useBotGame();
	const status =
		b.error ??
		(!b.ready ? "Starting engine…" : b.thinking ? "Stockfish is thinking…" : b.status);

	return (
		<GameView
			game={b}
			status={status}
			actions={[
				{ label: "Undo", onPress: b.undo, variant: "chrome", disabled: !b.ready },
				{ label: "New Game", onPress: b.reset, variant: "sea" },
			]}
		/>
	);
}

export default bot;