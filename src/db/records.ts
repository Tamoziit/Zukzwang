import {
	AllRecordsSummary,
	GameRecordInput,
	ModeRecordSummary,
	OutcomeStats,
	RawRecordRow,
} from "@/types";
import * as SQLite from "expo-sqlite";

let dbInstance: SQLite.SQLiteDatabase | null = null;

const getDb = (): SQLite.SQLiteDatabase => {
	if (dbInstance) return dbInstance;
	const db = SQLite.openDatabaseSync("zukzwang.db");
	db.execSync(`
    CREATE TABLE IF NOT EXISTS game_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mode TEXT NOT NULL,
      player_color TEXT NOT NULL,
      outcome TEXT NOT NULL,
      result_type TEXT NOT NULL,
      opponent_name TEXT,
      created_at INTEGER NOT NULL
    );
  `);
	dbInstance = db;
	return db;
};

const createEmptyStats = (): OutcomeStats => ({
	total: 0,
	wins: 0,
	losses: 0,
	draws: 0,
	stalemates: 0,
	drawBreakdown: {
		repetition: 0,
		insufficient: 0,
		other: 0,
	},
});

const createEmptyModeSummary = (): ModeRecordSummary => ({
	overall: createEmptyStats(),
	white: createEmptyStats(),
	black: createEmptyStats(),
});

const applyRowToStats = (stats: OutcomeStats, row: RawRecordRow) => {
	const n = row.count;
	stats.total += n;

	if (row.outcome === "win") {
		stats.wins += n;
	} else if (row.outcome === "loss") {
		stats.losses += n;
	} else if (row.outcome === "stalemate") {
		stats.stalemates += n;
	} else {
		stats.draws += n;
		if (row.result_type === "repetition") {
			stats.drawBreakdown.repetition += n;
		} else if (row.result_type === "insufficient") {
			stats.drawBreakdown.insufficient += n;
		} else {
			stats.drawBreakdown.other += n;
		}
	}
};

/** Inserts a completed game result into SQLite. */
export const insertGameRecord = (record: GameRecordInput): void => {
	const db = getDb();
	db.runSync(
		`INSERT INTO game_records (mode, player_color, outcome, result_type, opponent_name, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
		[
			record.mode,
			record.playerColor,
			record.outcome,
			record.resultType,
			record.opponentName ?? null,
			Date.now(),
		]
	);
};

/** Queries aggregated game records for Bot and PvP modes, split by color and draw type. */
export const getRecordsSummary = (): AllRecordsSummary => {
	const db = getDb();
	const rows = db.getAllSync<RawRecordRow>(
		`SELECT mode, player_color, outcome, result_type, COUNT(*) as count
     FROM game_records
     GROUP BY mode, player_color, outcome, result_type`
	);

	const summary: AllRecordsSummary = {
		bot: createEmptyModeSummary(),
		pvp: createEmptyModeSummary(),
	};

	for (const row of rows) {
		const modeSummary = row.mode === "bot" ? summary.bot : summary.pvp;
		applyRowToStats(modeSummary.overall, row);
		if (row.player_color === "w") {
			applyRowToStats(modeSummary.white, row);
		} else {
			applyRowToStats(modeSummary.black, row);
		}
	}

	return summary;
};

/** Clears all recorded game results from SQLite. */
export const clearAllRecords = (): void => {
	const db = getDb();
	db.execSync("DELETE FROM game_records");
};
