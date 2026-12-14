import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabsLayout() {
	const insets = useSafeAreaInsets();
	const bottomPadding = Math.max(insets.bottom, 16) + 8;

	return (
		<Tabs
			screenOptions={{
				headerShown: false,
				tabBarStyle: {
					backgroundColor: "#272720",
					borderTopWidth: 2,
					borderTopColor: "#3c3b32",
					height: 58 + bottomPadding,
					paddingTop: 8,
					paddingBottom: bottomPadding,
					elevation: 0,
				},
				tabBarActiveTintColor: "#f0aa00",
				tabBarInactiveTintColor: "#b5b1a3",
				tabBarLabelStyle: {
					fontFamily: "IBMPlexSans_700Bold",
					fontSize: 11,
					letterSpacing: 1.4,
					textTransform: "uppercase",
				},
			}}
		>
			<Tabs.Screen
				name="bot"
				options={{
					title: "vs Bot",
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="hardware-chip-outline" color={color as string} size={size} />
					),
				}}
			/>
			<Tabs.Screen
				name="pvp"
				options={{
					title: "Pass & Play",
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="people-outline" color={color as string} size={size} />
					),
				}}
			/>
		</Tabs>
	);
}