# SkyDraft C9 — Cloud9 Macro Scouting & Fearless Draft Command Center

**Built for Cloud9 × JetBrains: Sky's The Limit Hackathon 2026**  
**Category 2 (LoL):** Macro Scouting & Draft Management System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-00AEEF?style=for-the-badge)](https://zeqing8.github.io/skydraft-c9/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

> **SkyDraft C9** eliminates pre-match spreadsheet chaos for Cloud9's League of Legends coaching staff by combining **10,002 real 2026 professional matches** (100,020 player-game stat lines), an interactive **Fearless Draft Bo5 simulator** with live win-probability modeling, **opponent champion pool pinch detection**, and a native **GRID Series State JSON/GraphQL adapter** — all running instantaneously in the browser with zero paid API keys.

---

## Live Demo

- **Interactive Web App:** [https://zeqing8.github.io/skydraft-c9/](https://zeqing8.github.io/skydraft-c9/)
- Select **Cloud9 (Self-Scouting)** or any of **30 Tier-1 pro opponents** across LCS, LEC, LCK, LPL, Worlds, MSI, Americas Cup, and EWC.

---

## Screenshots

| Macro Scouting Hub & "How to Win" Engine | Fearless Draft Room (Live Win-Prob + AI Recs) |
| --- | --- |
| ![Macro Scouting](screenshots/01-macro-scouting.png) | ![Fearless Draft Room](screenshots/02-fearless-draft-room.png) |

| Roster & Fearless Pool Depth Profiler | GRID Series State JSON Adapter |
| --- | --- |
| ![Roster Profiler](screenshots/03-roster-pool-depth.png) | ![GRID Adapter](screenshots/04-grid-adapter.png) |

---

## Core Capabilities

1. **Automated Macro Scouting & "How to Win" Engine**
   - Compares Cloud9 against 29 Tier-1 rivals (plus **Self-Scouting Mode** for Cloud9) across Win Rate, Blue/Red Side Bias, GD@10, GD@15, First Blood, First Dragon, Void Grubs, Herald, Towers, and Baron control.
   - Surfaces **sample-size-cited tactical cards** (e.g., *"Team Liquid wins 91.7% of games with Ornn (n=12), dropping to 59.4% without it (n=96) — prioritize Phase-1 denial"* and *"Team Liquid drops -14.1% WR from Game 1 (65.9%) to Fearless Games 3–5 (51.7%)"*).
2. **Modular Fearless Draft Organizer (Bo1 / Bo3 / Bo5)**
   - Implements the full 20-step pro tournament ban/pick sequence with automatic **Fearless Draft lockouts** across Games 1 → 5.
   - Real-time **Live Draft Win-Probability Meter** powered by a leak-free, L2-regularized logistic model trained on 2026 pro games, decomposing every pick into Team Macro, Champion Power, Synergy Pair Lift, Head-to-Head Counter Lift, and Player Comfort.
   - One-click **AI-Ranked Ban & Pick Recommendations** tagged by strategic intent (`DENY COMFORT`, `FEARLESS PINCH`, `COUNTER`, `SYNERGY`, `META POWER`).
3. **Roster & Fearless Pool Depth Profiler**
   - Profiles every starting player (`TOP / JNG / MID / BOT / SUP`) with 2026 champion pools, KDA, DPM, DMG%, GD@15, VSPM, and a **Fearless Pool Depth Score (0–100)** to highlight narrow-pool pinch targets in deep series.
4. **GRID Series State JSON & GraphQL Adapter**
   - Native parser (`src/lib/gridAdapter.ts` & `engine/grid_adapter.py`) for official GRID Series State hierarchical JSON (`seriesState -> games -> teams -> draftActions & players`).
   - Includes a verified GRID-schema sample from Cloud9's 2026 LCS Lock-In series vs Team Liquid and one-click transfer of extracted Fearless lockouts directly into the Draft Room.
5. **Exportable Pre-Match Coach Brief**
   - Generates a structured Markdown / print-to-PDF scouting dossier ready for Discord, Notion, or stage prep.

---

## Architecture

```mermaid
flowchart LR
  A[ChainCC 2026 Pro Dataset<br/>10,002 Games · CC BY 4.0] --> B[Python Analytics Engine<br/>engine/build_analytics.py]
  C[Riot Data Dragon 16.24.1<br/>Champion Metadata & Portraits] --> B
  B --> D[Pre-Indexed Bundle<br/>public/data/pro-2026.json]
  E[GRID Series State JSON<br/>Official Schema Import] --> F[GRID Adapter<br/>src/lib/gridAdapter.ts]
  D --> G[SkyDraft React + TS Web App<br/>Macro · Fearless Draft · Roster · Brief]
  F --> G
```

---

## Methodology & Model Validation

- **Zero Synthetic Data:** Every team metric, player pool, and Fearless Game 3–5 win-rate shift is aggregated strictly from real 2026 professional matches.
- **Leak-Free Chronological Validation:** To prevent target leakage when evaluating draft win-probability weights, champion win rates, synergy lifts (2,062 pairs), counter lifts (5,234 pairs), and team strength priors are estimated strictly on the first 80% of chronological 2026 games (8,001 games) and evaluated out-of-sample on the final 20% (2,001 games), before refitting production weights on the full 10,002-game season.

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Run unit tests (TypeScript + Python)
npm test
python3 -m unittest discover -s engine -p "test_*.py" -v

# 3. Start local dev server
npm run dev

# 4. Production build
npm run build
```

*(Optional)* To regenerate `public/data/pro-2026.json` from fresh 2026 ChainCC CSV dumps:
```bash
npm run build:data
```

---

## JetBrains Project Configuration

This repository includes ready-to-open JetBrains IDE workspace & run configurations under `.idea/` (WebStorm / PyCharm / IntelliJ IDEA):
- `SkyDraft Dev Server` (`npm run dev`)
- `SkyDraft Vitest Suite` (`npm test`)
- `Build 2026 Analytics Bundle` (`python3 engine/build_analytics.py`)

---

## Data Attribution & License

- **Match Data:** ChainCC. *League of Legends esports match dataset* (CC BY 4.0, [chaincc.lol/free/data](https://chaincc.lol/free/data), accessed 2026-12-25).
- **Champion Portraits & Metadata:** Riot Games Data Dragon `16.24.1`.
- **GRID Schema Compatibility:** Built against official [GRID Series State API Documentation](https://docs.grid.gg/public/documentation/api-documentation/in-game-data/series-state).
- **Source Code License:** [MIT License](LICENSE).
