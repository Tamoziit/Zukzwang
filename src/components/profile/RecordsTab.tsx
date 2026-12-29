import BrutalButton from "@/components/BrutalButton";
import { clearAllRecords, getRecordsSummary } from "@/db/records";
import { AllRecordsSummary } from "@/types";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { EMPTY_SUMMARY } from "@/constants/records";
import ModeSection from "./ModeSection";

const RecordsTab = () => {
	const [summary, setSummary] = useState<AllRecordsSummary>(EMPTY_SUMMARY);

	const loadSummary = useCallback(() => {
		try {
			setSummary(getRecordsSummary());
		} catch {
			setSummary(EMPTY_SUMMARY);
		}
	}, []);

	useFocusEffect(
		useCallback(() => {
			loadSummary();
		}, [loadSummary])
	);

	const handleClear = () => {
		Alert.alert(
			"Reset Records",
			"Clear all recorded Bot and Pass & Play game results?",
			[
				{ text: "Cancel", style: "cancel" },
				{
					text: "Reset",
					style: "destructive",
					onPress: () => {
						clearAllRecords();
						loadSummary();
					},
				},
			]
		);
	};

	const hasAnyGames =
		summary.bot.overall.total > 0 || summary.pvp.overall.total > 0;

	return (
		<ScrollView
			className="flex-1 px-4"
			contentContainerStyle={{ paddingVertical: 16, gap: 24 }}
		>
			<ModeSection title="VS Bots" data={summary.bot} />
			<ModeSection title="Pass & Play (PvP)" data={summary.pvp} />

			{hasAnyGames && (
				<View className="pt-1">
					<BrutalButton
						label="RESET RECORDS"
						variant="abyss"
						onPress={handleClear}
					/>
				</View>
			)}
		</ScrollView>
	);
};

export default RecordsTab;