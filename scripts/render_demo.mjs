import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = "/workspace/bounty-wave5/cloud9-jetbrains";
const FRAME_DIR = path.join(ROOT, "demo_frames");
const font = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf";

const scenes = [
  { file: "scene01.png", dur: 15, title: "01 | SkyDraft C9 - Cloud9 Macro Scouting & Fearless Draft Command Center", sub: "10,002 verified 2026 pro LoL matches | Data-backed How-to-Win insights (TL 91.7% WR on Ornn)" },
  { file: "scene02.png", dur: 14, title: "02 | Macro Identity Radar & Fearless Series Decay", sub: "Compare Cloud9 vs 29 Tier-1 rivals across early gold, objectives, and Game 1 to Game 3-5 decay" },
  { file: "scene03.png", dur: 13, title: "03 | Objective Priorities & Draft Tendencies", sub: "Track First Blood, First Dragon, Void Grubs, Herald, Baron rates, and Game 1 vs Game 3+ shifts" },
  { file: "scene04.png", dur: 13, title: "04 | Cloud9 Self-Scouting Mode", sub: "Audit Cloud9's 107 verified 2026 matches (LCS, Americas Cup, Worlds, EWC) to spot own habits" },
  { file: "scene05.png", dur: 14, title: "05 | Fearless Draft Room - Phase 1 Ban Strategy", sub: "AI-ranked ban recommendations surface opponent comfort picks & high-respect target bans" },
  { file: "scene06.png", dur: 15, title: "06 | Real-Time Live Draft Win-Probability Model", sub: "Leak-free logistic model decomposes every pick into Team Macro, Champ Power, Synergy & Counters" },
  { file: "scene07.png", dur: 16, title: "07 | Automated Fearless Bo5 Lockouts (Game 1 -> Game 5)", sub: "Played champions lock automatically into Game 2+; recommendations pivot to Fearless Pool Pinch" },
  { file: "scene08.png", dur: 14, title: "08 | Roster & Fearless Pool Depth Profiler", sub: "Score every starter (0-100) to expose narrow pools vulnerable to Game 3-5 lockouts vs Cloud9" },
  { file: "scene09.png", dur: 14, title: "09 | Native GRID Series State JSON & GraphQL Adapter", sub: "Import official GRID exports to parse drafts & send Fearless lockouts straight to Draft Room" },
  { file: "scene10.png", dur: 12, title: "10 | One-Click Pre-Match Coach Brief Export", sub: "Export Markdown or Print-to-PDF scouting dossiers | Open-source MIT | Live on GitHub Pages" },
];

const segFiles = [];
for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const titleTxt = path.join(FRAME_DIR, `title_${i}.txt`);
  const subTxt = path.join(FRAME_DIR, `sub_${i}.txt`);
  fs.writeFileSync(titleTxt, s.title);
  fs.writeFileSync(subTxt, s.sub);

  const segOut = path.join(FRAME_DIR, `seg_${i}.mp4`);
  const vf = [
    "scale=1920:1080",
    "drawbox=x=0:y=968:w=1920:h=112:color=0x060A13@0.88:t=fill",
    "drawbox=x=0:y=966:w=1920:h=3:color=0x00AEEF@0.95:t=fill",
    `drawtext=fontfile=${font}:textfile=${titleTxt}:expansion=none:fontcolor=0x00AEEF:fontsize=28:x=48:y=984`,
    `drawtext=fontfile=${font}:textfile=${subTxt}:expansion=none:fontcolor=0xE2E8F0:fontsize=21:x=48:y=1024`,
    "fade=t=in:st=0:d=0.4",
    `fade=t=out:st=${s.dur - 0.4}:d=0.4`,
  ].join(",");

  execFileSync("ffmpeg", [
    "-y", "-loop", "1", "-i", path.join(FRAME_DIR, s.file),
    "-t", String(s.dur), "-vf", vf, "-r", "30",
    "-c:v", "libx264", "-preset", "fast", "-pix_fmt", "yuv420p",
    segOut,
  ], { stdio: "pipe" });
  segFiles.push(`file '${segOut}'`);
}

const concatList = path.join(FRAME_DIR, "concat.txt");
fs.writeFileSync(concatList, segFiles.join("\n"));

const outMp4 = path.join(ROOT, "demo.mp4");
execFileSync("ffmpeg", [
  "-y", "-f", "concat", "-safe", "0", "-i", concatList,
  "-f", "lavfi", "-i", "sine=frequency=220:sample_rate=44100,volume=0.015,afade=t=in:st=0:d=2,afade=t=out:st=137:d=3",
  "-shortest", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
  outMp4,
], { stdio: "pipe" });

const stat = fs.statSync(outMp4);
console.log("Generated demo.mp4:", (stat.size / (1024 * 1024)).toFixed(2), "MB");
