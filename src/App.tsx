import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Cloud,
  Database,
  FileText,
  Layers,
  Shield,
  Users,
} from "lucide-react";
import type { DraftState, ProDataBundle } from "./types";
import { createInitialDraftState } from "./lib/draftEngine";
import { MacroScoutingTab } from "./components/MacroScoutingTab";
import { FearlessDraftTab } from "./components/FearlessDraftTab";
import { RosterProfilerTab } from "./components/RosterProfilerTab";
import { GridAdapterTab } from "./components/GridAdapterTab";
import { CoachBriefTab } from "./components/CoachBriefTab";

type TabId = "macro" | "draft" | "roster" | "grid" | "brief";

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "macro", label: "Macro Scouting", icon: BarChart3 },
  { id: "draft", label: "Fearless Draft Room", icon: Layers },
  { id: "roster", label: "Roster & Pool Depth", icon: Users },
  { id: "grid", label: "GRID Adapter", icon: Database },
  { id: "brief", label: "Coach Brief", icon: FileText },
];

export function App() {
  const [bundle, setBundle] = useState<ProDataBundle | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("macro");
  const [selectedOpponent, setSelectedOpponent] = useState<string>("Team Liquid");
  const [draftState, setDraftState] = useState<DraftState>(() =>
    createInitialDraftState("Cloud9", "Team Liquid", 1, [])
  );

  useEffect(() => {
    fetch("./data/pro-2026.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: ProDataBundle) => setBundle(data))
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to load dataset"));
  }, []);

  const teamsList = useMemo(() => {
    if (!bundle) return [];
    return Object.values(bundle.teams).sort((a, b) => {
      if (a.name === "Cloud9") return -1;
      if (b.name === "Cloud9") return 1;
      if (a.region === "LCS" && b.region !== "LCS") return -1;
      if (b.region === "LCS" && a.region !== "LCS") return 1;
      return b.macro.games - a.macro.games;
    });
  }, [bundle]);

  const handleOpponentChange = (teamName: string) => {
    setSelectedOpponent(teamName);
    const oppForDraft = teamName === "Cloud9" ? "Team Liquid" : teamName;
    setDraftState(createInitialDraftState("Cloud9", oppForDraft, 1, []));
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md rounded-xl bg-rose-950/50 border border-rose-500/40 p-6 text-center">
          <h1 className="text-lg font-bold text-white">Failed to Load 2026 Pro Dataset</h1>
          <p className="mt-2 text-xs text-rose-200">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-mono text-sky-400">
          <Cloud className="w-6 h-6 animate-pulse" />
          Loading 10,002 real 2026 pro League of Legends matches...
        </div>
      </div>
    );
  }

  const c9 = bundle.teams["Cloud9"];
  const opponent = bundle.teams[selectedOpponent] ?? bundle.teams["Team Liquid"];
  const isSelfScout = opponent.name === "Cloud9";

  return (
    <div className="min-h-screen bg-[#060A13] text-slate-100 flex flex-col">
      {/* Top Command Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-800/90 bg-[#060A13]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#00AEEF] to-[#005F99] flex items-center justify-center shadow-lg shadow-[#00AEEF]/20">
              <Cloud className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-white">
                  SkyDraft <span className="text-[#00AEEF]">C9</span>
                </h1>
                <span className="px-1.5 py-0.5 rounded bg-[#00AEEF]/15 border border-[#00AEEF]/35 text-[10px] font-mono font-bold text-[#00AEEF]">
                  2026 FEARLESS
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Cloud9 Macro Scouting &amp; Fearless Draft Command Center
              </p>
            </div>
          </div>

          {/* Opponent Selector */}
          <div className="flex items-center gap-2.5">
            <label htmlFor="opp-select" className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#00AEEF]" />
              Scout Target:
            </label>
            <select
              id="opp-select"
              value={selectedOpponent}
              onChange={(e) => handleOpponentChange(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#0B1222] border border-slate-700 hover:border-[#00AEEF] text-xs font-semibold text-white focus:outline-none focus:border-[#00AEEF] cursor-pointer"
            >
              {teamsList.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name === "Cloud9" ? "Cloud9 (Self-Scouting)" : `${t.name} (${t.region} · ${t.macro.games}g)`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto pb-0">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-[#00AEEF] text-white"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? "text-[#00AEEF]" : "text-slate-500"}`} />
                {t.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "macro" && (
          <MacroScoutingTab
            bundle={bundle}
            c9={c9}
            opponent={opponent}
            isSelfScout={isSelfScout}
            onJumpToDraft={() => setActiveTab("draft")}
          />
        )}
        {activeTab === "draft" && (
          <FearlessDraftTab
            bundle={bundle}
            draftState={draftState}
            setDraftState={setDraftState}
          />
        )}
        {activeTab === "roster" && (
          <RosterProfilerTab
            bundle={bundle}
            c9={c9}
            opponent={opponent}
            isSelfScout={isSelfScout}
          />
        )}
        {activeTab === "grid" && (
          <GridAdapterTab
            bundle={bundle}
            onApplyFearlessLockouts={(champs) => {
              setDraftState((prev) =>
                createInitialDraftState(prev.blueTeam, prev.redTeam, Math.min(5, Math.max(2, prev.gameNumber + 1)), [
                  ...prev.fearlessLocked,
                  ...champs,
                ])
              );
              setActiveTab("draft");
            }}
          />
        )}
        {activeTab === "brief" && <CoachBriefTab c9={c9} opponent={opponent} />}
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-800/80 bg-[#070B14] py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            <strong className="text-slate-300">SkyDraft C9</strong> — Built for Cloud9 × JetBrains: Sky&apos;s The Limit Hackathon 2026 (Category 2: LoL Macro Scouting &amp; Draft Management)
          </span>
          <span className="font-mono">
            {bundle.meta.totalProGamesAnalyzed.toLocaleString()} real 2026 pro games · ChainCC (CC BY 4.0) · Riot Data Dragon {bundle.meta.ddragonVersion}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
