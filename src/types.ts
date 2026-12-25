export type Side = "Blue" | "Red";
export type Role = "top" | "jng" | "mid" | "bot" | "sup";

export interface TeamMacro {
  games: number;
  wins: number;
  winRate: number;
  blueGames?: number;
  blueWinRate?: number;
  redGames?: number;
  redWinRate?: number;
  avgDurationMin?: number;
  avgKills?: number;
  avgDeaths?: number;
  ckpm?: number;
  dpm?: number;
  earnedGpm?: number;
  vspm?: number;
  gd10?: number;
  xpd10?: number;
  csd10?: number;
  gd15?: number;
  xpd15?: number;
  csd15?: number;
  firstBloodRate?: number;
  firstDragonRate?: number;
  avgDragons?: number;
  firstHeraldRate?: number;
  avgVoidGrubs?: number;
  firstTowerRate?: number;
  firstMidTowerRate?: number;
  firstToThreeTowersRate?: number;
  firstBaronRate?: number;
  avgBarons?: number;
  uniqueChampions?: number;
  championDiversity?: number;
}

export interface ChampionMeta {
  id: string;
  name: string;
  tags: string[];
  roles: Role[];
  picks: number;
  bans: number;
  presence: number;
  winRate: number;
  smoothedWr: number;
  blueWinRate: number;
  g1Picks: number;
  g1WinRate: number;
  g3PlusPicks: number;
  g3PlusWinRate: number;
}

export interface TeamPickStat {
  champion: string;
  games: number;
  wins: number;
  winRate: number;
  g1Games: number;
  g3PlusGames: number;
}

export interface TeamBanStat {
  champion: string;
  count: number;
  rate: number;
}

export interface PlayerChampStat {
  champion: string;
  games: number;
  wins: number;
  winRate: number;
  kda: number;
}

export interface RosterPlayer {
  name: string;
  role: Role;
  games: number;
  wins: number;
  winRate: number;
  kda: number;
  dpm: number;
  damageShare: number;
  goldShare: number;
  cspm: number;
  vspm: number;
  gd15: number;
  uniqueChampions: number;
  fearlessDepthScore: number;
  pool: PlayerChampStat[];
}

export interface TacticalInsight {
  type: "priority_ban" | "fearless_trap" | "fearless_warning" | "side_bias" | "macro_early" | "macro_objective" | "ban_respect";
  title: string;
  metric: string;
  delta: string;
  evidence: string;
  recommendation: string;
  champion?: string;
}

export interface RecentGame {
  gameId: string;
  date: string;
  league: string;
  split: string;
  patch: string;
  gameNumber: number;
  side: Side;
  opponent: string;
  win: boolean;
  durationMin: number;
  kills: number;
  deaths: number;
  gd15: number;
  dragons: number;
  voidGrubs: number;
  barons: number;
  picks: string[];
  bans: string[];
}

export interface TeamDossier {
  name: string;
  region: string;
  leagues: string[];
  patches: string[];
  macro: TeamMacro;
  fearless: {
    g1: TeamMacro;
    g2: TeamMacro;
    g3plus: TeamMacro;
  };
  topPicks: TeamPickStat[];
  topBansBy: TeamBanStat[];
  topBansAgainst: TeamBanStat[];
  roster: RosterPlayer[];
  insights: TacticalInsight[];
  recentGames: RecentGame[];
}

export interface DraftModelConfig {
  weights: {
    blueIntercept: number;
    championStrength: number;
    synergyLift: number;
    counterLift: number;
    teamStrength: number;
    teamComfort: number;
  };
  evaluation: {
    splitMethod: string;
    trainGames: number;
    valGames: number;
    valAccuracy: number;
    valLogLoss: number;
  };
}

export interface ProDataBundle {
  meta: {
    generatedAt: string;
    season: number;
    ddragonVersion: string;
    totalProGamesAnalyzed: number;
    totalPlayerRowsAnalyzed: number;
    featuredTeamCount: number;
    patches: string[];
    attribution: string;
  };
  draftModel: DraftModelConfig;
  champions: Record<string, ChampionMeta>;
  synergies: Record<string, number>;
  counters: Record<string, number>;
  teams: Record<string, TeamDossier>;
}

export interface DraftStep {
  index: number;
  side: Side;
  action: "ban" | "pick";
  slot: number; // 0..4
  phase: 1 | 2;
  label: string;
}

export interface DraftState {
  gameNumber: number; // 1..5
  blueTeam: string;
  redTeam: string;
  blueBans: (string | null)[];
  redBans: (string | null)[];
  bluePicks: (string | null)[];
  redPicks: (string | null)[];
  fearlessLocked: string[]; // champions already played in earlier games of this series
  stepIndex: number; // 0..20 (20 = draft complete)
}

export interface WinProbBreakdown {
  blueWinProb: number; // 0..1
  redWinProb: number; // 0..1
  factors: {
    sideAdvantage: number;
    championPower: number;
    synergyDelta: number;
    counterDelta: number;
    teamStrengthDelta: number;
    comfortDelta: number;
  };
}

export interface DraftRecommendation {
  champion: string;
  score: number;
  winProbDelta: number; // percentage points, e.g. +2.4
  reason: string;
  tag: "DENY COMFORT" | "SYNERGY" | "COUNTER" | "META POWER" | "FEARLESS PINCH";
  roles: Role[];
}

export interface NormalizedGridSeries {
  seriesId: string;
  format: string;
  sourceNote?: string;
  teams: string[];
  games: {
    gameId: string;
    gameNumber: number;
    durationMin: number;
    patch: string;
    teams: {
      name: string;
      side: Side;
      won: boolean;
      kills: number;
      deaths: number;
      dragons: number;
      barons: number;
      voidGrubs: number;
      towers: number;
      bans: string[];
      picks: string[];
      players: {
        name: string;
        role: string;
        champion: string;
        kills: number;
        deaths: number;
        assists: number;
        netWorth: number;
      }[];
    }[];
  }[];
  fearlessLockedChampions: string[];
}
