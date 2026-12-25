import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = "/workspace/bounty-wave5/cloud9-jetbrains";
const SHOT_DIR = path.join(ROOT, "screenshots");
fs.mkdirSync(SHOT_DIR, { recursive: true });

// 1. Start static server for dist/
const server = spawn("python3", ["-m", "http.server", "4173", "--directory", path.join(ROOT, "dist")], {
  stdio: "ignore",
});

// 2. Start headless Chrome with CDP
const chrome = spawn("google-chrome", [
  "--headless=new",
  "--no-sandbox",
  "--disable-gpu",
  "--disable-dev-shm-usage",
  "--window-size=1920,1080",
  "--remote-debugging-port=9229",
  "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForCdp() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch("http://127.0.0.1:9229/json");
      const targets = await res.json();
      const page = targets.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("Chrome CDP did not start in time");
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
  const consoleErrors = [];
  const pageErrors = [];

  ws.addEventListener("message", (ev) => {
    const data = JSON.parse(String(ev.data));
    if (data.id && pending.has(data.id)) {
      const { res, rej } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) rej(new Error(JSON.stringify(data.error)));
      else res(data.result);
    } else if (data.method === "Runtime.consoleAPICalled" && data.params.type === "error") {
      consoleErrors.push(data.params.args.map((a) => a.value || a.description).join(" "));
    } else if (data.method === "Runtime.exceptionThrown") {
      pageErrors.push(data.params.exceptionDetails?.text || "Unknown exception");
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

  const snap = async (filename) => {
    await sleep(900);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOT_DIR, filename), Buffer.from(data, "base64"));
    console.log("Captured:", filename);
  };

  await send("Page.navigate", { url: "http://127.0.0.1:4173/" });
  await sleep(2200);

  // Verify loaded
  const h1 = await evalJs("document.querySelector('h1')?.textContent");
  console.log("Loaded title:", h1);

  // 1. Screenshot Macro Scouting
  await snap("01-macro-scouting.png");

  // 2. Click Fearless Draft Room, apply 10 AI recommendations, then Lock & Next Game, then apply 8 more!
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Fearless Draft Room'))?.click()");
  await sleep(500);
  for (let i = 0; i < 12; i++) {
    await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Apply Top AI Rec'))?.click()");
    await sleep(80);
  }
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Lock & Next Game'))?.click()");
  await sleep(300);
  for (let i = 0; i < 9; i++) {
    await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Apply Top AI Rec'))?.click()");
    await sleep(80);
  }
  await snap("02-fearless-draft-room.png");

  // 3. Click Roster & Pool Depth
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Roster & Pool Depth'))?.click()");
  await snap("03-roster-pool-depth.png");

  // 4. Click GRID Adapter and load sample
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('GRID Adapter'))?.click()");
  await sleep(400);
  await evalJs("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Load GRID Sample'))?.click()");
  await sleep(800);
  await snap("04-grid-adapter.png");

  console.log("Console errors:", consoleErrors.length, consoleErrors);
  console.log("Page errors:", pageErrors.length, pageErrors);
  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    process.exitCode = 1;
  }
} finally {
  if (ws) ws.close();
  chrome.kill("SIGKILL");
  server.kill("SIGKILL");
}
