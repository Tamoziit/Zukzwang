import { useState } from 'react'
import useChessGame from '@/hooks/useChessGame';
import GameView from '@/components/GameView';

const pvp = () => {
	const g = useChessGame();
	const [flipped, setFlipped] = useState(false);

	return (
		<GameView
			game={g}
			status={g.status}
			flipped={flipped}
			actions={[
				{ label: "Undo", onPress: () => g.undo(), variant: "chrome" },
				{ label: "Flip", onPress: () => setFlipped((f) => !f), variant: "abyss" },
				{ label: "New Game", onPress: g.reset, variant: "sea" },
			]}
		/>
	);
}

export default pvp;