#!/usr/bin/env node
// ☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™
// Capture the logged-in DeepSeek web session over CDP and hand it to the bridge.
//   node capture.mjs            -> one-shot (already logged in)
//   node capture.mjs --watch    -> wait for the human to log in, then save automatically
// Requires Node >= 22 (global WebSocket).
import { writeFileSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const HOME_DIR = process.env.SHEN_DEEPSEEK_HOME || join(homedir(), ".config/shen-deepseek");
const OUT = join(HOME_DIR, "session.json");
const PORT = process.env.SHEN_DEEPSEEK_PORT || "8202";
const CDP = `http://127.0.0.1:${process.env.SHEN_DEEPSEEK_CDP_PORT || "9222"}`;
const WATCH = process.argv.includes("--watch") || process.env.SHEN_CAPTURE_WATCH === "1";
const TIMEOUT_MS = Number(process.env.SHEN_CAPTURE_TIMEOUT_MS || 15 * 60 * 1000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function log(...a) { console.log("[capture]", ...a); }

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    const events = [];
    let seq = 0;
    ws.onopen = () => resolve({ send, events, close: () => ws.close() });
    ws.onerror = (e) => reject(new Error(`CDP websocket error: ${e?.message || e}`));
    ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.id && pending.has(msg.id)) {
        const { resolve: res, reject: rej } = pending.get(msg.id);
        pending.delete(msg.id);
        msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
      } else if (msg.method) events.push(msg);
    };
    function send(method, params = {}) {
      const id = ++seq;
      return new Promise((res, rej) => {
        pending.set(id, { resolve: res, reject: rej });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }
  });
}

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
  return {
    keys, token: t, cookie: document.cookie, url, uid,
    // A stale token can survive logout — require real login evidence too.
    loggedIn: !!t && !/sign_in|login/i.test(url) && (rawUserInfo === null || !!uid),
  };
})()`;

function tokenFrom(info) {
  if (!info?.loggedIn) return "";
  if (info.token) return String(info.token);
  const found = Object.values(info.keys || {}).find(
    (v) => typeof v === "string" && /^(Bearer\s+)?ey[A-Za-z0-9_-]+\./i.test(v)
  );
  return found ? String(found) : "";
}

(async () => {
  const targets = await (await fetch(`${CDP}/json/list`)).json();
  const page = targets.find((t) => t.type === "page" && t.url.includes("chat.deepseek.com"))
            || targets.find((t) => t.type === "page");
  if (!page) throw new Error("No Chromium page found — open the login link or run headless-login.mjs first");
  log(`page: ${page.url}`);

  const { send, events, close } = await connect(page.webSocketDebuggerUrl);
  await send("Network.enable");
  await send("Runtime.enable");
  await send("Page.enable");

  let info;
  if (WATCH) {
    log("waiting for login (auto-capture will save the session the moment it appears)…");
    const deadline = Date.now() + TIMEOUT_MS;
    while (Date.now() < deadline) {
      const r = await send("Runtime.evaluate", { expression: PROBE, returnByValue: true });
      info = r?.result?.value || {};
      if (tokenFrom(info)) break;
      await sleep(3_000);
    }
    if (!tokenFrom(info)) {
      log(`TIMEOUT — no token after ${Math.round(TIMEOUT_MS / 60000)} min. Check the headless login window.`);
      close();
      process.exit(2);
    }
    log("login detected — capturing session now");
  } else {
    await send("Page.reload", { ignoreCache: false }).catch(() => {});
    log("reloading to sniff request headers…");
    await sleep(9_000);
    const r = await send("Runtime.evaluate", { expression: PROBE, returnByValue: true });
    info = r?.result?.value || {};
  }

  const captured = {};
  for (const ev of events) {
    if (ev.method !== "Network.requestWillBeSent") continue;
    const req = ev.params?.request || {};
    if (!String(req.url || "").includes("deepseek.com/api/")) continue;
    for (const [k, v] of Object.entries(req.headers || {})) {
      const lk = k.toLowerCase();
      if (/^(authorization|x-client-|x-device-id|user-agent|accept-language|origin|referer|content-type|charset)$/.test(lk)
          || lk.startsWith("x-client-")) captured[lk] = v;
    }
  }

  const cookieJar = Object.fromEntries(
    String(info.cookie || "").split(";").filter(Boolean).map((c) => {
      const i = c.indexOf("=");
      return [c.slice(0, i).trim(), decodeURIComponent(c.slice(i + 1))];
    })
  );
  const { cookies: allCookies = [] } = await send("Network.getAllCookies");

  const auth = String(
    captured.authorization || tokenFrom(info) ||
    cookieJar.user_token || cookieJar.token || ""
  ).replace(/^Bearer\s+/i, "").trim();

  if (!auth && !allCookies.length) {
    log("NO SESSION FOUND — log in first at http://127.0.0.1:6080/");
    close();
    process.exit(2);
  }

  const session = {
    captured_at: new Date().toISOString(),
    page: info.url || page.url,
    authorization: auth,
    // Only DeepSeek cookies are needed — never export Google/other accounts.
    cookies: allCookies
      .filter(({ domain = "" }) => /deepseek\.com$/i.test(String(domain).replace(/^\./, "")))
      .map(({ name, value, domain, path }) => ({ name, value, domain, path })),
    headers: captured,
    localStorage: info.keys || {},
  };
  writeFileSync(OUT, JSON.stringify(session, null, 2), { mode: 0o600 });
  chmodSync(OUT, 0o600);
  log(`saved ${OUT}`);
  log(`token=${auth ? auth.slice(0, 12) + "…" : "none"} cookies=${session.cookies.length}`);
  log(`sniffed headers: ${Object.keys(captured).join(", ") || "none"}`);

  try {
    const r = await fetch(`http://127.0.0.1:${PORT}/admin/reload`, { method: "POST" });
    log(`bridge reload: ${r.status}`);
  } catch (e) {
    log(`bridge reload skipped: ${e.message}`);
  }
  close();
  log("CONNECTED");
})().catch((e) => { console.error("[capture] failed:", e.message); process.exit(1); });
