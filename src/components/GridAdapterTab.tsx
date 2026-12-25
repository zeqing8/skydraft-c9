import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Code2, Database, FileJson, Lock, Upload } from "lucide-react";
import type { NormalizedGridSeries, ProDataBundle } from "../types";
import {
  GRID_GRAPHQL_ENDPOINT,
  GRID_SERIES_STATE_QUERY,
  parseGridSeriesJson,
} from "../lib/gridAdapter";
import { ChampAvatar } from "./ChampAvatar";

interface GridAdapterTabProps {
  bundle: ProDataBundle;
  onApplyFearlessLockouts: (champions: string[]) => void;
}

export const GridAdapterTab: React.FC<GridAdapterTabProps> = ({
  bundle,
  onApplyFearlessLockouts,
}) => {
  const [series, setSeries] = useState<NormalizedGridSeries | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingSample, setLoadingSample] = useState(false);

  const handleLoadSample = async () => {
    setLoadingSample(true);
    setError(null);
    try {
      const resp = await fetch("./data/sample-grid-series.json");
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      setSeries(parseGridSeriesJson(json));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load GRID sample.");
    } finally {
      setLoadingSample(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        setSeries(parseGridSeriesJson(parsed));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not parse GRID JSON file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#00AEEF]/15 border border-[#00AEEF]/30">
              <Database className="w-5 h-5 text-[#00AEEF]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                GRID Series State Adapter &amp; Data Provenance
              </h2>
              <p className="text-xs text-slate-400">
                Drop in any official GRID Series State JSON export to automatically parse drafts &amp; Fearless lockouts
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleLoadSample}
              disabled={loadingSample}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#00AEEF] hover:bg-[#0099d4] text-slate-950 font-semibold text-xs transition cursor-pointer"
            >
              <FileJson className="w-4 h-4" />
              {loadingSample ? "Loading..." : "Load GRID Sample (C9 vs TL 2026)"}
            </button>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs transition cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload GRID JSON
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
            {error}
          </div>
        )}
      </div>

      {/* Parsed GRID Series Output */}
      {series && (
        <div className="rounded-xl bg-[#0B1222] border border-emerald-500/35 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  Parsed GRID Series: {series.teams.join(" vs ")} ({series.format.toUpperCase()})
                </h3>
                <p className="text-[11px] font-mono text-slate-400">
                  Series ID: {series.seriesId} · {series.games.length} games · {series.fearlessLockedChampions.length} Fearless champions extracted
                </p>
              </div>
            </div>
            <button
              onClick={() => onApplyFearlessLockouts(series.fearlessLockedChampions)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Send {series.fearlessLockedChampions.length} Lockouts to Draft Room
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {series.sourceNote && (
            <div className="text-xs text-sky-200/90 bg-sky-950/30 border border-sky-500/25 rounded-lg px-3 py-2">
              {series.sourceNote}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {series.games.map((g) => (
              <div key={g.gameId} className="rounded-lg bg-slate-900/80 border border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white font-mono">
                    GAME {g.gameNumber} · {g.durationMin}m
                  </span>
                  <span className="text-slate-400 font-mono">Patch {g.patch}</span>
                </div>
                {g.teams.map((t) => (
                  <div
                    key={t.name}
                    className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">
                        <span className={t.side === "Blue" ? "text-sky-400" : "text-rose-400"}>[{t.side}]</span>{" "}
                        {t.name}
                      </span>
                      <span className={`font-mono text-[11px] font-bold ${t.won ? "text-emerald-400" : "text-rose-400"}`}>
                        {t.won ? "WIN" : "LOSS"} · {t.kills}/{t.deaths} · {t.dragons}D / {t.voidGrubs}VG / {t.barons}B
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {t.picks.map((c) => (
                        <div key={c} className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-200">
                          <ChampAvatar
                            name={c}
                            champId={bundle.champions[c]?.id}
                            ddragonVersion={bundle.meta.ddragonVersion}
                            size="xs"
                          />
                          {c}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GRID GraphQL Query Reference + Data Provenance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Code2 className="w-4 h-4 text-[#00AEEF]" />
            <h3 className="text-sm font-bold text-white">GRID Series State GraphQL Query</h3>
          </div>
          <p className="text-xs text-slate-400 mb-3">
            Endpoint: <code className="text-sky-300">{GRID_GRAPHQL_ENDPOINT}</code>
          </p>
          <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-sky-200/90 overflow-x-auto leading-relaxed">
            {GRID_SERIES_STATE_QUERY}
          </pre>
        </div>

        <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">Verified Data Provenance &amp; Model Audit</h3>
          <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
            <p>
              <strong className="text-white">Primary 2026 Pro Dataset:</strong>{" "}
              {bundle.meta.attribution}
            </p>
            <p>
              <strong className="text-white">Coverage:</strong>{" "}
              {bundle.meta.totalProGamesAnalyzed.toLocaleString()} real 2026 professional games (
              {bundle.meta.totalPlayerRowsAnalyzed.toLocaleString()} player-game stat lines) across 23 patches (
              {bundle.meta.patches[0]} – {bundle.meta.patches[bundle.meta.patches.length - 1]}).
            </p>
            <p>
              <strong className="text-white">Draft Win-Probability Model Validation:</strong>{" "}
              Strict leak-free chronological 80/20 split ({bundle.draftModel.evaluation.trainGames.toLocaleString()} train /{" "}
              {bundle.draftModel.evaluation.valGames.toLocaleString()} out-of-sample val games):{" "}
              <code className="text-emerald-400">
                Accuracy {(bundle.draftModel.evaluation.valAccuracy * 100).toFixed(2)}%
              </code>{" "}
              ·{" "}
              <code className="text-sky-400">
                LogLoss {bundle.draftModel.evaluation.valLogLoss.toFixed(4)}
              </code>
              .
            </p>
            <p>
              <strong className="text-white">Zero Synthetic Fabrication:</strong> Every team win rate, GD@15, Void Grub count, player pool, and Fearless Game 3–5 metric is aggregated strictly from real 2026 match records.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
