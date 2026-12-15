import { View, Text, Pressable } from 'react-native'
import { Image } from 'expo-image';
import { PressableAvatarProps } from '@/types';

const PressableAvatar = ({
	avatar,
	isSelected,
	setAvatarId
}: PressableAvatarProps) => {
	return (
		<Pressable
			onPress={() => setAvatarId(avatar.id)}
			className={`w-[30.5%] items-center gap-1.5 border-2 p-2 active:translate-x-[1px] active:translate-y-[1px] ${isSelected
				? "border-chrome-400 bg-surface-elevated"
				: "border-border-hard bg-surface"
				}`}
		>
			<View
				className={`aspect-square w-full overflow-hidden rounded-full border-2 ${isSelected ? "border-chrome-400" : "border-border-hard"
					}`}
			>
				<Image
					source={avatar.source}
					style={{ width: "100%", height: "100%" }}
					contentFit="cover"
				/>
			</View>
			<Text
				numberOfLines={1}
				className={`font-sans-bold text-[11px] uppercase tracking-wider ${isSelected ? "text-chrome-400" : "text-ink-dim"
					}`}
			>
				{avatar.label}
			</Text>
		</Pressable>
	)
}

export default PressableAvatar;