#!/usr/bin/env node
// Headless Chromium + CDP screencast login UI.
// Serves a small phone-friendly page that streams the Chromium viewport and
// forwards taps/typing to CDP. Session capture stays in capture.mjs.
import http from "node:http";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const HOME_DIR = process.env.SHEN_DEEPSEEK_HOME || path.join(os.homedir(), ".config/shen-deepseek");
const PROFILE = process.env.SHEN_CHROME_PROFILE || path.join(os.homedir(), ".local/share/shen-deepseek/chrome-profile");
const LOG_FILE = process.env.SHEN_HEADLESS_LOG || path.join(os.homedir(), ".cache/shen-deepseek/log/headless-chromium.log");
const CDP_PORT = Number(process.env.SHEN_DEEPSEEK_CDP_PORT || 9222);
const UI_PORT = Number(process.env.SHEN_LOGIN_UI_PORT || 6080);
const BRIDGE_PORT = Number(process.env.SHEN_DEEPSEEK_PORT || 8202);
const WIDTH = Number(process.env.SHEN_SCREEN_WIDTH || 520);
const HEIGHT = Number(process.env.SHEN_SCREEN_HEIGHT || 1140);
function resolveChromium() {
  if (process.env.SHEN_CHROMIUM_BIN) return process.env.SHEN_CHROMIUM_BIN;
  const names = ["chromium-browser", "chromium", "google-chrome", "google-chrome-stable"];
  const dirs = (process.env.PATH || "").split(":").filter(Boolean);
  for (const name of names) {
    for (const dir of dirs) {
      const p = path.join(dir, name);
      try {
        if (fs.existsSync(p)) {
          fs.accessSync(p, fs.constants.X_OK);
          return p;
        }
      } catch {}
    }
  }
  return "chromium-browser";
}
const CHROMIUM_BIN = resolveChromium();
const PID_FILE = path.join(HOME_DIR, "headless-login.pid");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log("[headless-login]", ...a);

function savedUserAgent() {
  try {
    const s = JSON.parse(fs.readFileSync(path.join(HOME_DIR, "session.json"), "utf8"));
    const ua = s?.headers?.["user-agent"] || "";
    return /Chrome\//.test(ua) ? ua : "";
  } catch { return ""; }
}

class CDP {
  constructor(url) {
    this.url = url;
    this.ws = null;
    this.seq = 0;
    this.pending = new Map();
    this.handlers = new Map();
    this.connected = false;
  }
  connect() {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.url);
      this.ws = ws;
      ws.onopen = () => { this.connected = true; resolve(); };
      ws.onerror = () => { if (!this.connected) reject(new Error("CDP websocket error")); };
      ws.onclose = () => {
        this.connected = false;
        for (const { reject: rej } of this.pending.values()) rej(new Error("CDP closed"));
        this.pending.clear();
      };
      ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }
        if (msg.id && this.pending.has(msg.id)) {
          const p = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          msg.error ? p.reject(new Error(msg.error.message || JSON.stringify(msg.error))) : p.resolve(msg.result);
          return;
        }
        if (msg.method) {
          const arr = this.handlers.get(msg.method);
          if (arr) for (const fn of arr) {
            try { fn(msg.params || {}); } catch (e) { log("handler error", e.message); }
          }
        }
      };
    });
  }
  send(method, params = {}) {
    if (!this.connected) return Promise.reject(new Error("CDP not connected"));
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    const arr = this.handlers.get(method) || [];
    arr.push(fn);
    this.handlers.set(method, arr);
  }
}

async function cdpHttp(pathname, timeoutMs = 1500) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(`http://127.0.0.1:${CDP_PORT}${pathname}`, { signal: ctrl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}

async function cdpAvailable() {
  try { await cdpHttp("/json/version"); return true; } catch { return false; }
}

let chromiumProc = null;
async function ensureChromium() {
  if (await cdpAvailable()) {
    log("using existing Chromium on CDP", CDP_PORT);
    return;
  }
  fs.mkdirSync(PROFILE, { recursive: true });
  fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
  for (const f of ["SingletonLock", "SingletonSocket", "SingletonCookie"]) {
    try { fs.rmSync(path.join(PROFILE, f), { force: true }); } catch {}
  }
  const ua = savedUserAgent();
  const args = [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--disable-software-rasterizer",
    `--remote-debugging-port=${CDP_PORT}`,
    "--remote-allow-origins=*",
    `--user-data-dir=${PROFILE}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-features=Translate",
    `--window-size=${WIDTH},${HEIGHT}`,
    "--hide-scrollbars",
  ];
  if (ua) args.push(`--user-agent=${ua}`);
  args.push("https://chat.deepseek.com/");
  const logFd = fs.openSync(LOG_FILE, "a");
  chromiumProc = spawn(CHROMIUM_BIN, args, {
    stdio: ["ignore", logFd, logFd],
    env: { ...process.env },
  });
  chromiumProc.on("exit", (code, signal) => log(`chromium exited code=${code} signal=${signal}`));
  chromiumProc.on("error", (e) => log("chromium spawn error", e.message));
  log("chromium pid", chromiumProc.pid);
}

async function waitForPage(timeoutMs = 25000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const list = await cdpHttp("/json/list");
      const page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl)
        || list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page;
    } catch {}
    await sleep(300);
  }
  throw new Error("Chromium CDP did not come up");
}

const sseClients = new Set();
let lastFrame = "";
let lastState = { url: "", title: "", loggedIn: false, capturing: false, captured: false, editable: false };
let lastStateKey = "";
let capturing = false;
let capturedToken = "";
let viewW = WIDTH;
let viewH = HEIGHT;

function broadcast(event, data) {
  const payload = typeof data === "string" ? data : JSON.stringify(data);
  const chunk = `event: ${event}\ndata: ${payload.replace(/\n/g, "")}\n\n`;
  for (const res of sseClients) {
    try {
      // Do not let a slow phone connection accumulate a huge frame backlog.
      if (event === "frame" && res.writableLength > 1_000_000) continue;
      res.write(chunk);
    } catch { sseClients.delete(res); }
  }
}
function publishState(info = {}) {
  const state = {
    url: info.url || lastState.url || "",
    title: info.title || lastState.title || "",
    loggedIn: !!info.loggedIn,
    capturing: !!capturing,
    captured: !!capturedToken,
    editable: !!info.editable,
  };
  lastState = state;
  const key = JSON.stringify(state);
  if (key === lastStateKey) return;
  lastStateKey = key;
  broadcast("state", state);
}

const HTML = `<!doctype html>
<html lang="fa" dir="ltr"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover,interactive-widget=resizes-content">
<title>SHΞN™ DeepSeek Login</title>
<style>
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;background:#000;color:#e5e7eb;font-family:system-ui,-apple-system,sans-serif;overflow:hidden}
#stage{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#000;overflow:hidden;touch-action:none}
#screen{max-width:100vw;max-height:100dvh;width:auto;height:auto;display:block;user-select:none;-webkit-user-drag:none;touch-action:none;background:#000}
#top{position:fixed;top:0;left:0;right:0;z-index:5;display:flex;align-items:center;gap:8px;padding:4px 8px;min-height:26px;background:rgba(17,24,39,.62);backdrop-filter:blur(4px);font-size:10px;border-bottom:1px solid rgba(55,65,81,.45)}
#dot{color:#f59e0b;font-size:11px;line-height:1}
#url{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#9ca3af;direction:ltr}
button{font-family:inherit;color:#e5e7eb}
#reload{padding:3px 7px;font-size:11px;border-radius:6px;border:1px solid rgba(55,65,81,.8);background:rgba(31,41,55,.85)}
#hud{position:fixed;top:34px;left:50%;transform:translateX(-50%);z-index:7;max-width:92vw;padding:7px 12px;border-radius:999px;background:rgba(17,24,39,.92);color:#bfdbfe;font-size:12px;text-align:center;direction:rtl;box-shadow:0 4px 16px rgba(0,0,0,.35);pointer-events:none}
#hud[hidden]{display:none}
#kbBtn{position:fixed;right:12px;bottom:max(14px,env(safe-area-inset-bottom));z-index:8;display:none;width:46px;height:46px;border-radius:50%;border:1px solid #3b82f6;background:rgba(37,99,235,.9);font-size:20px;padding:0;box-shadow:0 3px 12px rgba(0,0,0,.45)}
#kbBtn.show{display:flex;align-items:center;justify-content:center}
#kbd{position:fixed;left:1px;bottom:1px;width:1px;height:1px;padding:0;margin:0;border:0;outline:none;opacity:0.01;background:transparent;color:transparent;caret-color:transparent;font-size:16px;line-height:1;z-index:-1;pointer-events:none}
</style></head><body>
<div id="stage"><img id="screen" alt="DeepSeek login screen"></div>
<div id="top"><span id="dot">●</span><span id="url">connecting…</span><button id="reload">↻</button></div>
<div id="hud" hidden></div>
<button id="kbBtn" aria-label="باز کردن کیبورد">⌨</button>
<input id="kbd" aria-hidden="true" tabindex="-1" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go">
<script>
const img=document.getElementById('screen');
const urlEl=document.getElementById('url'), dot=document.getElementById('dot'), hud=document.getElementById('hud');
const kbBtn=document.getElementById('kbBtn'), kbd=document.getElementById('kbd');
let lastVal='';
let drag=null;
let pendingBlur=false;
let queue=Promise.resolve();
function sendInput(type, extra={}) {
  const run=()=>fetch('/input',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,...extra})}).then(r=>r.json()).catch(()=>null);
  const p=queue.then(run,run);
  queue=p.then(()=>{},()=>{});
  return p;
}
function focusKbd() {
  try { kbd.focus({preventScroll:true}); } catch { kbd.focus(); }
}
function blurKbd() {
  if (document.activeElement===kbd) kbd.blur();
}
function resetKbd() {
  kbd.value='';
  lastVal='';
}
function setHud(text) {
  if (!text) { hud.hidden=true; return; }
  hud.textContent=text;
  hud.hidden=false;
}
const es=new EventSource('/stream');
es.addEventListener('frame', e => {
  img.src='data:image/jpeg;base64,'+e.data;
  dot.style.color='#22c55e';
});
es.addEventListener('state', e => {
  let s; try { s=JSON.parse(e.data); } catch { return; }
  urlEl.textContent=s.url||'';
  const editable=!!s.editable;
  kbBtn.classList.toggle('show', editable);
  if (!editable) {
    if (drag) pendingBlur=true;
    else { blurKbd(); resetKbd(); }
  } else pendingBlur=false;
  if (s.captured) setHud('✅ سشن ذخیره شد — می‌توانی برگردی');
  else if (s.capturing) setHud('لاگین تشخیص داده شد؛ در حال ذخیرهٔ سشن…');
  else if (s.loggedIn) setHud('لاگین تشخیص داده شد؛ چند لحظه صبر کن…');
  else setHud('');
});
es.onopen=()=>{ dot.style.color='#22c55e'; };
es.onerror=()=>{ dot.style.color='#ef4444'; };

function frac(e) {
  const r=img.getBoundingClientRect();
  return {
    x: Math.max(0,Math.min(1,(e.clientX-r.left)/Math.max(1,r.width))),
    y: Math.max(0,Math.min(1,(e.clientY-r.top)/Math.max(1,r.height))),
  };
}
img.addEventListener('pointerdown', e => {
  e.preventDefault();
  try { img.setPointerCapture(e.pointerId); } catch {}
  const p=frac(e);
  const state={id:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false,hitEditable:false};
  drag=state;
  sendInput('touch',{action:'start',x:p.x,y:p.y}).then(r=>{ if (r && r.hitEditable) state.hitEditable=true; });
});
img.addEventListener('pointermove', e => {
  if (!drag || drag.id!==e.pointerId) return;
  e.preventDefault();
  if (Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>6) drag.moved=true;
  const p=frac(e);
  sendInput('touch',{action:'move',x:p.x,y:p.y});
});
function endDrag(e) {
  if (!drag || drag.id!==e.pointerId) return;
  e.preventDefault();
  const state=drag;
  const p=frac(e);
  drag=null;
  sendInput('touch',{action:'end',x:p.x,y:p.y});
  if (!state.moved && state.hitEditable) focusKbd();
  if (pendingBlur) { pendingBlur=false; blurKbd(); resetKbd(); }
}
img.addEventListener('pointerup', endDrag);
img.addEventListener('pointercancel', endDrag);
img.addEventListener('contextmenu', e=>e.preventDefault());

function sendDelta(newVal) {
  const oldVal=lastVal;
  lastVal=newVal;
  if (newVal.length > oldVal.length) {
    const added=newVal.slice(oldVal.length);
    if (added) sendInput('text',{text:added});
  } else if (newVal.length < oldVal.length) {
    sendInput('key',{key:'Backspace',count:oldVal.length-newVal.length});
  }
}
kbd.addEventListener('input', e => {
  if (e.isComposing) return;
  sendDelta(kbd.value);
});
kbd.addEventListener('compositionend', () => { sendDelta(kbd.value); });
kbd.addEventListener('keydown', e => {
  if (e.key==='Enter') {
    e.preventDefault();
    sendInput('key',{key:'Enter'});
    lastVal=kbd.value;
  }
});
kbBtn.addEventListener('click', e => {
  e.preventDefault();
  focusKbd();
});
document.getElementById('reload').addEventListener('click', ()=>sendInput('reload'));
</script></body></html>`;

async function main() {
  fs.mkdirSync(HOME_DIR, { recursive: true });
  await ensureChromium();
  const page = await waitForPage();
  log("page:", page.url);
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false,
  });
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  if (!String(page.url || "").includes("chat.deepseek.com")) {
    await cdp.send("Page.navigate", { url: "https://chat.deepseek.com/" });
    await sleep(1500);
  }
  try {
    const vp = await cdp.send("Runtime.evaluate", {
      expression: "({ w: window.innerWidth, h: window.innerHeight })", returnByValue: true,
    });
    const v = vp?.result?.value;
    if (v?.w > 0 && v?.h > 0) { viewW = v.w; viewH = v.h; log(`viewport CSS ${viewW}x${viewH}`); }
  } catch {}

  cdp.on("Page.screencastFrame", (ev) => {
    if (ev.data) {
      lastFrame = ev.data;
      broadcast("frame", ev.data);
    }
    cdp.send("Page.screencastFrameAck", { sessionId: ev.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", {
    format: "jpeg", quality: 72, maxWidth: WIDTH, maxHeight: HEIGHT, everyNthFrame: 1,
  });

  let pendingToken = "";
  let pendingSince = 0;
  let lastInfo = {};

  const PROBE = `(() => {
    const keys = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /token|auth|session|user/i.test(k)) keys[k] = localStorage.getItem(k);
    }
    let t = "";
    try { t = JSON.parse(localStorage.getItem("userToken") || "{}").value || ""; } catch (e) {}
    let uid = null;
    const rawUserInfo = localStorage.getItem("__appKit_userInfo");
    try { uid = JSON.parse(rawUserInfo || "{}").value?.id ?? null; } catch (e) {}
    const url = location.href;
    let editable = false;
    const ae = document.activeElement;
    if (ae) {
      const tag = ae.tagName;
      if (tag === "TEXTAREA") editable = true;
      else if (tag === "INPUT") {
        const ty = (ae.getAttribute("type") || "text").toLowerCase();
        editable = !["hidden","checkbox","radio","button","submit","reset","file","range","color"].includes(ty);
      } else if (ae.isContentEditable) editable = true;
      else if (tag === "IFRAME") editable = true;
    }
    return {
      url, title: document.title, token: t, uid,
      vw: window.innerWidth, vh: window.innerHeight,
      editable,
      loggedIn: !!t && !/sign_in|login/i.test(url) && (rawUserInfo === null || !!uid),
    };
  })()`;

  function runCapture(token) {
    capturing = true;
    pendingToken = "";
    log("login detected — running one-shot capture");
    publishState(lastInfo);
    const cp = spawn(process.execPath, [path.join(HOME_DIR, "capture.mjs")], {
      cwd: HOME_DIR,
      env: {
        ...process.env,
        SHEN_DEEPSEEK_HOME: HOME_DIR,
        SHEN_DEEPSEEK_PORT: String(BRIDGE_PORT),
        SHEN_DEEPSEEK_CDP_PORT: String(CDP_PORT),
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    cp.stdout.on("data", (d) => process.stdout.write(d));
    cp.stderr.on("data", (d) => process.stderr.write(d));
    cp.on("exit", (code) => {
      capturing = false;
      if (code === 0) {
        capturedToken = token;
        log("session captured and bridge reloaded");
      } else {
        log("capture exited with code", code);
      }
      publishState(lastInfo);
    });
  }

  let pollOk = false;
  let pollBusy = false;
  async function pollState() {
    if (pollBusy || !cdp.connected || capturing) return;
    pollBusy = true;
    try {
      const r = await cdp.send("Runtime.evaluate", { expression: PROBE, returnByValue: true });
      const info = r?.result?.value;
      if (!info) {
        if (!pollOk) log("poll empty result", JSON.stringify(r).slice(0, 300));
        return;
      }
      if (!pollOk) { pollOk = true; log("poll ok:", info.url, `viewport=${info.vw}x${info.vh}`); }
      lastInfo = info;
      if (info.vw > 0 && info.vh > 0) { viewW = info.vw; viewH = info.vh; }
      publishState(info);
      if (info.loggedIn && info.token && info.token !== capturedToken) {
        if (pendingToken !== info.token) { pendingToken = info.token; pendingSince = Date.now(); }
        else if (Date.now() - pendingSince >= 4000) runCapture(info.token);
      } else {
        pendingToken = "";
      }
    } catch (e) { log("poll error", e.message); }
    finally { pollBusy = false; }
  }
  const pollTimer = setInterval(pollState, 700);

  async function isEditableAt(x, y) {
    try {
      const expr = `(() => {
        const el = document.elementFromPoint(${Number(x)}, ${Number(y)});
        if (!el) return false;
        const target = el.closest ? el.closest('input,textarea,[contenteditable=""],[contenteditable="true"]') : null;
        if (!target) return false;
        if (target.tagName === 'TEXTAREA') return true;
        if (target.tagName === 'INPUT') {
          const ty = (target.getAttribute('type') || 'text').toLowerCase();
          return !['hidden','checkbox','radio','button','submit','reset','file','range','color'].includes(ty);
        }
        return !!target.isContentEditable;
      })()`;
      const r = await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true });
      return !!r?.result?.value;
    } catch { return false; }
  }

  async function handleInput(body) {
    if (!body || !cdp.connected) return;
    const clamp = (v) => Math.max(0, Math.min(1, Number(v) || 0));
    if (body.type === "touch") {
      const action = body.action;
      if (action === "end") {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        setTimeout(() => { pollState().catch(() => {}); }, 90);
        setTimeout(() => { pollState().catch(() => {}); }, 280);
        return;
      }
      const x = clamp(body.x) * (viewW - 1);
      const y = clamp(body.y) * (viewH - 1);
      const type = action === "start" ? "touchStart" : "touchMove";
      await cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: [{ x, y, id: 1, radiusX: 1, radiusY: 1, force: 1 }],
      });
      if (action === "start") {
        return { hitEditable: await isEditableAt(x, y) };
      }
      return;
    }
    if (body.type === "text") {
      const text = String(body.text || "").slice(0, 4000);
      if (text) await cdp.send("Input.insertText", { text });
      return;
    }
    if (body.type === "key") {
      const map = {
        Enter: { key: "Enter", code: "Enter", vk: 13, text: "\r" },
        Backspace: { key: "Backspace", code: "Backspace", vk: 8 },
        Tab: { key: "Tab", code: "Tab", vk: 9 },
        Escape: { key: "Escape", code: "Escape", vk: 27 },
      };
      const k = map[String(body.key || "")];
      if (!k) return;
      const count = Math.max(1, Math.min(50, Number(body.count) || 1));
      for (let i = 0; i < count; i++) {
        if (k.text) {
          await cdp.send("Input.dispatchKeyEvent", {
            type: "keyDown", key: k.key, code: k.code,
            windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk,
            text: k.text, unmodifiedText: k.text,
          });
        } else {
          await cdp.send("Input.dispatchKeyEvent", {
            type: "rawKeyDown", key: k.key, code: k.code,
            windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk,
          });
        }
        await cdp.send("Input.dispatchKeyEvent", {
          type: "keyUp", key: k.key, code: k.code,
          windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk,
        });
      }
      return;
    }
    if (body.type === "wheel") {
      const deltaY = Math.max(-2000, Math.min(2000, Number(body.deltaY) || 600));
      await cdp.send("Input.dispatchMouseEvent", {
        type: "mouseWheel", x: viewW / 2, y: viewH / 2, deltaX: 0, deltaY,
      });
      return;
    }
    if (body.type === "reload") {
      await cdp.send("Page.reload", { ignoreCache: false });
    }
  }

  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url || "/", "http://127.0.0.1");
    if (req.method === "GET" && u.pathname === "/") {
      const body = Buffer.from(HTML);
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
      res.end(body);
      return;
    }
    if (req.method === "GET" && u.pathname === "/stream") {
      res.writeHead(200, {
        "content-type": "text/event-stream; charset=utf-8",
        "cache-control": "no-cache, no-transform",
        "connection": "keep-alive",
        "x-accel-buffering": "no",
      });
      sseClients.add(res);
      if (lastFrame) res.write(`event: frame\ndata: ${lastFrame}\n\n`);
      if (lastStateKey) res.write(`event: state\ndata: ${lastStateKey}\n\n`);
      const keepAlive = setInterval(() => {
        try { res.write(": ping\n\n"); } catch { clearInterval(keepAlive); }
      }, 15000);
      req.on("close", () => { clearInterval(keepAlive); sseClients.delete(res); });
      return;
    }
    if (req.method === "GET" && u.pathname === "/status") {
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ...lastState, cdp: cdp.connected, chromium: chromiumProc ? chromiumProc.pid : null }));
      return;
    }
    if (req.method === "POST" && u.pathname === "/relogin") {
      try {
        const expr = `(() => {
          try {
            const keys = [];
            for (let i = 0; i < localStorage.length; i++) {
              const k = localStorage.key(i);
              if (k && /token|auth|session|user/i.test(k)) keys.push(k);
            }
            for (const k of keys) localStorage.removeItem(k);
          } catch (e) {}
          return true;
        })()`;
        await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true });
        await cdp.send("Page.navigate", { url: "https://chat.deepseek.com/sign_in" });
        capturedToken = "";
        pendingToken = "";
        lastInfo = { ...lastInfo, loggedIn: false, editable: false, token: "", url: "https://chat.deepseek.com/sign_in" };
        publishState(lastInfo);
        setTimeout(() => { pollState().catch(() => {}); }, 300);
        res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        res.end('{"ok":true}');
      } catch (e) {
        res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
      return;
    }
    if (req.method === "POST" && u.pathname === "/input") {
      let raw = "";
      req.on("data", (d) => {
        raw += d;
        if (raw.length > 65536) req.destroy();
      });
      req.on("end", async () => {
        try {
          const result = await handleInput(JSON.parse(raw || "{}"));
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ ok: true, ...(result || {}) }));
        } catch (e) {
          res.writeHead(400, { "content-type": "application/json" });
          res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      });
      return;
    }
    if (u.pathname === "/favicon.ico") {
      res.writeHead(204);
      res.end();
      return;
    }
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  });

  server.listen(UI_PORT, "127.0.0.1", () => {
    log(`UI ready: http://127.0.0.1:${UI_PORT}/`);
    try { fs.writeFileSync(PID_FILE, String(process.pid)); } catch {}
  });

  const shutdown = () => {
    clearInterval(pollTimer);
    try { server.close(); } catch {}
    try {
      if (chromiumProc && chromiumProc.exitCode === null) chromiumProc.kill("SIGTERM");
    } catch {}
    try { fs.rmSync(PID_FILE, { force: true }); } catch {}
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((e) => {
  console.error("[headless-login] fatal:", e.stack || e.message);
  process.exit(1);
});
