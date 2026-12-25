import React, { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ChevronRight,
  Lock,
  RotateCcw,
  Search,
  Sparkles,
  Undo2,
  Zap,
} from "lucide-react";
import type { DraftState, ProDataBundle, Role } from "../types";
import {
  PRO_DRAFT_SEQUENCE,
  advanceToNextFearlessGame,
  applyDraftAction,
  computeLiveWinProbability,
  createInitialDraftState,
  getDraftRecommendations,
  getUnavailableChampions,
  undoDraftAction,
} from "../lib/draftEngine";
import { ChampAvatar } from "./ChampAvatar";

interface FearlessDraftTabProps {
  bundle: ProDataBundle;
  draftState: DraftState;
  setDraftState: React.Dispatch<React.SetStateAction<DraftState>>;
}

const ROLES: { key: "all" | Role; label: string }[] = [
  { key: "all", label: "ALL" },
  { key: "top", label: "TOP" },
  { key: "jng", label: "JNG" },
  { key: "mid", label: "MID" },
  { key: "bot", label: "BOT" },
  { key: "sup", label: "SUP" },
];

export const FearlessDraftTab: React.FC<FearlessDraftTabProps> = ({
  bundle,
  draftState,
  setDraftState,
}) => {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");

  const currentStep =
    draftState.stepIndex < PRO_DRAFT_SEQUENCE.length
      ? PRO_DRAFT_SEQUENCE[draftState.stepIndex]
      : null;

  const unavailable = useMemo(() => getUnavailableChampions(draftState), [draftState]);
  const winProb = useMemo(() => computeLiveWinProbability(draftState, bundle), [draftState, bundle]);
  const recommendations = useMemo(
    () => getDraftRecommendations(draftState, bundle, 6),
    [draftState, bundle]
  );

  const filteredChampions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return Object.values(bundle.champions)
      .filter((c) => {
        if (q && !c.name.toLowerCase().includes(q)) return false;
        if (roleFilter !== "all" && !c.roles.includes(roleFilter)) return false;
        return true;
      })
      .sort((a, b) => b.presence - a.presence);
  }, [bundle.champions, search, roleFilter]);

  const handleSelectChampion = (champName: string) => {
    if (!currentStep || unavailable.has(champName)) return;
    setDraftState((prev) => applyDraftAction(prev, champName));
  };

  const handleAutoStep = () => {
    if (recommendations.length > 0) {
      handleSelectChampion(recommendations[0].champion);
    }
  };

  const handleSwapSides = () => {
    setDraftState((prev) =>
      createInitialDraftState(prev.redTeam, prev.blueTeam, prev.gameNumber, prev.fearlessLocked)
    );
  };

  const handleNextGame = () => {
    setDraftState((prev) => advanceToNextFearlessGame(prev, true));
  };

  const handleResetSeries = () => {
    setDraftState((prev) => createInitialDraftState(prev.blueTeam, prev.redTeam, 1, []));
  };

  const bluePct = (winProb.blueWinProb * 100).toFixed(1);
  const redPct = (winProb.redWinProb * 100).toFixed(1);

  return (
    <div className="space-y-5">
      {/* Series & Fearless Control Bar */}
      <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-md bg-violet-500/15 border border-violet-500/35 text-violet-300 font-mono text-xs font-bold">
            FEARLESS BO5 · GAME {draftState.gameNumber}
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {draftState.fearlessLocked.length} champs locked from prior games
          </span>
          {currentStep ? (
            <span
              className={`px-2.5 py-1 rounded-md font-mono text-xs font-bold border ${
                currentStep.side === "Blue"
                  ? "bg-sky-500/15 border-sky-500/40 text-sky-300"
                  : "bg-rose-500/15 border-rose-500/40 text-rose-300"
              }`}
            >
              NEXT: {currentStep.label}
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold">
              DRAFT COMPLETE
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentStep && (
            <button
              onClick={handleAutoStep}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00AEEF] hover:bg-[#0099d4] text-slate-950 font-semibold text-xs transition cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" /> Apply Top AI Rec
            </button>
          )}
          <button
            onClick={() => setDraftState((p) => undoDraftAction(p))}
            disabled={draftState.stepIndex === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-medium cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </button>
          <button
            onClick={handleSwapSides}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" /> Swap Sides
          </button>
          <button
            onClick={handleNextGame}
            disabled={draftState.gameNumber >= 5}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
          >
            Lock &amp; Next Game <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetSeries}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-300 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Series
          </button>
        </div>
      </div>

      {/* Live Draft Win Probability Meter */}
      <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-4">
        <div className="flex items-center justify-between text-xs mb-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sky-400 uppercase tracking-wider">BLUE · {draftState.blueTeam}</span>
            <span className="text-lg font-extrabold font-mono text-white">{bluePct}%</span>
          </div>
          <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
            Live Draft Win-Prob Model (calibrated on {bundle.meta.totalProGamesAnalyzed.toLocaleString()} 2026 pro games)
          </span>
          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold font-mono text-white">{redPct}%</span>
            <span className="font-bold text-rose-400 uppercase tracking-wider">{draftState.redTeam} · RED</span>
          </div>
        </div>
        <div className="h-3 rounded-full bg-rose-500/80 overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-[#0077B6] to-[#00AEEF] transition-all duration-300"
            style={{ width: `${bluePct}%` }}
          />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono">
          {[
            { label: "Team Macro", val: winProb.factors.teamStrengthDelta },
            { label: "Champ Power", val: winProb.factors.championPower },
            { label: "Synergy", val: winProb.factors.synergyDelta },
            { label: "Counters", val: winProb.factors.counterDelta },
            { label: "Comfort", val: winProb.factors.comfortDelta },
          ].map((f) => (
            <span
              key={f.label}
              className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
            >
              {f.label}:{" "}
              <span className={f.val >= 0 ? "text-sky-400 font-semibold" : "text-rose-400 font-semibold"}>
                {f.val >= 0 ? "+" : ""}
                {(f.val * 100).toFixed(1)}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* 3-Column Draft Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Blue Side Column */}
        <div className="lg:col-span-3 rounded-xl bg-[#0B1222] border border-sky-500/30 p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">
              BLUE · {draftState.blueTeam}
            </span>
            <span className="text-[10px] font-mono text-slate-400">First Pick</span>
          </div>
          {/* Blue Bans */}
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-500 mb-1.5">Bans</div>
            <div className="grid grid-cols-5 gap-1.5">
              {draftState.blueBans.map((b, idx) => {
                const isActive = currentStep?.side === "Blue" && currentStep.action === "ban" && currentStep.slot === idx;
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-md border flex items-center justify-center overflow-hidden ${
                      isActive
                        ? "border-[#00AEEF] ring-2 ring-[#00AEEF]/40 bg-sky-950/50 animate-pulse"
                        : "border-slate-800 bg-slate-900/90"
                    }`}
                  >
                    {b ? (
                      <ChampAvatar
                        name={b}
                        champId={bundle.champions[b]?.id}
                        ddragonVersion={bundle.meta.ddragonVersion}
                        size="md"
                        dimmed
                        className="w-full h-full border-0"
                      />
                    ) : (
                      <span className="text-[10px] font-mono text-slate-600">B{idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          {/* Blue Picks */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono uppercase text-slate-500">Picks</div>
            {draftState.bluePicks.map((p, idx) => {
              const isActive = currentStep?.side === "Blue" && currentStep.action === "pick" && currentStep.slot === idx;
              const meta = p ? bundle.champions[p] : undefined;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2.5 p-2 rounded-lg border transition ${
                    isActive
                      ? "border-[#00AEEF] bg-sky-950/40 ring-1 ring-[#00AEEF]/40"
                      : "border-slate-800/90 bg-slate-900/60"
                  }`}
                >
                  {p ? (
                    <ChampAvatar
                      name={p}
                      champId={meta?.id}
                      ddragonVersion={bundle.meta.ddragonVersion}
                      size="sm"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-md bg-slate-800/80 border border-slate-700/70 flex items-center justify-center text-[10px] font-mono text-slate-500">
                      B{idx + 1}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{p ?? `Blue Pick ${idx + 1}`}</div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {meta ? `${meta.roles.join("/").toUpperCase()} · ${(meta.winRate * 100).toFixed(0)}% WR` : "Awaiting lock"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Column: AI Recommendations + Champion Pool */}
        <div className="lg:col-span-6 space-y-4">
          {/* AI-Ranked Recommendations */}
          <div className="rounded-xl bg-[#0B1222] border border-[#00AEEF]/35 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00AEEF]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  {currentStep
                    ? `AI-Ranked ${currentStep.action === "ban" ? "Ban" : "Pick"} Recommendations (${currentStep.side})`
                    : "Draft Complete — Ready for Next Fearless Game"}
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Click to lock</span>
            </div>

            {currentStep ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {recommendations.map((rec) => {
                  const meta = bundle.champions[rec.champion];
                  return (
                    <button
                      key={rec.champion}
                      onClick={() => handleSelectChampion(rec.champion)}
                      className="text-left p-2.5 rounded-lg bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-[#00AEEF]/60 transition flex items-start gap-2.5 cursor-pointer"
                    >
                      <ChampAvatar
                        name={rec.champion}
                        champId={meta?.id}
                        ddragonVersion={bundle.meta.ddragonVersion}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-white truncate">{rec.champion}</span>
                          <span
                            className={`text-[10px] font-mono font-bold ${
                              rec.winProbDelta >= 0 ? "text-emerald-400" : "text-amber-300"
                            }`}
                          >
                            {rec.winProbDelta >= 0 ? "+" : ""}
                            {rec.winProbDelta}% WP
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#00AEEF]/15 text-[#00AEEF] font-semibold">
                            {rec.tag}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500 uppercase">
                            {rec.roles.slice(0, 2).join("/")}
                          </span>
                        </div>
                        <p className="mt-1 text-[10px] text-slate-400 leading-snug line-clamp-2">
                          {rec.reason}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-4 text-xs text-slate-400">
                All 20 draft actions locked. Click <strong className="text-violet-300">Lock &amp; Next Game</strong> above to carry all 10 played champions into Game {Math.min(5, draftState.gameNumber + 1)} Fearless lockouts.
              </div>
            )}
          </div>

          {/* Searchable Champion Grid */}
          <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="relative flex-1 min-w-[160px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search 173 champions..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00AEEF]"
                />
              </div>
              <div className="flex items-center gap-1">
                {ROLES.map((r) => (
                  <button
                    key={r.key}
                    onClick={() => setRoleFilter(r.key)}
                    className={`px-2 py-1 rounded text-[10px] font-mono font-bold transition cursor-pointer ${
                      roleFilter === r.key
                        ? "bg-[#00AEEF] text-slate-950"
                        : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-7 gap-2 max-h-64 overflow-y-auto pr-1">
              {filteredChampions.slice(0, 70).map((c) => {
                const isFearless = draftState.fearlessLocked.includes(c.name);
                const isUsed = unavailable.has(c.name);
                return (
                  <button
                    key={c.name}
                    disabled={isUsed || !currentStep}
                    onClick={() => handleSelectChampion(c.name)}
                    className={`group relative flex flex-col items-center p-1.5 rounded-lg border transition ${
                      isUsed
                        ? "border-slate-800/50 bg-slate-950/60 cursor-not-allowed"
                        : "border-slate-800 bg-slate-900/70 hover:border-[#00AEEF] hover:bg-slate-800 cursor-pointer"
                    }`}
                  >
                    <ChampAvatar
                      name={c.name}
                      champId={c.id}
                      ddragonVersion={bundle.meta.ddragonVersion}
                      size="md"
                      dimmed={isUsed}
                    />
                    {isFearless && (
                      <span className="absolute top-1 right-1 p-0.5 rounded bg-violet-600 text-white" title="Fearless Locked">
                        <Lock className="w-2.5 h-2.5" />
                      </span>
                    )}
                    <span className="mt-1 text-[10px] font-medium text-slate-300 truncate w-full text-center">
                      {c.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Red Side Column */}
        <div className="lg:col-span-3 rounded-xl bg-[#0B1222] border border-rose-500/30 p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-400">
              RED · {draftState.redTeam}
            </span>
            <span className="text-[10px] font-mono text-slate-400">Counter Pick</span>
          </div>
          {/* Red Bans */}
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-500 mb-1.5">Bans</div>
            <div className="grid grid-cols-5 gap-1.5">
              {draftState.redBans.map((b, idx) => {
                const isActive = currentStep?.side === "Red" && currentStep.action === "ban" && currentStep.slot === idx;
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-md border flex items-center justify-center overflow-hidden ${
                      isActive
                        ? "border-rose-400 ring-2 ring-rose-400/40 bg-rose-950/50 animate-pulse"
                        : "border-slate-800 bg-slate-900/90"
                    }`}
                  >
                    {b ? (
                      <ChampAvatar
                        name={b}
                        champId={bundle.champions[b]?.id}
                        ddragonVersion={bundle.meta.ddragonVersion}
                        size="md"
                        dimmed
                        className="w-full h-full border-0"
                      />
                    ) : (
                      <span className="text-[10px] font-mono text-slate-600">R{idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          {/* Red Picks */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono uppercase text-slate-500">Picks</div>
            {draftState.redPicks.map((p, idx) => {
              const isActive = currentStep?.side === "Red" && currentStep.action === "pick" && currentStep.slot === idx;
              const meta = p ? bundle.champions[p] : undefined;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2.5 p-2 rounded-lg border transition ${
                    isActive
                      ? "border-rose-400 bg-rose-950/40 ring-1 ring-rose-400/40"
                      : "border-slate-800/90 bg-slate-900/60"
                  }`}
                >
                  {p ? (
                    <ChampAvatar
                      name={p}
                      champId={meta?.id}
                      ddragonVersion={bundle.meta.ddragonVersion}
                      size="sm"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-md bg-slate-800/80 border border-slate-700/70 flex items-center justify-center text-[10px] font-mono text-slate-500">
                      R{idx + 1}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{p ?? `Red Pick ${idx + 1}`}</div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {meta ? `${meta.roles.join("/").toUpperCase()} · ${(meta.winRate * 100).toFixed(0)}% WR` : "Awaiting lock"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fearless Lockout Tray */}
      <div className="rounded-xl bg-[#0B1222] border border-violet-500/30 p-4">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-violet-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-violet-300">
              Fearless Draft Series Lockouts ({draftState.fearlessLocked.length} Champions Unavailable)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            Played champions automatically lock across Games 2–5
          </span>
        </div>
        {draftState.fearlessLocked.length === 0 ? (
          <p className="text-xs text-slate-500">
            No champions locked yet (Game 1). Complete picks or import a GRID Series State export to populate Fearless lockouts.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {draftState.fearlessLocked.map((c) => (
              <div
                key={c}
                className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-violet-950/40 border border-violet-500/30 text-xs text-violet-200"
              >
                <ChampAvatar
                  name={c}
                  champId={bundle.champions[c]?.id}
                  ddragonVersion={bundle.meta.ddragonVersion}
                  size="xs"
                />
                <span className="font-medium">{c}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
