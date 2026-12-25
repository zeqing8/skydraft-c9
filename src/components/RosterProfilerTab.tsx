import React from "react";
import { AlertCircle, ShieldCheck, Users } from "lucide-react";
import type { ProDataBundle, TeamDossier } from "../types";
import { ChampAvatar } from "./ChampAvatar";

interface RosterProfilerTabProps {
  bundle: ProDataBundle;
  c9: TeamDossier;
  opponent: TeamDossier;
  isSelfScout: boolean;
}

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const signed = (v: number) => (Math.round(v) >= 0 ? `+${Math.round(v)}` : `${Math.round(v)}`);

export const RosterProfilerTab: React.FC<RosterProfilerTabProps> = ({
  bundle,
  c9,
  opponent,
  isSelfScout,
}) => {
  const c9ByRole = new Map(c9.roster.map((p) => [p.role, p]));

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-[#00AEEF]/15 border border-[#00AEEF]/30">
            <Users className="w-5 h-5 text-[#00AEEF]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              {opponent.name} Roster &amp; Fearless Champion Pool Profiler
            </h2>
            <p className="text-xs text-slate-400">
              Pinpoint narrow champion pools vulnerable to Game 3–5 Fearless Draft lockouts (2026 verified pro stats)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="flex items-center gap-1.5 text-rose-400">
            <AlertCircle className="w-3.5 h-3.5" /> Depth &lt; 65 = Pinch Target
          </span>
          <span className="flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" /> Depth ≥ 75 = Fearless Resilient
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {opponent.roster.map((player) => {
          const c9Counterpart = c9ByRole.get(player.role);
          const isPinchTarget = player.fearlessDepthScore < 65;

          return (
            <div
              key={player.name}
              className={`rounded-xl bg-[#0B1222] border p-4 transition ${
                isPinchTarget ? "border-rose-500/40" : "border-slate-800/90"
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                {/* Player Identity & Key Stats */}
                <div className="lg:col-span-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-1 rounded bg-slate-800 border border-slate-700 font-mono text-[11px] font-bold text-[#00AEEF] uppercase">
                        {player.role}
                      </span>
                      <div>
                        <div className="text-base font-extrabold text-white">{player.name}</div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {player.games}g · {pct(player.winRate)} WR · {player.kda} KDA
                        </div>
                      </div>
                    </div>
                    {isPinchTarget && (
                      <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/40 text-rose-300 font-mono text-[10px] font-bold">
                        PINCH TARGET
                      </span>
                    )}
                  </div>

                  {/* Fearless Depth Meter */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1">
                      <span className="text-slate-400">Fearless Pool Depth ({player.uniqueChampions} unique)</span>
                      <span className={isPinchTarget ? "text-rose-400 font-bold" : "text-emerald-400 font-bold"}>
                        {player.fearlessDepthScore}/100
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isPinchTarget ? "bg-rose-500" : player.fearlessDepthScore >= 75 ? "bg-emerald-500" : "bg-amber-400"
                        }`}
                        style={{ width: `${player.fearlessDepthScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center pt-1">
                    <div className="rounded-lg bg-slate-900/80 border border-slate-800 py-1.5 px-1">
                      <div className="text-[9px] font-mono text-slate-500 uppercase">GD@15</div>
                      <div className={`text-xs font-mono font-bold ${player.gd15 >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {signed(player.gd15)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900/80 border border-slate-800 py-1.5 px-1">
                      <div className="text-[9px] font-mono text-slate-500 uppercase">DPM</div>
                      <div className="text-xs font-mono font-bold text-slate-200">{Math.round(player.dpm)}</div>
                    </div>
                    <div className="rounded-lg bg-slate-900/80 border border-slate-800 py-1.5 px-1">
                      <div className="text-[9px] font-mono text-slate-500 uppercase">DMG%</div>
                      <div className="text-xs font-mono font-bold text-slate-200">{(player.damageShare * 100).toFixed(1)}%</div>
                    </div>
                    <div className="rounded-lg bg-slate-900/80 border border-slate-800 py-1.5 px-1">
                      <div className="text-[9px] font-mono text-slate-500 uppercase">VSPM</div>
                      <div className="text-xs font-mono font-bold text-slate-200">{player.vspm.toFixed(2)}</div>
                    </div>
                  </div>

                  {!isSelfScout && c9Counterpart && (
                    <div className="text-[11px] font-mono text-slate-400 bg-sky-950/25 border border-sky-500/25 rounded-lg px-2.5 py-1.5">
                      vs C9 <strong className="text-[#00AEEF]">{c9Counterpart.name}</strong>:{" "}
                      {pct(c9Counterpart.winRate)} WR · {signed(c9Counterpart.gd15)} GD@15 · Depth{" "}
                      {c9Counterpart.fearlessDepthScore}/100
                    </div>
                  )}
                </div>

                {/* Champion Pool Grid */}
                <div className="lg:col-span-8">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                    2026 Pro Champion Pool (Sorted by Priority)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
                    {player.pool.slice(0, 10).map((c) => (
                      <div
                        key={c.champion}
                        className="rounded-lg bg-slate-900/80 border border-slate-800 p-2 flex items-center gap-2"
                      >
                        <ChampAvatar
                          name={c.champion}
                          champId={bundle.champions[c.champion]?.id}
                          ddragonVersion={bundle.meta.ddragonVersion}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{c.champion}</div>
                          <div className="text-[10px] font-mono text-slate-400">
                            {c.games}g ·{" "}
                            <span className={c.winRate >= 0.55 ? "text-emerald-400 font-semibold" : c.winRate < 0.45 ? "text-rose-400" : "text-slate-300"}>
                              {(c.winRate * 100).toFixed(0)}%
                            </span>
                          </div>
                          <div className="text-[9px] font-mono text-slate-500">{c.kda} KDA</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
