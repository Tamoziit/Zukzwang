import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabsLayout() {
	const insets = useSafeAreaInsets();
	const bottomPadding = Math.max(insets.bottom, 10) + 4;

	return (
		<Tabs
			screenOptions={{
				headerShown: false,
				tabBarStyle: {
					backgroundColor: "#272720",
					borderTopWidth: 2,
					borderTopColor: "#3c3b32",
					height: 50 + bottomPadding,
					paddingTop: 4,
					paddingBottom: bottomPadding,
					elevation: 0,
				},
				tabBarActiveTintColor: "#f0aa00",
				tabBarInactiveTintColor: "#b5b1a3",
				tabBarLabelStyle: {
					fontFamily: "IBMPlexSans_700Bold",
					fontSize: 7,
					letterSpacing: 1.2,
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