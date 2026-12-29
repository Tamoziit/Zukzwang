import { View, Text } from 'react-native';
import { ModeRecordSummary } from '@/types';
import RecordBarGraph from './RecordBarGraph';

const ModeSection = ({
	title,
	data,
}: {
	title: string;
	data: ModeRecordSummary;
}) => {
	const { repetition, insufficient, other } = data.overall.drawBreakdown;

	return (
		<View className="gap-2.5">
			<Text className="font-serif text-xl text-ink">{title}</Text>

			<RecordBarGraph title="Total" stats={data.overall} />

			<View className="flex-row flex-wrap items-center justify-between border border-border bg-surface-elevated px-3 py-2">
				<Text className="font-sans-bold text-[10px] uppercase tracking-wider text-ink-dim">
					Draws Breakdown
				</Text>
				<Text className="font-sans text-xs text-ink-dim">
					Repetition: <Text className="font-sans-bold text-ink">{repetition}</Text>
					{"  ·  "}
					Insufficient:{" "}
					<Text className="font-sans-bold text-ink">{insufficient}</Text>
					{"  ·  "}
					Other: <Text className="font-sans-bold text-ink">{other}</Text>
				</Text>
			</View>

			<RecordBarGraph title="As White" stats={data.white} />
			<RecordBarGraph title="As Black" stats={data.black} />
		</View>
	);
};

export default ModeSection;