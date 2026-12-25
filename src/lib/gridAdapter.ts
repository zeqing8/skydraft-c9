import type { NormalizedGridSeries, Side } from "../types";

export const GRID_GRAPHQL_ENDPOINT = "https://api-op.grid.gg/live-data-feed/series-state/graphql";

export const GRID_SERIES_STATE_QUERY = `query GetSeriesState($seriesId: ID!) {
  seriesState(id: $seriesId) {
    id
    started
    finished
    format
    teams { id name won score }
    games {
      id
      sequenceNumber
      finished
      teams {
        id
        name
        side
        won
        kills
        deaths
        draftActions { type champion }
        players {
          id
          name
          role
          character { name }
          kills
          deaths
          killAssistsGiven
          netWorth
        }
      }
    }
  }
}`;

/**
 * Parses official GRID Series State JSON payloads (seriesState -> games -> teams -> players)
 * into SkyDraft's normalized series structure, extracting Fearless Draft locked champions.
 */
export function parseGridSeriesJson(raw: unknown): NormalizedGridSeries {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid JSON payload: expected an object.");
  }
  const obj = raw as Record<string, unknown>;
  const dataObj = (obj.data && typeof obj.data === "object" ? obj.data : obj) as Record<string, unknown>;
  const series = dataObj.seriesState as Record<string, unknown> | undefined;

  if (!series || typeof series !== "object") {
    throw new Error("Missing 'seriesState' object. Provide a GRID Series State JSON export.");
  }

  const rawGames = Array.isArray(series.games) ? series.games : [];
  const locked = new Set<string>();

  const games = rawGames.map((gRaw, idx) => {
    const g = gRaw as Record<string, unknown>;
    const rawTeams = Array.isArray(g.teams) ? g.teams : [];
    const teams = rawTeams.map((tRaw) => {
      const t = tRaw as Record<string, unknown>;
      const actions = Array.isArray(t.draftActions) ? (t.draftActions as Record<string, unknown>[]) : [];
      const bans = actions
        .filter((a) => a.type === "ban" && typeof a.champion === "string")
        .map((a) => String(a.champion));
      let picks = actions
        .filter((a) => a.type === "pick" && typeof a.champion === "string")
        .map((a) => String(a.champion));

      const rawPlayers = Array.isArray(t.players) ? (t.players as Record<string, unknown>[]) : [];
      const players = rawPlayers.map((p) => {
        const ch = p.character as Record<string, unknown> | undefined;
        return {
          name: String(p.name ?? "Unknown"),
          role: String(p.role ?? ""),
          champion: String(ch?.name ?? ""),
          kills: Number(p.kills ?? 0),
          deaths: Number(p.deaths ?? 0),
          assists: Number(p.killAssistsGiven ?? 0),
          netWorth: Number(p.netWorth ?? 0),
        };
      });

      if (picks.length === 0) {
        picks = players.map((p) => p.champion).filter(Boolean);
      }
      for (const c of picks) locked.add(c);

      const sideStr = String(t.side ?? "blue").toLowerCase();
      const side: Side = sideStr === "red" ? "Red" : "Blue";

      return {
        name: String(t.name ?? "Unknown"),
        side,
        won: Boolean(t.won),
        kills: Number(t.kills ?? 0),
        deaths: Number(t.deaths ?? 0),
        dragons: Number(t.dragons ?? 0),
        barons: Number(t.barons ?? 0),
        voidGrubs: Number(t.voidGrubs ?? 0),
        towers: Number(t.towersDestroyed ?? 0),
        bans,
        picks,
        players,
      };
    });

    return {
      gameId: String(g.id ?? `game-${idx + 1}`),
      gameNumber: Number(g.sequenceNumber ?? idx + 1),
      durationMin: Number((Number(g.durationSeconds ?? 0) / 60).toFixed(1)),
      patch: String(g.patch ?? ""),
      teams,
    };
  });

  const seriesTeams = Array.isArray(series.teams)
    ? (series.teams as Record<string, unknown>[]).map((t) => String(t.name ?? ""))
    : [];

  return {
    seriesId: String(series.id ?? "imported-series"),
    format: String(series.format ?? "best-of-3"),
    sourceNote: typeof obj.sourceNote === "string" ? obj.sourceNote : undefined,
    teams: seriesTeams,
    games,
    fearlessLockedChampions: [...locked].sort(),
  };
}
