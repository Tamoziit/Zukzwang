import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { BotCardProps } from '@/types';

const BotCard = ({
	bot,
	isSelected,
	setSelectedBotId
}: BotCardProps) => {
	return (
		<View className="relative flex-1">
			<View
				className={`absolute inset-0 translate-x-1.5 translate-y-1.5 ${isSelected ? "bg-chrome-400" : "bg-underlay"
					}`}
			/>
			<Pressable
				onPress={() => setSelectedBotId(bot.id)}
				className={`flex-1 border-2 active:translate-x-1.5 active:translate-y-1.5 ${isSelected
						? "border-chrome-400 bg-surface-elevated"
						: "border-border-hard bg-surface"
					}`}
			>
				<View
					className={`aspect-[3/4] w-full overflow-hidden border-b-2 bg-paper ${isSelected ? "border-chrome-400" : "border-border-hard"
						}`}
				>
					<Image
						source={bot.image}
						style={{ width: "100%", height: "100%" }}
						contentFit="cover"
					/>
				</View>

				<View className="gap-2 p-3">
					<Text
						numberOfLines={1}
						adjustsFontSizeToFit
						className="font-serif text-2xl text-ink"
					>
						{bot.name}
					</Text>

					<View className="brutal-tag-chrome -rotate-2 self-start">
						<Text className="font-sans-bold text-xs uppercase tracking-wider text-ink-dark">
							{bot.elo} ELO
						</Text>
					</View>
				</View>
			</Pressable>
		</View>
	)
}

export default BotCard;