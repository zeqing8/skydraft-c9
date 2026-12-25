import { spawn, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = "/workspace/bounty-wave5/cloud9-jetbrains";
const FRAME_DIR = path.join(ROOT, "demo_frames");
fs.mkdirSync(FRAME_DIR, { recursive: true });

const server = spawn("python3", ["-m", "http.server", "4174", "--directory", path.join(ROOT, "dist")], {
  stdio: "ignore",
});

const chrome = spawn("google-chrome", [
  "--headless=new",
  "--no-sandbox",
  "--disable-gpu",
  "--disable-dev-shm-usage",
  "--window-size=1920,1080",
  "--remote-debugging-port=9230",
  "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForCdp() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch("http://127.0.0.1:9230/json");
      const targets = await res.json();
      const page = targets.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("Chrome CDP did not start");
}

let ws;
try {
  const wsUrl = await waitForCdp();
  ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res);
    ws.addEventListener("error", rej);
  });

  let msgId = 0;
  const pending = new Map();
  ws.addEventListener("message", (ev) => {
    const data = JSON.parse(String(ev.data));
    if (data.id && pending.has(data.id)) {
      const { res, rej } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) rej(new Error(JSON.stringify(data.error)));
      else res(data.result);
    }
  });

  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++msgId;
      pending.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1920,
    height: 1080,
    deviceScaleFactor: 1,
    mobile: false,
  });

  const evalJs = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    return r.result?.value;
  };

  const snap = async (name) => {
    await sleep(750);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(FRAME_DIR, name), Buffer.from(data, "base64"));
  };

  await send("Page.navigate", { url: "http://127.0.0.1:4174/" });
  await sleep(2000);

  // Scene 1: Macro Scouting Top (Cloud9 vs Team Liquid)
  await snap("scene01.png");

  // Scene 2: Macro Scouting Scrolled to Radar & Fearless Series Decay
  await evalJs("window.scrollTo(0, 620)");
  await snap("scene02.png");

  // Scene 3: Macro Scouting Scrolled to Objectives & Draft Tendencies
  await evalJs("window.scrollTo(0, 1180)");
  await snap("scene03.png");

  // Scene 4: Self-Scouting Cloud9
  await evalJs("window.scrollTo(0, 0)");
  await evalJs(`(() => {
    const sel = document.getElementById('opp-select');
    sel.value = 'Cloud9';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await snap("scene04.png");

  // Switch opponent to FlyQuest & open Fearless Draft Room
  await evalJs(`(() => {
    const sel = document.getElementById('opp-select');
    sel.value = 'Team Liquid';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(300);
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Fearless Draft Room'))?.click()");
  await sleep(400);

  // Scene 5: Game 1 Ban Phase + AI Ban Recommendations
  for (let i = 0; i < 4; i++) {
    await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Apply Top AI Rec'))?.click()");
    await sleep(60);
  }
  await snap("scene05.png");

  // Scene 6: Game 1 Pick Phase with Live Win Prob updating
  for (let i = 0; i < 10; i++) {
    await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Apply Top AI Rec'))?.click()");
    await sleep(60);
  }
  await snap("scene06.png");

  // Scene 7: Lock & Advance to Fearless Game 2 (showing Lockouts!)
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Lock & Next Game'))?.click()");
  await sleep(300);
  for (let i = 0; i < 8; i++) {
    await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Apply Top AI Rec'))?.click()");
    await sleep(60);
  }
  await snap("scene07.png");

  // Scene 8: Roster & Fearless Pool Depth Profiler
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Roster & Pool Depth'))?.click()");
  await evalJs("window.scrollTo(0, 0)");
  await snap("scene08.png");

  // Scene 9: GRID Series State Adapter with parsed C9 vs TL 2026 series
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('GRID Adapter'))?.click()");
  await sleep(350);
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Load GRID Sample'))?.click()");
  await sleep(700);
  await snap("scene09.png");

  // Scene 10: Pre-Match Coach Brief Export
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Coach Brief'))?.click()");
  await evalJs("window.scrollTo(0, 0)");
  await snap("scene10.png");

  console.log("Captured 10 demo scenes successfully.");
} finally {
  if (ws) ws.close();
  chrome.kill("SIGKILL");
  server.kill("SIGKILL");
}

// Assemble 140-second (2m 20s) 1080p MP4 with crisp lower-third captions & clean ambient audio
const scenes = [
  { file: "scene01.png", dur: 15, title: "01 | SkyDraft C9 — Cloud9 Macro Scouting & Fearless Draft Command Center", sub: "10,002 verified 2026 pro LoL matches · Instant data-backed How-to-Win insights (e.g. TL 91.7% WR on Ornn)" },
  { file: "scene02.png", dur: 14, title: "02 | Macro Identity Radar & Fearless Series Decay", sub: "Compare Cloud9 vs 29 Tier-1 rivals across early gold, objectives, and Game 1 to Game 3-5 Fearless decay" },
  { file: "scene03.png", dur: 13, title: "03 | Objective Priorities & Draft Tendencies", sub: "Track First Blood, First Dragon, Void Grubs, Herald, Baron rates, and Game 1 vs Game 3+ pick shifts" },
  { file: "scene04.png", dur: 13, title: "04 | Cloud9 Self-Scouting Mode", sub: "Audit Cloud9's own 107 matches from 2026 (LCS, Americas Cup, Worlds, EWC) to eliminate predictable habits" },
  { file: "scene05.png", dur: 14, title: "05 | Fearless Draft Room — Phase 1 Ban Strategy", sub: "AI-ranked ban recommendations surface opponent comfort picks & high-respect target bans with win-prob impact" },
  { file: "scene06.png", dur: 15, title: "06 | Real-Time Live Draft Win-Probability Model", sub: "Leak-free logistic model decomposes every pick into Team Macro, Champ Power, Synergy, Counters & Comfort" },
  { file: "scene07.png", dur: 16, title: "07 | Automated Fearless Bo5 Lockouts (Game 1 -> Game 5)", sub: "Played champions lock automatically into Game 2+; recommendations pivot to Fearless Pool Pinch strategies" },
  { file: "scene08.png", dur: 14, title: "08 | Roster & Fearless Pool Depth Profiler", sub: "Score every enemy starter (0-100) to expose narrow pools vulnerable to Game 3-5 lockouts vs C9 counterparts" },
  { file: "scene09.png", dur: 14, title: "09 | Native GRID Series State JSON & GraphQL Adapter", sub: "Drop in official GRID exports to parse drafts & send Fearless lockouts straight into the Draft Room" },
  { file: "scene10.png", dur: 12, title: "10 | One-Click Pre-Match Coach Brief Export", sub: "Export complete Markdown or Print-to-PDF scouting dossiers · Open-source MIT · Live on GitHub Pages" },
];

const font = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf";
const segFiles = [];

for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const segOut = path.join(FRAME_DIR, `seg_${i}.mp4`);
  const esc = (t) => t.replace(/:/g, "\\:").replace(/'/g, "\\'");
  const vf = [
    "scale=1920:1080",
    "drawbox=x=0:y=968:w=1920:h=112:color=0x060A13@0.88:t=fill",
    "drawbox=x=0:y=966:w=1920:h=3:color=0x00AEEF@0.95:t=fill",
    `drawtext=fontfile=${font}:text='${esc(s.title)}':fontcolor=0x00AEEF:fontsize=28:x=48:y=984`,
    `drawtext=fontfile=${font}:text='${esc(s.sub)}':fontcolor=0xE2E8F0:fontsize=21:x=48:y=1024`,
    "fade=t=in:st=0:d=0.4",
    `fade=t=out:st=${s.dur - 0.4}:d=0.4`,
  ].join(",");

  execSync(
    `ffmpeg -y -loop 1 -i "${path.join(FRAME_DIR, s.file)}" -t ${s.dur} -vf "${vf}" -r 30 -c:v libx264 -preset fast -pix_fmt yuv420p "${segOut}"`,
    { stdio: "pipe" }
  );
  segFiles.push(`file '${segOut}'`);
}

const concatList = path.join(FRAME_DIR, "concat.txt");
fs.writeFileSync(concatList, segFiles.join("\n"));

const outMp4 = path.join(ROOT, "demo.mp4");
// Add a gentle, clean low-volume ambient sine chord so YouTube receives a valid stereo AAC audio track
execSync(
  `ffmpeg -y -f concat -safe 0 -i "${concatList}" -f lavfi -i "sine=frequency=220:sample_rate=44100,volume=0.02,afade=t=in:st=0:d=2,afade=t=out:st=137:d=3" -shortest -c:v copy -c:a aac -b:a 128k -movflags +faststart "${outMp4}"`,
  { stdio: "pipe" }
);

const stat = fs.statSync(outMp4);
console.log("Generated demo.mp4:", (stat.size / (1024 * 1024)).toFixed(2), "MB");
