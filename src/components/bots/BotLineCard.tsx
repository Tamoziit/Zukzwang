import { BotLineProps } from '@/types';
import { View, Text } from 'react-native';

const BotLineCard = ({ selectedBot }: BotLineProps) => {
	return (
		<View
			className="relative border-2 border-border-hard bg-surface-elevated px-4 py-3"
			style={{ boxShadow: "4px 4px 0px #0b2018" }}
		>
			<View className="mb-1 flex-row items-center justify-between">
				<View className="border-2 border-ink-dark bg-chrome-400 px-2 py-0.5">
					<Text className="font-sans-bold text-[10px] uppercase tracking-widest text-ink-dark">
						{selectedBot.name}
					</Text>
				</View>
				<Text className="font-sans-bold text-[10px] uppercase tracking-widest text-ink-dim">
					{selectedBot.elo} ELO
				</Text>
			</View>
			<Text className="font-sans-medium text-sm text-ink">
				&ldquo;{selectedBot.botLine}&rdquo;
			</Text>
		</View>
	)
}

export default BotLineCard;