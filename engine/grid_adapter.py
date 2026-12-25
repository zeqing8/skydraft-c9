#!/usr/bin/env python3
"""
GRID Esports Series State JSON & GraphQL Adapter for SkyDraft.
Parses official GRID Series State hierarchical JSON payloads
(seriesState -> games -> teams -> draftActions & players) into
SkyDraft's normalized match scouting structure.
"""

from __future__ import annotations

from typing import Any


GRID_OPEN_ACCESS_ENDPOINT = "https://api-op.grid.gg/live-data-feed/series-state/graphql"

SERIES_STATE_QUERY = """
query GetSeriesState($seriesId: ID!) {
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
}
""".strip()


def parse_grid_series_state(payload: dict[str, Any]) -> dict[str, Any]:
    """Normalize a GRID Series State JSON payload into SkyDraft scouting records."""
    series = payload.get("data", {}).get("seriesState") or payload.get("seriesState")
    if not isinstance(series, dict):
        raise ValueError("Invalid GRID Series State payload: missing 'seriesState' object.")

    games_raw = series.get("games", [])
    normalized_games = []
    fearless_used: set[str] = set()

    for idx, g in enumerate(games_raw, start=1):
        teams_out = []
        for t in g.get("teams", []):
            actions = t.get("draftActions", [])
            bans = [a.get("champion", "") for a in actions if a.get("type") == "ban" and a.get("champion")]
            picks = [a.get("champion", "") for a in actions if a.get("type") == "pick" and a.get("champion")]
            if not picks:
                picks = [
                    p.get("character", {}).get("name", "")
                    for p in t.get("players", [])
                    if p.get("character", {}).get("name")
                ]
            for c in picks:
                fearless_used.add(c)

            teams_out.append({
                "name": t.get("name", "Unknown"),
                "side": str(t.get("side", "blue")).capitalize(),
                "won": bool(t.get("won", False)),
                "kills": int(t.get("kills", 0)),
                "deaths": int(t.get("deaths", 0)),
                "dragons": int(t.get("dragons", 0)),
                "barons": int(t.get("barons", 0)),
                "voidGrubs": int(t.get("voidGrubs", 0)),
                "towers": int(t.get("towersDestroyed", 0)),
                "bans": bans,
                "picks": picks,
                "players": [
                    {
                        "name": p.get("name", "Unknown"),
                        "role": p.get("role", ""),
                        "champion": p.get("character", {}).get("name", ""),
                        "kills": int(p.get("kills", 0)),
                        "deaths": int(p.get("deaths", 0)),
                        "assists": int(p.get("killAssistsGiven", 0)),
                        "netWorth": int(p.get("netWorth", 0)),
                    }
                    for p in t.get("players", [])
                ],
            })

        normalized_games.append({
            "gameId": g.get("id", f"game-{idx}"),
            "gameNumber": int(g.get("sequenceNumber", idx)),
            "durationMin": round(int(g.get("durationSeconds", 0)) / 60.0, 1),
            "patch": g.get("patch", ""),
            "teams": teams_out,
        })

    return {
        "seriesId": series.get("id", "unknown"),
        "format": series.get("format", "best-of-3"),
        "teams": [t.get("name", "") for t in series.get("teams", [])],
        "games": normalized_games,
        "fearlessLockedChampions": sorted(fearless_used),
    }
