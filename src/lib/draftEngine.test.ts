import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  advanceToNextFearlessGame,
  applyDraftAction,
  computeLiveWinProbability,
  createInitialDraftState,
  getDraftRecommendations,
  undoDraftAction,
} from "./draftEngine";
import { parseGridSeriesJson } from "./gridAdapter";
import { generateCoachBriefMarkdown } from "./reportGenerator";
import type { ProDataBundle } from "../types";

const bundlePath = path.resolve(process.cwd(), "public/data/pro-2026.json");
const sampleGridPath = path.resolve(process.cwd(), "public/data/sample-grid-series.json");
const bundle: ProDataBundle = JSON.parse(fs.readFileSync(bundlePath, "utf-8"));

describe("SkyDraft Fearless Draft Engine", () => {
  it("enforces standard 20-step ban/pick sequence and prevents duplicate picks", () => {
    let state = createInitialDraftState("Cloud9", "Team Liquid", 1);
    state = applyDraftAction(state, "Azir"); // Blue Ban 1
    expect(state.blueBans[0]).toBe("Azir");
    expect(state.stepIndex).toBe(1);

    // Duplicate ban should be ignored
    const dup = applyDraftAction(state, "Azir");
    expect(dup.stepIndex).toBe(1);

    // Undo restores slot
    const undone = undoDraftAction(state);
    expect(undone.blueBans[0]).toBeNull();
    expect(undone.stepIndex).toBe(0);
  });

  it("carries played champions into Fearless Draft lockouts for Game 2+", () => {
    let state = createInitialDraftState("Cloud9", "FlyQuest", 1);
    const seq = [
      "Azir", "Orianna", "Rumble", "Vi", "Varus", "Kalista", // 6 bans
      "Ahri", "Sejuani", "Jayce", "Corki", "Nautilus", "Rakan", // 6 picks
    ];
    for (const c of seq) state = applyDraftAction(state, c);

    const g2 = advanceToNextFearlessGame(state, true);
    expect(g2.gameNumber).toBe(2);
    expect(g2.blueTeam).toBe("FlyQuest");
    expect(g2.redTeam).toBe("Cloud9");
    expect(g2.fearlessLocked).toContain("Ahri");
    expect(g2.fearlessLocked).toContain("Sejuani");
    expect(g2.fearlessLocked).not.toContain("Azir"); // Banned champs are NOT Fearless locked
  });

  it("computes bounded live win probability and ranks actionable recommendations", () => {
    let state = createInitialDraftState("Cloud9", "Team Liquid", 1);
    const wp0 = computeLiveWinProbability(state, bundle);
    expect(wp0.blueWinProb).toBeGreaterThan(0.15);
    expect(wp0.blueWinProb).toBeLessThan(0.85);
    expect(wp0.blueWinProb + wp0.redWinProb).toBeCloseTo(1, 5);

    const banRecs = getDraftRecommendations(state, bundle, 5);
    expect(banRecs.length).toBe(5);
    expect(banRecs[0].reason.length).toBeGreaterThan(10);

    // Advance to Blue Pick 1
    for (const b of ["Azir", "Orianna", "Rumble", "Vi", "Varus", "Kalista"]) {
      state = applyDraftAction(state, b);
    }
    const pickRecs = getDraftRecommendations(state, bundle, 5);
    expect(pickRecs.length).toBe(5);
    expect(pickRecs[0].champion).not.toBe("Azir");
  });
});

describe("GRID Series State Adapter & Coach Brief", () => {
  it("parses GRID Series State sample JSON and extracts Fearless lockouts", () => {
    const raw = JSON.parse(fs.readFileSync(sampleGridPath, "utf-8"));
    const parsed = parseGridSeriesJson(raw);
    expect(parsed.seriesId).toBe("grid-demo-c9-tl-2026-01-24");
    expect(parsed.games.length).toBe(2);
    expect(parsed.fearlessLockedChampions.length).toBeGreaterThanOrEqual(15);
  });

  it("generates a complete Markdown pre-match brief for Cloud9 vs LYON", () => {
    const md = generateCoachBriefMarkdown(bundle.teams["Cloud9"], bundle.teams["LYON"]);
    expect(md).toContain("Cloud9 Pre-Match Scouting Brief — vs LYON");
    expect(md).toContain("Fearless Draft Series Profile");
    expect(md).toContain("Roster Fearless Pool Depth");
  });
});
