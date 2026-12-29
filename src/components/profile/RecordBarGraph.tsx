import { SEGMENTS } from "@/constants/records";
import { RecordBarGraphProps } from "@/types";
import { Text, View } from "react-native";

const formatPct = (count: number, total: number): number =>
	total > 0 ? Math.round((count / total) * 100) : 0;

const RecordBarGraph = ({ title, stats }: RecordBarGraphProps) => {
	const { total } = stats;

	return (
		<View className="gap-2 border-2 border-border-hard bg-surface p-3">
			<View className="flex-row items-center justify-between">
				<Text className="font-sans-bold text-xs uppercase tracking-widest text-ink">
					{title}
				</Text>
				<Text className="font-sans-medium text-xs text-ink-dim">
					{total} {total === 1 ? "game" : "games"}
				</Text>
			</View>

			<View className="h-4 w-full flex-row overflow-hidden border border-border-hard bg-paper">
				{total === 0 ? (
					<View className="flex-1 bg-surface-elevated" />
				) : (
					SEGMENTS.map(({ key, colorClass }) => {
						const count = stats[key];
						if (count === 0) return null;
						return (
							<View
								key={key}
								style={{ width: `${(count / total) * 100}%` }}
								className={colorClass}
							/>
						);
					})
				)}
			</View>

			<View className="flex-row flex-wrap gap-x-4 gap-y-1.5">
				{SEGMENTS.map(({ key, label, colorClass }) => {
					const count = stats[key];
					const pct = formatPct(count, total);
					return (
						<View key={key} className="flex-row items-center gap-1.5">
							<View
								className={`h-2.5 w-2.5 border border-border-hard ${colorClass}`}
							/>
							<Text className="font-sans text-xs text-ink-dim">
								{label}:{" "}
								<Text className="font-sans-bold text-ink">{pct}%</Text>{" "}
								<Text className="text-ink-ghost">({count})</Text>
							</Text>
						</View>
					);
				})}
			</View>
		</View>
	);
};

export default RecordBarGraph;