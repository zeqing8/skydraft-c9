#!/usr/bin/env python3
"""Unit tests for SkyDraft Analytics Engine & GRID Series State Adapter."""

import json
import unittest
from pathlib import Path

from grid_adapter import parse_grid_series_state

ROOT = Path("/workspace/bounty-wave5/cloud9-jetbrains")


class TestSkyDraftEngine(unittest.TestCase):
    def test_pro_bundle_integrity(self):
        bundle_path = ROOT / "public" / "data" / "pro-2026.json"
        self.assertTrue(bundle_path.exists(), "pro-2026.json must exist")
        data = json.loads(bundle_path.read_text(encoding="utf-8"))

        self.assertGreaterEqual(data["meta"]["totalProGamesAnalyzed"], 10000)
        self.assertIn("Cloud9", data["teams"])
        self.assertGreaterEqual(len(data["teams"]), 25)
        self.assertGreaterEqual(len(data["champions"]), 165)

        c9 = data["teams"]["Cloud9"]
        self.assertGreaterEqual(c9["macro"]["games"], 100)
        self.assertEqual(len(c9["roster"]), 5)
        self.assertGreaterEqual(len(c9["insights"]), 3)
        self.assertGreaterEqual(len(c9["recentGames"]), 10)

        # Verify leak-free temporal validation metadata
        ev = data["draftModel"]["evaluation"]
        self.assertEqual(ev["splitMethod"], "chronological_80_20_leak_free")
        self.assertGreater(ev["valAccuracy"], 0.5)
        self.assertLess(ev["valLogLoss"], 0.7)

    def test_grid_series_state_adapter(self):
        sample_path = ROOT / "public" / "data" / "sample-grid-series.json"
        self.assertTrue(sample_path.exists())
        raw = json.loads(sample_path.read_text(encoding="utf-8"))
        parsed = parse_grid_series_state(raw)

        self.assertEqual(parsed["seriesId"], "grid-demo-c9-tl-2026-01-24")
        self.assertEqual(len(parsed["games"]), 2)
        self.assertIn("Cloud9", parsed["teams"])
        self.assertIn("Team Liquid", parsed["teams"])
        # 2 games x 10 unique picks => >= 15 Fearless locked champions
        self.assertGreaterEqual(len(parsed["fearlessLockedChampions"]), 15)

    def test_grid_adapter_rejects_invalid_payload(self):
        with self.assertRaises(ValueError):
            parse_grid_series_state({"invalid": True})


if __name__ == "__main__":
    unittest.main()
