import type {
  DraftRecommendation,
  DraftState,
  DraftStep,
  ProDataBundle,
  Side,
  TeamDossier,
  WinProbBreakdown,
} from "../types";

/** Standard Riot Pro Tournament Draft Order (20 steps: 6 bans, 6 picks, 4 bans, 4 picks) */
export const PRO_DRAFT_SEQUENCE: DraftStep[] = [
  // Ban Phase 1
  { index: 0, side: "Blue", action: "ban", slot: 0, phase: 1, label: "Blue Ban 1" },
  { index: 1, side: "Red", action: "ban", slot: 0, phase: 1, label: "Red Ban 1" },
  { index: 2, side: "Blue", action: "ban", slot: 1, phase: 1, label: "Blue Ban 2" },
  { index: 3, side: "Red", action: "ban", slot: 1, phase: 1, label: "Red Ban 2" },
  { index: 4, side: "Blue", action: "ban", slot: 2, phase: 1, label: "Blue Ban 3" },
  { index: 5, side: "Red", action: "ban", slot: 2, phase: 1, label: "Red Ban 3" },
  // Pick Phase 1
  { index: 6, side: "Blue", action: "pick", slot: 0, phase: 1, label: "Blue Pick 1 (B1)" },
  { index: 7, side: "Red", action: "pick", slot: 0, phase: 1, label: "Red Pick 1 (R1)" },
  { index: 8, side: "Red", action: "pick", slot: 1, phase: 1, label: "Red Pick 2 (R2)" },
  { index: 9, side: "Blue", action: "pick", slot: 1, phase: 1, label: "Blue Pick 2 (B2)" },
  { index: 10, side: "Blue", action: "pick", slot: 2, phase: 1, label: "Blue Pick 3 (B3)" },
  { index: 11, side: "Red", action: "pick", slot: 2, phase: 1, label: "Red Pick 3 (R3)" },
  // Ban Phase 2
  { index: 12, side: "Red", action: "ban", slot: 3, phase: 2, label: "Red Ban 4" },
  { index: 13, side: "Blue", action: "ban", slot: 3, phase: 2, label: "Blue Ban 4" },
  { index: 14, side: "Red", action: "ban", slot: 4, phase: 2, label: "Red Ban 5" },
  { index: 15, side: "Blue", action: "ban", slot: 4, phase: 2, label: "Blue Ban 5" },
  // Pick Phase 2
  { index: 16, side: "Red", action: "pick", slot: 3, phase: 2, label: "Red Pick 4 (R4)" },
  { index: 17, side: "Blue", action: "pick", slot: 3, phase: 2, label: "Blue Pick 4 (B4)" },
  { index: 18, side: "Blue", action: "pick", slot: 4, phase: 2, label: "Blue Pick 5 (B5)" },
  { index: 19, side: "Red", action: "pick", slot: 4, phase: 2, label: "Red Pick 5 (R5)" },
];

export function createInitialDraftState(
  blueTeam: string,
  redTeam: string,
  gameNumber = 1,
  fearlessLocked: string[] = []
): DraftState {
  return {
    gameNumber,
    blueTeam,
    redTeam,
    blueBans: [null, null, null, null, null],
    redBans: [null, null, null, null, null],
    bluePicks: [null, null, null, null, null],
    redPicks: [null, null, null, null, null],
    fearlessLocked: [...new Set(fearlessLocked)],
    stepIndex: 0,
  };
}

export function getUnavailableChampions(state: DraftState): Set<string> {
  const used = new Set<string>(state.fearlessLocked);
  for (const c of [...state.blueBans, ...state.redBans, ...state.bluePicks, ...state.redPicks]) {
    if (c) used.add(c);
  }
  return used;
}

export function applyDraftAction(state: DraftState, champion: string): DraftState {
  if (state.stepIndex >= PRO_DRAFT_SEQUENCE.length) return state;
  const unavailable = getUnavailableChampions(state);
  if (unavailable.has(champion)) return state;

  const step = PRO_DRAFT_SEQUENCE[state.stepIndex];
  const next: DraftState = {
    ...state,
    blueBans: [...state.blueBans],
    redBans: [...state.redBans],
    bluePicks: [...state.bluePicks],
    redPicks: [...state.redPicks],
    stepIndex: state.stepIndex + 1,
  };

  if (step.side === "Blue" && step.action === "ban") next.blueBans[step.slot] = champion;
  else if (step.side === "Red" && step.action === "ban") next.redBans[step.slot] = champion;
  else if (step.side === "Blue" && step.action === "pick") next.bluePicks[step.slot] = champion;
  else if (step.side === "Red" && step.action === "pick") next.redPicks[step.slot] = champion;

  return next;
}

export function undoDraftAction(state: DraftState): DraftState {
  if (state.stepIndex <= 0) return state;
  const prevIdx = state.stepIndex - 1;
  const step = PRO_DRAFT_SEQUENCE[prevIdx];
  const next: DraftState = {
    ...state,
    blueBans: [...state.blueBans],
    redBans: [...state.redBans],
    bluePicks: [...state.bluePicks],
    redPicks: [...state.redPicks],
    stepIndex: prevIdx,
  };

  if (step.side === "Blue" && step.action === "ban") next.blueBans[step.slot] = null;
  else if (step.side === "Red" && step.action === "ban") next.redBans[step.slot] = null;
  else if (step.side === "Blue" && step.action === "pick") next.bluePicks[step.slot] = null;
  else if (step.side === "Red" && step.action === "pick") next.redPicks[step.slot] = null;

  return next;
}

export function advanceToNextFearlessGame(state: DraftState, swapSides = true): DraftState {
  const newlyPlayed = [...state.bluePicks, ...state.redPicks].filter((c): c is string => Boolean(c));
  const mergedLocked = [...new Set([...state.fearlessLocked, ...newlyPlayed])];
  const nextGame = Math.min(5, state.gameNumber + 1);
  return createInitialDraftState(
    swapSides ? state.redTeam : state.blueTeam,
    swapSides ? state.blueTeam : state.redTeam,
    nextGame,
    mergedLocked
  );
}

function getTeamComfortBonus(team: TeamDossier | undefined, picks: string[]): number {
  if (!team || picks.length === 0) return 0;
  const pickMap = new Map(team.topPicks.map((p) => [p.champion, p]));
  let total = 0;
  for (const c of picks) {
    const stat = pickMap.get(c);
    if (stat && stat.games >= 3) {
      total += (stat.winRate - 0.5) * Math.min(1, stat.games / 10);
    }
  }
  return total;
}

export function computeLiveWinProbability(
  state: DraftState,
  bundle: ProDataBundle
): WinProbBreakdown {
  const w = bundle.draftModel.weights;
  const bluePicks = state.bluePicks.filter((c): c is string => Boolean(c));
  const redPicks = state.redPicks.filter((c): c is string => Boolean(c));

  const blueTeam = bundle.teams[state.blueTeam];
  const redTeam = bundle.teams[state.redTeam];

  // 1. Champion base strength (Blue - Red)
  const bBase = bluePicks.reduce((acc, c) => acc + ((bundle.champions[c]?.smoothedWr ?? 0.5) - 0.5), 0);
  const rBase = redPicks.reduce((acc, c) => acc + ((bundle.champions[c]?.smoothedWr ?? 0.5) - 0.5), 0);
  const championPower = (bBase - rBase) * w.championStrength;

  // 2. Synergy lift (Blue - Red)
  const calcSyn = (picks: string[]) => {
    let s = 0;
    for (let i = 0; i < picks.length; i++) {
      for (let j = i + 1; j < picks.length; j++) {
        const key = picks[i] < picks[j] ? `${picks[i]}|${picks[j]}` : `${picks[j]}|${picks[i]}`;
        s += bundle.synergies[key] ?? 0;
      }
    }
    return s;
  };
  const synergyDelta = (calcSyn(bluePicks) - calcSyn(redPicks)) * w.synergyLift;

  // 3. Head-to-head counter lift (Blue vs Red)
  let cnt = 0;
  for (const bc of bluePicks) {
    for (const rc of redPicks) {
      cnt += bundle.counters[`${bc}>${rc}`] ?? 0;
    }
  }
  const counterDelta = cnt * w.counterLift;

  // 4. Team baseline strength (Fearless-adjusted if Game 3+)
  const getTeamStrength = (t: TeamDossier | undefined, side: Side) => {
    if (!t) return 0.5;
    const baseWr =
      state.gameNumber >= 3 && t.fearless.g3plus.games >= 5
        ? 0.55 * t.macro.winRate + 0.45 * t.fearless.g3plus.winRate
        : t.macro.winRate;
    const sideWr = side === "Blue" ? (t.macro.blueWinRate ?? baseWr) : (t.macro.redWinRate ?? baseWr);
    return 0.7 * baseWr + 0.3 * sideWr;
  };
  const teamStrengthDelta = (getTeamStrength(blueTeam, "Blue") - getTeamStrength(redTeam, "Red")) * w.teamStrength;

  // 5. Player/team champion comfort delta
  const comfortDelta = (getTeamComfortBonus(blueTeam, bluePicks) - getTeamComfortBonus(redTeam, redPicks)) * w.teamComfort;

  const sideAdvantage = w.blueIntercept;
  const logit = Math.max(
    -3.5,
    Math.min(3.5, sideAdvantage + championPower + synergyDelta + counterDelta + teamStrengthDelta + comfortDelta)
  );
  const blueWinProb = 1 / (1 + Math.exp(-logit));

  return {
    blueWinProb,
    redWinProb: 1 - blueWinProb,
    factors: {
      sideAdvantage,
      championPower,
      synergyDelta,
      counterDelta,
      teamStrengthDelta,
      comfortDelta,
    },
  };
}

export function getDraftRecommendations(
  state: DraftState,
  bundle: ProDataBundle,
  limit = 6
): DraftRecommendation[] {
  if (state.stepIndex >= PRO_DRAFT_SEQUENCE.length) return [];
  const step = PRO_DRAFT_SEQUENCE[state.stepIndex];
  const unavailable = getUnavailableChampions(state);
  const actingTeam = bundle.teams[step.side === "Blue" ? state.blueTeam : state.redTeam];
  const oppTeam = bundle.teams[step.side === "Blue" ? state.redTeam : state.blueTeam];

  const baseProb = computeLiveWinProbability(state, bundle);
  const currentWinProb = step.side === "Blue" ? baseProb.blueWinProb : baseProb.redWinProb;

  const candidates = Object.values(bundle.champions).filter(
    (c) => !unavailable.has(c.name) && (c.picks + c.bans >= 20)
  );

  const oppPickMap = new Map((oppTeam?.topPicks ?? []).map((p) => [p.champion, p]));
  const oppBanAgainstMap = new Map((oppTeam?.topBansAgainst ?? []).map((b) => [b.champion, b]));
  const myPickMap = new Map((actingTeam?.topPicks ?? []).map((p) => [p.champion, p]));
  const myPicks = (step.side === "Blue" ? state.bluePicks : state.redPicks).filter((c): c is string => Boolean(c));
  const oppPicks = (step.side === "Blue" ? state.redPicks : state.bluePicks).filter((c): c is string => Boolean(c));

  const scored: DraftRecommendation[] = [];

  for (const champ of candidates) {
    if (step.action === "ban") {
      const oppStat = oppPickMap.get(champ.name);
      const targetBan = oppBanAgainstMap.get(champ.name);
      const presenceScore = champ.presence * 1.4;
      const comfortThreat = oppStat ? (oppStat.games / Math.max(oppTeam?.macro.games ?? 50, 20)) * (0.6 + oppStat.winRate) * 4.0 : 0;
      const respectThreat = targetBan ? targetBan.rate * 2.6 : 0;

      // Check if champion counters our already-picked champions
      let counterThreat = 0;
      for (const mp of myPicks) {
        counterThreat += Math.max(0, bundle.counters[`${champ.name}>${mp}`] ?? 0) * 5;
      }

      const score = comfortThreat + respectThreat + counterThreat + presenceScore;
      let tag: DraftRecommendation["tag"] = "META POWER";
      let reason = `High 2026 pro presence (${Math.round(champ.presence * 100)}%, ${Math.round(champ.winRate * 100)}% WR).`;

      if (oppStat && oppStat.games >= 4 && comfortThreat >= respectThreat) {
        tag = state.gameNumber >= 3 ? "FEARLESS PINCH" : "DENY COMFORT";
        reason = `${oppTeam?.name} has ${oppStat.games} games on ${champ.name} (${Math.round(oppStat.winRate * 100)}% WR).`;
      } else if (targetBan && targetBan.count >= 6) {
        tag = "DENY COMFORT";
        reason = `Banned against ${oppTeam?.name} in ${Math.round(targetBan.rate * 100)}% of 2026 games (${targetBan.count}x).`;
      } else if (counterThreat > 0.2) {
        tag = "COUNTER";
        reason = `Protects your current draft from a strong ${champ.name} counter-matchup.`;
      }

      // Estimate denial value as positive percentage points
      const estDelta = Number(Math.min(4.8, score * 1.15).toFixed(1));
      scored.push({
        champion: champ.name,
        score,
        winProbDelta: estDelta,
        reason,
        tag,
        roles: champ.roles,
      });
    } else {
      // Pick recommendation: simulate applying this pick and measure win-prob delta
      const simulated = applyDraftAction(state, champ.name);
      const nextProb = computeLiveWinProbability(simulated, bundle);
      const newWinProb = step.side === "Blue" ? nextProb.blueWinProb : nextProb.redWinProb;
      const wpDeltaPct = Number(((newWinProb - currentWinProb) * 100).toFixed(1));

      const myStat = myPickMap.get(champ.name);
      let bestSyn = 0;
      let synPartner = "";
      for (const mp of myPicks) {
        const key = champ.name < mp ? `${champ.name}|${mp}` : `${mp}|${champ.name}`;
        const lift = bundle.synergies[key] ?? 0;
        if (lift > bestSyn) {
          bestSyn = lift;
          synPartner = mp;
        }
      }
      let bestCnt = 0;
      let cntTarget = "";
      for (const op of oppPicks) {
        const lift = bundle.counters[`${champ.name}>${op}`] ?? 0;
        if (lift > bestCnt) {
          bestCnt = lift;
          cntTarget = op;
        }
      }

      const score = wpDeltaPct + champ.presence * 1.8 + (myStat ? myStat.games * 0.08 : 0);
      let tag: DraftRecommendation["tag"] = "META POWER";
      let reason = `Strong 2026 meta value (${Math.round(champ.winRate * 100)}% WR across ${champ.picks} pro games).`;

      if (bestCnt >= 0.035 && cntTarget) {
        tag = "COUNTER";
        reason = `Statistical counter into ${cntTarget} (+${(bestCnt * 100).toFixed(1)}% pro matchup lift).`;
      } else if (bestSyn >= 0.03 && synPartner) {
        tag = "SYNERGY";
        reason = `High-synergy duo with ${synPartner} (+${(bestSyn * 100).toFixed(1)}% pro co-pick lift).`;
      } else if (myStat && myStat.games >= 4) {
        tag = state.gameNumber >= 3 ? "FEARLESS PINCH" : "DENY COMFORT";
        reason = `${actingTeam?.name} comfort pick (${myStat.wins}W-${myStat.games - myStat.wins}L, ${Math.round(myStat.winRate * 100)}% WR).`;
      }

      scored.push({
        champion: champ.name,
        score,
        winProbDelta: wpDeltaPct,
        reason,
        tag,
        roles: champ.roles,
      });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function getChampionPortraitUrl(champId: string, ddragonVersion: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${ddragonVersion}/img/champion/${champId}.png`;
}
