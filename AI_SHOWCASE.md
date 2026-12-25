# SkyDraft C9 — Engineering & Tooling Workflow Notes

## Architecture & Iteration Highlights

1. **Data Pipeline First (`engine/build_analytics.py`)**:
   - Ingested 10,002 real 2026 pro League of Legends matches and 100,020 player rows into a compact 701 KB browser-ready JSON bundle.
   - Caught and eliminated subtle target leakage in early draft win-probability validation by enforcing a strict chronological 80/20 split where all champion, synergy, counter, and team priors are computed exclusively on training games.
2. **Type-Safe Fearless Draft State Machine (`src/lib/draftEngine.ts`)**:
   - Modeled Riot's 20-step pro tournament ban/pick sequence with immutable state transitions, undo history, side swaps, and automatic cross-game Fearless champion lockouts.
3. **GRID Series State Interoperability (`src/lib/gridAdapter.ts` & `engine/grid_adapter.py`)**:
   - Built matching Python and TypeScript parsers for GRID's hierarchical `seriesState -> games -> teams -> players` schema so coaches can import real GRID JSON exports directly in the browser.
4. **Automated Verification**:
   - Full unit test coverage across Python (`unittest`) and TypeScript (`vitest`) plus headless Chrome DOM & console-error verification.
