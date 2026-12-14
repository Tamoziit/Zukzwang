export type BotPreset = {
  id: string;
  name: string;
  tag: string;
  elo: number;
  movetime: number;
  description: string;
};

export const BOTS: BotPreset[] = [
  {
    id: "why-not",
    name: "WHY NOT?",
    tag: "Day-0",
    elo: 100,
    movetime: 150,
    description: "Just play & try not to blunder the QUEEN.",
  },
  {
    id: "club-novice",
    name: "Club Novice",
    tag: "Beginner",
    elo: 1350,
    movetime: 200,
    description: "Natural developing moves with occasional tactical slips.",
  },
  {
    id: "sharp-tactician",
    name: "Sharp Tactician",
    tag: "Intermediate",
    elo: 1700,
    movetime: 300,
    description: "Spots clean forks and pins while keeping play brisk.",
  },
  {
    id: "positional-master",
    name: "Positional Master",
    tag: "Advanced",
    elo: 2100,
    movetime: 450,
    description: "Grinds out structural edges and disciplined endgames.",
  },
  {
    id: "stockfish-2550",
    name: "Stockfish 2550",
    tag: "Master",
    elo: 3100,
    movetime: 600,
    description: "Relentless calculation and punishing tactical precision.",
  },
];

export const getBotById = (id?: string | string[]): BotPreset => {
  const key = Array.isArray(id) ? id[0] : id;
  return BOTS.find((b) => b.id === key) ?? BOTS[0];
};
