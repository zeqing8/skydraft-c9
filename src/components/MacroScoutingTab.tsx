import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  Flame,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { ProDataBundle, TeamDossier } from "../types";
import { ChampAvatar } from "./ChampAvatar";

interface MacroScoutingTabProps {
  bundle: ProDataBundle;
  c9: TeamDossier;
  opponent: TeamDossier;
  isSelfScout: boolean;
  onJumpToDraft: () => void;
}

const pct = (v?: number) => `${((v ?? 0) * 100).toFixed(1)}%`;
const signed = (v?: number) => {
  const n = Math.round(v ?? 0);
  return n >= 0 ? `+${n}` : `${n}`;
};

export const MacroScoutingTab: React.FC<MacroScoutingTabProps> = ({
  bundle,
  c9,
  opponent,
  isSelfScout,
  onJumpToDraft,
}) => {
  const m = opponent.macro;
  const c9m = c9.macro;
  const g1Wr = (opponent.fearless.g1.winRate ?? 0) * 100;
  const g2Wr = (opponent.fearless.g2.winRate ?? 0) * 100;
  const g3Wr = (opponent.fearless.g3plus.winRate ?? 0) * 100;
  const fearlessDelta = g3Wr - g1Wr;

  // Normalize macro axes 0..100 for radar comparison
  const normGd15 = (v?: number) => Math.max(5, Math.min(95, 50 + ((v ?? 0) / 2500) * 45));
  const normGrubs = (v?: number) => Math.max(5, Math.min(95, ((v ?? 0) / 3.2) * 100));

  const radarData = [
    {
      axis: "Win Rate",
      Cloud9: Math.round(c9m.winRate * 100),
      Target: Math.round(m.winRate * 100),
    },
    {
      axis: "GD@15 Pace",
      Cloud9: Math.round(normGd15(c9m.gd15)),
      Target: Math.round(normGd15(m.gd15)),
    },
    {
      axis: "First Blood",
      Cloud9: Math.round((c9m.firstBloodRate ?? 0) * 100),
      Target: Math.round((m.firstBloodRate ?? 0) * 100),
    },
    {
      axis: "First Dragon",
      Cloud9: Math.round((c9m.firstDragonRate ?? 0) * 100),
      Target: Math.round((m.firstDragonRate ?? 0) * 100),
    },
    {
      axis: "Void Grubs",
      Cloud9: Math.round(normGrubs(c9m.avgVoidGrubs)),
      Target: Math.round(normGrubs(m.avgVoidGrubs)),
    },
    {
      axis: "First Baron",
      Cloud9: Math.round((c9m.firstBaronRate ?? 0) * 100),
      Target: Math.round((m.firstBaronRate ?? 0) * 100),
    },
  ];

  const fearlessBarData = [
    {
      stage: `Game 1 (n=${opponent.fearless.g1.games})`,
      [opponent.name]: Number(g1Wr.toFixed(1)),
      Cloud9: Number(((c9.fearless.g1.winRate ?? 0) * 100).toFixed(1)),
    },
    {
      stage: `Game 2 (n=${opponent.fearless.g2.games})`,
      [opponent.name]: Number(g2Wr.toFixed(1)),
      Cloud9: Number(((c9.fearless.g2.winRate ?? 0) * 100).toFixed(1)),
    },
    {
      stage: `Game 3–5 (n=${opponent.fearless.g3plus.games})`,
      [opponent.name]: Number(g3Wr.toFixed(1)),
      Cloud9: Number(((c9.fearless.g3plus.winRate ?? 0) * 100).toFixed(1)),
    },
  ];

  const objectiveRows = [
    { label: "First Blood", c9Val: (c9m.firstBloodRate ?? 0) * 100, oppVal: (m.firstBloodRate ?? 0) * 100, unit: "%" },
    { label: "First Dragon", c9Val: (c9m.firstDragonRate ?? 0) * 100, oppVal: (m.firstDragonRate ?? 0) * 100, unit: "%" },
    { label: "First Herald", c9Val: (c9m.firstHeraldRate ?? 0) * 100, oppVal: (m.firstHeraldRate ?? 0) * 100, unit: "%" },
    { label: "First Tower", c9Val: (c9m.firstTowerRate ?? 0) * 100, oppVal: (m.firstTowerRate ?? 0) * 100, unit: "%" },
    { label: "First-to-3 Towers", c9Val: (c9m.firstToThreeTowersRate ?? 0) * 100, oppVal: (m.firstToThreeTowersRate ?? 0) * 100, unit: "%" },
    { label: "First Baron", c9Val: (c9m.firstBaronRate ?? 0) * 100, oppVal: (m.firstBaronRate ?? 0) * 100, unit: "%" },
  ];

  return (
    <div className="space-y-6">
      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 uppercase tracking-wider">
            <span>{isSelfScout ? "Cloud9 2026 Record" : `${opponent.name} Win Rate`}</span>
            <Swords className="w-4 h-4 text-[#00AEEF]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">{pct(m.winRate)}</span>
            <span className="text-xs text-slate-400 font-mono">
              {m.wins}W–{m.games - m.wins}L ({m.games}g)
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs font-mono">
            <span className="text-sky-400">Blue: {pct(m.blueWinRate)}</span>
            <span className="text-slate-600">•</span>
            <span className="text-rose-400">Red: {pct(m.redWinRate)}</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 uppercase tracking-wider">
            <span>Early Snowball (GD@15)</span>
            {(m.gd15 ?? 0) >= 0 ? (
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            ) : (
              <TrendingDown className="w-4 h-4 text-rose-400" />
            )}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-extrabold font-mono ${
                (m.gd15 ?? 0) >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {signed(m.gd15)}
            </span>
            <span className="text-xs text-slate-400 font-mono">gold @ 15m</span>
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs font-mono text-slate-400">
            <span>GD@10: {signed(m.gd10)}</span>
            <span className="text-slate-600">•</span>
            <span>Avg Len: {m.avgDurationMin}m</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 uppercase tracking-wider">
            <span>Objective Control</span>
            <Target className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">{m.avgVoidGrubs}</span>
            <span className="text-xs text-slate-400 font-mono">Void Grubs / game</span>
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs font-mono text-slate-400">
            <span>1st Drag: {pct(m.firstDragonRate)}</span>
            <span className="text-slate-600">•</span>
            <span>1st Baron: {pct(m.firstBaronRate)}</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 uppercase tracking-wider">
            <span>Fearless Shift (G1 → G3–5)</span>
            <Flame className="w-4 h-4 text-violet-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-extrabold font-mono ${
                fearlessDelta <= -5 ? "text-rose-400" : fearlessDelta >= 5 ? "text-emerald-400" : "text-sky-300"
              }`}
            >
              {fearlessDelta >= 0 ? "+" : ""}
              {fearlessDelta.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-400 font-mono">WR shift</span>
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs font-mono text-slate-400">
            <span>{m.uniqueChampions} unique champs</span>
            <span className="text-slate-600">•</span>
            <span>G3+: {opponent.fearless.g3plus.games}g</span>
          </div>
        </div>
      </div>

      {/* Data-Backed "How to Win" Tactical Insights */}
      <div className="rounded-xl bg-gradient-to-br from-[#0B1325] to-[#080E1C] border border-[#00AEEF]/30 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#00AEEF]/15 border border-[#00AEEF]/30">
              <Sparkles className="w-4 h-4 text-[#00AEEF]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {isSelfScout
                  ? "Cloud9 Self-Scouting Audit — Predictability & Vulnerabilities"
                  : `Data-Backed "How to Win" vs ${opponent.name}`}
              </h2>
              <p className="text-xs text-slate-400">
                Computed directly from {opponent.macro.games} verified 2026 pro matches ({opponent.leagues.join(", ")})
              </p>
            </div>
          </div>
          <button
            onClick={onJumpToDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#00AEEF] hover:bg-[#0099d4] text-slate-950 font-semibold text-xs transition cursor-pointer"
          >
            Simulate Fearless Draft <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {opponent.insights.map((ins, i) => {
            const champMeta = ins.champion ? bundle.champions[ins.champion] : undefined;
            const accent =
              ins.type === "priority_ban" || ins.type === "ban_respect"
                ? "border-rose-500/35 bg-rose-950/15"
                : ins.type === "fearless_trap"
                ? "border-violet-500/35 bg-violet-950/15"
                : "border-sky-500/30 bg-sky-950/15";
            return (
              <div key={i} className={`rounded-lg border p-3.5 flex flex-col justify-between ${accent}`}>
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {ins.champion ? (
                        <ChampAvatar
                          name={ins.champion}
                          champId={champMeta?.id}
                          ddragonVersion={bundle.meta.ddragonVersion}
                          size="sm"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-md bg-slate-800/90 border border-slate-700 flex items-center justify-center">
                          {ins.type === "fearless_warning" ? (
                            <AlertTriangle className="w-4 h-4 text-amber-400" />
                          ) : (
                            <ShieldAlert className="w-4 h-4 text-[#00AEEF]" />
                          )}
                        </div>
                      )}
                      <div>
                        <h3 className="text-sm font-bold text-white leading-tight">{ins.title}</h3>
                        <span className="text-[11px] font-mono text-[#00AEEF]">{ins.metric}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-slate-200 shrink-0">
                      {ins.delta}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">{ins.evidence}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-sky-200/90 font-medium">
                  <span className="text-[#00AEEF] font-bold">ACTION: </span>
                  {ins.recommendation}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts Row: Macro Radar + Fearless Series Decay */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-white">
              Macro Identity Radar — Cloud9 vs {opponent.name}
            </h3>
            <p className="text-xs text-slate-400">
              Normalized 0–100 pro benchmark across early gold, skirmishing, and neutral objectives
            </p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis dataKey="axis" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#475569", fontSize: 10 }} />
                <Radar name="Cloud9" dataKey="Cloud9" stroke="#00AEEF" fill="#00AEEF" fillOpacity={0.28} strokeWidth={2} />
                {!isSelfScout && (
                  <Radar name={opponent.name} dataKey="Target" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.22} strokeWidth={2} />
                )}
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: 8, fontSize: 12 }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-white">
              Fearless Draft Series Performance (Game 1 → Game 3–5)
            </h3>
            <p className="text-xs text-slate-400">
              Win rate across series depth as champion pools shrink under 2026 Fearless Draft rules
            </p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fearlessBarData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="stage" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: 8, fontSize: 12 }}
                  formatter={(val: number) => `${val}%`}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Cloud9" fill="#00AEEF" radius={[5, 5, 0, 0]} />
                {!isSelfScout && <Bar dataKey={opponent.name} fill="#F43F5E" radius={[5, 5, 0, 0]} />}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Objective Priority Bars + Draft Tendencies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-xl bg-[#0B1222] border border-slate-800/90 p-5">
          <h3 className="text-sm font-bold text-white mb-1">Early & Mid-Game Objective Priorities</h3>
          <p className="text-xs text-slate-400 mb-4">Direct head-to-head rates across all 2026 games</p>
          <div className="space-y-3.5">
            {objectiveRows.map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">{row.label}</span>
                  <span className="font-mono text-slate-400">
                    <span className="text-[#00AEEF] font-semibold">C9 {row.c9Val.toFixed(1)}%</span>
                    {!isSelfScout && (
                      <>
                        {" "}vs <span className="text-rose-400 font-semibold">{row.oppVal.toFixed(1)}%</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden flex gap-0.5">
                  <div
                    className="h-full bg-[#00AEEF] rounded-l-full"
                    style={{ width: `${Math.min(100, row.c9Val)}%` }}
                  />
                </div>
                {!isSelfScout && (
                  <div className="h-1.5 rounded-full bg-slate-800/70 overflow-hidden mt-1">
                    <div
                      className="h-full bg-rose-500/90 rounded-l-full"
                      style={{ width: `${Math.min(100, row.oppVal)}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#0B1222] border border-slate-800/90 p-5">
          <h3 className="text-sm font-bold text-white mb-1">
            {opponent.name} Draft Tendencies — Priority Picks & Target Bans
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Showing Game 1 vs Fearless Game 3–5 pick counts and opponent ban respect
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-400 mb-2">
                Top Picked Champions
              </div>
              <div className="space-y-1.5">
                {opponent.topPicks.slice(0, 7).map((p) => (
                  <div
                    key={p.champion}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-800/80"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ChampAvatar
                        name={p.champion}
                        champId={bundle.champions[p.champion]?.id}
                        ddragonVersion={bundle.meta.ddragonVersion}
                        size="xs"
                      />
                      <span className="text-xs font-semibold text-slate-100 truncate">{p.champion}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono shrink-0">
                      <span className="text-slate-400">{p.games}g</span>
                      <span className={p.winRate >= 0.55 ? "text-emerald-400 font-semibold" : p.winRate < 0.45 ? "text-rose-400" : "text-slate-200"}>
                        {pct(p.winRate)}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                        G1:{p.g1Games} / G3+:{p.g3PlusGames}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-400 mb-2">
                Most Banned Against {opponent.name}
              </div>
              <div className="space-y-1.5">
                {opponent.topBansAgainst.slice(0, 7).map((b) => (
                  <div
                    key={b.champion}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-800/80"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ChampAvatar
                        name={b.champion}
                        champId={bundle.champions[b.champion]?.id}
                        ddragonVersion={bundle.meta.ddragonVersion}
                        size="xs"
                      />
                      <span className="text-xs font-semibold text-slate-100 truncate">{b.champion}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono shrink-0">
                      <span className="text-slate-400">{b.count} bans</span>
                      <span className="text-rose-300 font-semibold">{pct(b.rate)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent 2026 Match Log */}
      <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-5">
        <h3 className="text-sm font-bold text-white mb-1">Recent 2026 Pro Matches — {opponent.name}</h3>
        <p className="text-xs text-slate-400 mb-3">
          Verified match history from ChainCC 2026 dataset with side, Fearless game number, GD@15, and full 5-champ draft
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Event / Patch</th>
                <th className="py-2 pr-3">Vs Opponent</th>
                <th className="py-2 pr-3">Side / G#</th>
                <th className="py-2 pr-3">Result</th>
                <th className="py-2 pr-3">GD@15</th>
                <th className="py-2">Drafted Comp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {opponent.recentGames.slice(0, 8).map((g) => (
                <tr key={g.gameId} className="hover:bg-slate-900/50">
                  <td className="py-2 pr-3 font-mono text-slate-400 whitespace-nowrap">{g.date}</td>
                  <td className="py-2 pr-3 whitespace-nowrap">
                    <span className="font-semibold text-slate-200">{g.league}</span>{" "}
                    <span className="text-slate-500 font-mono">p{g.patch}</span>
                  </td>
                  <td className="py-2 pr-3 font-medium text-slate-200 whitespace-nowrap">{g.opponent}</td>
                  <td className="py-2 pr-3 font-mono whitespace-nowrap">
                    <span className={g.side === "Blue" ? "text-sky-400" : "text-rose-400"}>{g.side}</span>{" "}
                    <span className="text-slate-500">G{g.gameNumber}</span>
                  </td>
                  <td className="py-2 pr-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                        g.win
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {g.win ? "WIN" : "LOSS"} ({g.kills}-{g.deaths})
                    </span>
                  </td>
                  <td className={`py-2 pr-3 font-mono whitespace-nowrap ${g.gd15 >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {signed(g.gd15)}
                  </td>
                  <td className="py-2">
                    <div className="flex items-center gap-1">
                      {g.picks.map((c) => (
                        <ChampAvatar
                          key={c}
                          name={c}
                          champId={bundle.champions[c]?.id}
                          ddragonVersion={bundle.meta.ddragonVersion}
                          size="xs"
                        />
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
