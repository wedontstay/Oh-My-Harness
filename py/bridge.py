#!/usr/bin/env python3
# ☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™
# Trademark notice: SHΞN™ and SHΞЯVIN™ are trademarks of the author.
"""OpenAI-compatible bridge backed by the free DeepSeek web session.
Pure Python (stdlib) + compiled PoW kernel. No browser, no API key.
Run: python3 bridge.py [port]   (default 8202)
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import threading
import time
import urllib.request
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs

from deepseek import Session
from protocol import messages_to_prompt, parse_tool_output, format_invalid_call

ROOT = Path(os.environ.get("SHEN_DEEPSEEK_HOME", str(Path.home() / ".config/shen-deepseek")))
ROOT.mkdir(parents=True, exist_ok=True)
SESSION_FILE = ROOT / "session.json"
if not SESSION_FILE.exists():
    SESSION_FILE.write_text('{"authorization":"","cookies":[],"headers":{}}')
MODEL = "deepseek-web-chat"
SESSION = Session()

LOGIN_UI_PORT = int(os.environ.get("SHEN_LOGIN_UI_PORT", "6080") or 6080)
LOGIN_URL = os.environ.get("SHEN_DEEPSEEK_LOGIN_URL", f"http://127.0.0.1:{LOGIN_UI_PORT}/")
LOGIN_STATUS_URL = f"http://127.0.0.1:{LOGIN_UI_PORT}/status"
LOGIN_RELOGIN_URL = f"http://127.0.0.1:{LOGIN_UI_PORT}/relogin"
_LOGIN_LOCK = threading.Lock()


def _login_status(timeout=0.7):
    try:
        with urllib.request.urlopen(LOGIN_STATUS_URL, timeout=timeout) as r:
            data = json.loads(r.read().decode("utf-8", "replace"))
            return data if isinstance(data, dict) else {}
    except Exception:
        return None


def _stop_stale_login_ui():
    try:
        pid_file = ROOT / "headless-login.pid"
        if pid_file.exists():
            pid = int(pid_file.read_text().strip())
            os.kill(pid, 15)
            for _ in range(20):
                time.sleep(0.1)
                if _login_status(0.25) is None:
                    break
    except Exception:
        pass


def ensure_login_ui(force_relogin=False):
    """Make sure the headless Chromium login UI is up; start it on demand.

    Returns True if the local UI is reachable. Never raises.
    """
    with _LOGIN_LOCK:
        try:
            st = _login_status()
            if not (st is not None and st.get("cdp")):
                if st is not None:
                    _stop_stale_login_ui()
                    st = _login_status(0.3)
                if not (st is not None and st.get("cdp")):
                    script = ROOT / "headless-login.mjs"
                    if not script.exists():
                        print(f"[py-bridge] login UI missing: {script}", flush=True)
                        return False
                    node = shutil.which("node") or "node"
                    log_dir = Path.home() / ".cache" / "shen-deepseek" / "log"
                    try:
                        log_dir.mkdir(parents=True, exist_ok=True)
                    except Exception:
                        pass
                    log_path = log_dir / "headless-login.log"
                    env = os.environ.copy()
                    env.setdefault("SHEN_DEEPSEEK_HOME", str(ROOT))
                    env.setdefault("SHEN_DEEPSEEK_PORT", os.environ.get("SHEN_DEEPSEEK_PORT", "8202"))
                    env.setdefault("SHEN_LOGIN_UI_PORT", str(LOGIN_UI_PORT))
                    try:
                        with open(log_path, "ab") as lf:
                            proc = subprocess.Popen(
                                [node, str(script)], cwd=str(ROOT), env=env,
                                stdin=subprocess.DEVNULL, stdout=lf, stderr=lf,
                                start_new_session=True, close_fds=True,
                            )
                    except Exception as e:
                        print(f"[py-bridge] cannot start login UI: {e}", flush=True)
                        return False
                    deadline = time.time() + 8.0
                    while time.time() < deadline:
                        time.sleep(0.2)
                        st = _login_status(0.4)
                        if st is not None and st.get("cdp"):
                            break
                        if proc.poll() is not None:
                            break
            if force_relogin:
                try:
                    req = urllib.request.Request(LOGIN_RELOGIN_URL, data=b"{}", method="POST",
                                                 headers={"content-type": "application/json"})
                    with urllib.request.urlopen(req, timeout=2.0) as r:
                        r.read()
                except Exception:
                    pass
                time.sleep(0.25)
            return _login_status(0.5) is not None
        except Exception as e:
            print(f"[py-bridge] ensure_login_ui error: {e}", flush=True)
            return False


def _looks_like_auth_error(msg):
    low = str(msg or "").lower()
    return any(k in low for k in (
        "invalid_token", "signed out", "sign in", "sign_in", "login",
        "not logged in", "unauthorized", "token expired", "expired token", "401", "403",
        "suspend", "violation of user policies", "muted", "challenge_required",
    ))


def login_help_text(error):
    msg = " ".join(str(error or "").split())
    force = _looks_like_auth_error(msg)
    ensure_login_ui(force_relogin=force)
    low = msg.lower()
    if any(k in low for k in ("suspend", "violation of user policies", "muted")):
        cause = "حساب DeepSeek فعلی معلق یا محدود شده است؛ با حساب دیگری وارد شو یا بعداً دوباره تلاش کن."
    elif force:
        cause = "سشن فعلی DeepSeek Web منقضی شده یا دیگر معتبر نیست."
    else:
        cause = "ارتباط با DeepSeek Web برقرار نشد یا پاسخ معتبری برنگشت."
    return (
        "### 🔐 اتصال DeepSeek Web لازم است\n\n"
        f"{cause}\n\n"
        f"[👈 برای باز کردن صفحهٔ ورود DeepSeek کلیک کن]({LOGIN_URL})\n\n"
        "در صفحه‌ای که باز می‌شود وارد حسابت شو؛ اگر کپچا یا تأیید دیگری خواست همان‌جا انجامش بده. "
        "به محض ورود، سیستم خودش سشن را تشخیص می‌دهد، ذخیره می‌کند و اتصال را برقرار می‌کند.\n\n"
        "بعد از دیدن پیام «✅ سشن ذخیره شد»، برگرد و پیامت را دوباره بفرست."
    )


def deepseek_or_help(prompt, thinking, tools):
    """Return (text, tool_calls). On any DeepSeek failure, return a chat message
    with a clickable login link instead of letting OpenCode retry/error-loop."""
    if not str(SESSION.data.get("authorization") or "").strip():
        return login_help_text("not logged in"), []
    try:
        raw = complete_with_retry(prompt, thinking)
        parsed = parse_tool_output(raw, tools)
        if parsed["errors"]:
            print("[py-bridge] invalid raw:", repr(raw), parsed["errors"], flush=True)
        text = parsed["text"]
        if parsed["errors"]:
            text += "\n" + format_invalid_call(parsed["errors"])
        return text, parsed["calls"]
    except Exception as e:
        print(f"[py-bridge] deepseek failed: {e}", flush=True)
        return login_help_text(e), []

LOGIN_HTML = """<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SHΞN™ DeepSeek Login Relay</title>
<style>body{font:15px system-ui;max-width:760px;margin:2rem auto;padding:0 1rem;color:#111}
code,pre{background:#f2f4f8;padding:.5rem;border-radius:6px;overflow:auto}
button{background:#4d6bff;color:#fff;border:0;border-radius:8px;padding:.7rem 1.2rem;font-weight:600}
input{width:100%;padding:.7rem;box-sizing:border-box;border:1px solid #ccc;border-radius:6px}
.ok{color:#0a7a2f;font-weight:700}.warn{color:#b00020}</style></head><body>
<h1>☬ SHΞN™ DeepSeek Login Relay</h1>
<p>Connect the free DeepSeek <em>web</em> account to OpenCode — no API key.</p>
<ol>
<li>Open <a href="https://chat.deepseek.com" target="_blank" rel="noopener">chat.deepseek.com</a> in this same browser and log in normally.</li>
<li>Drag this bookmarklet to your bookmarks bar, then click it while the DeepSeek tab is active:
<pre><a href="javascript:(()=>{var t='';try{t=JSON.parse(localStorage.getItem('userToken')||'{}').value||''}catch(e){}var c=document.cookie||'';var u=navigator.userAgent;fetch('http://127.0.0.1:8202/import',{method:'POST',mode:'no-cors',headers:{'content-type':'text/plain'},body:JSON.stringify({token:t,cookie:c,ua:u})});prompt('SHΞN™ — token copied:',t)})()">SHΞN™ Capture DeepSeek Session</a></pre></li>
<li>Come back here — you should see <span class="ok">CONNECTED</span>.</li>
</ol>
<p class="warn"><b>On a phone / Brave Android bookmarklets usually don't work.</b>
Use the local login page instead: open
<a href="http://127.0.0.1:6080/">http://127.0.0.1:6080/</a>
— it opens the headless Chromium login view automatically and saves the session the moment you log in.</p>
<p>Or paste the token manually below (from any browser where you are logged in):</p>
<input id="tok" placeholder="Paste DeepSeek user token">
<button onclick="post()">Save token</button>
<p id="msg"></p>
<script>
async function post(){var t=document.getElementById('tok').value.trim();
 var r=await fetch('/import',{method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify({token:t})});
 document.getElementById('msg').textContent=(await r.json()).message;}
</script>
<hr><small>☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™</small>
</body></html>"""


def skill_text():
    parts = []
    core = ROOT / "skill.md"
    if core.exists():
        parts.append(core.read_text())
    skills = ROOT / "skills"
    if skills.exists():
        for f in sorted(skills.glob("*.md")):
            parts.append(f"\n# Skill: {f.name}\n{f.read_text()}")
    return "\n".join(parts)


def system_prefix(tools):
    defs = [{"name": t.get("function", {}).get("name") or t.get("name"),
             "description": t.get("function", {}).get("description"),
             "parameters": t.get("function", {}).get("parameters")} for t in (tools or [])]
    return f"{skill_text()}\n\n[Available tools]\n{json.dumps(defs, ensure_ascii=False)}"


def chat_id():
    return "chatcmpl-" + uuid.uuid4().hex[:12]


def chunk(cid, created, model, delta, finish=None):
    return {"id": cid, "object": "chat.completion.chunk", "created": created, "model": model,
            "choices": [{"index": 0, "delta": delta, "finish_reason": finish}]}


_last_call = 0.0


def complete_with_retry(prompt, thinking=False):
    """Single attempt with light throttling. Any failure is surfaced immediately
    to deepseek_or_help(), which replies with a clickable login link instead of
    retrying in a loop."""
    global _last_call
    gap = time.time() - _last_call
    if gap < 1.5:
        time.sleep(1.5 - gap)
    _last_call = time.time()
    full = SESSION.completion(prompt, thinking)["full"]
    low = full.lower()
    if "account has been suspended" in low or "violation of user policies" in low \
            or "account is suspended" in low:
        raise RuntimeError(
            "DeepSeek account suspended by the provider. "
            "Log in with another account or wait until the suspension ends. "
            "Raw: " + full[:300]
        )
    return full


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        pass

    def send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("access-control-allow-origin", "*")
        self.send_header("content-length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("access-control-allow-origin", "*")
        self.send_header("access-control-allow-methods", "POST, GET, OPTIONS")
        self.send_header("access-control-allow-headers", "content-type")
        self.send_header("content-length", "0")
        self.end_headers()

    def send_sse(self, obj):
        self.wfile.write(("data: " + json.dumps(obj, ensure_ascii=False) + "\n\n").encode())

    def do_GET(self):
        if self.path == "/login":
            body = LOGIN_HTML.encode()
            self.send_response(200)
            self.send_header("content-type", "text/html; charset=utf-8")
            self.send_header("access-control-allow-origin", "*")
            self.send_header("content-length", str(len(body)))
            self.end_headers()
            return self.wfile.write(body)
        if self.path == "/health":
            return self.send_json(200, {"ok": True, "model": MODEL,
                                        "token": "set" if SESSION.data.get("authorization") else "missing",
                                        "cookies": len(SESSION.data.get("cookies", []))})
        if self.path == "/v1/models":
            return self.send_json(200, {"object": "list", "data": [
                {"id": MODEL, "object": "model", "created": int(time.time()), "owned_by": "deepseek-web"},
                {"id": "deepseek-chat", "object": "model", "created": int(time.time()), "owned_by": "deepseek-web"},
            ]})
        self.send_json(404, {"error": {"message": "not found"}})

    def do_POST(self):
        length = int(self.headers.get("content-length", 0))
        raw = self.rfile.read(length) if length else b""
        if self.path == "/import":
            try:
                data = json.loads(raw.decode("utf-8", "replace"))
            except Exception:
                data = {k: v[0] for k, v in parse_qs(raw.decode("utf-8", "replace")).items()}
            token = str(data.get("token") or "").strip()
            if not token:
                return self.send_json(400, {"ok": False, "message": "missing token"})
            cookies = []
            ck = data.get("cookie") or ""
            if isinstance(ck, str):
                for pair in ck.split(";"):
                    if "=" in pair:
                        n, v = pair.strip().split("=", 1)
                        cookies.append({"name": n, "value": v, "domain": ".deepseek.com"})
            if isinstance(data.get("cookies"), list):
                cookies = data["cookies"]
            headers = data.get("headers") if isinstance(data.get("headers"), dict) else \
                {"user-agent": str(data.get("ua") or "")}
            payload = {
                "captured_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "authorization": token.replace("Bearer ", "").strip(),
                "cookies": cookies,
                "headers": headers,
            }
            SESSION_FILE.write_text(json.dumps(payload, ensure_ascii=False, indent=2))
            os.chmod(SESSION_FILE, 0o600)
            SESSION.__init__()
            return self.send_json(200, {"ok": True, "message": "CONNECTED — session saved"})
        try:
            body = json.loads(raw) if raw else {}
        except Exception as e:
            return self.send_json(400, {"error": {"message": str(e)}})

        if self.path == "/admin/reload":
            SESSION.__init__()
            return self.send_json(200, {"ok": True, "reloaded": True})

        if self.path != "/v1/chat/completions":
            return self.send_json(404, {"error": {"message": "not found"}})

        model = body.get("model") or MODEL
        thinking = "reasoner" in model.lower() or body.get("thinking") is True
        tools = body.get("tools") or []
        prompt = messages_to_prompt(body.get("messages"), system_prefix(tools))
        if not prompt.strip():
            return self.send_json(400, {"error": {"message": "empty prompt"}})

        try:
            if body.get("stream"):
                cid, created = chat_id(), int(time.time())
                self.send_response(200)
                self.send_header("content-type", "text/event-stream")
                self.send_header("cache-control", "no-cache")
                self.send_header("connection", "close")
                self.end_headers()
                self.close_connection = True
                self.wfile.write(b": deepseek-web-bridge\n\n")
                self.send_sse(chunk(cid, created, model, {"role": "assistant", "content": ""}))
                text, calls = deepseek_or_help(prompt, thinking, tools)
                if text:
                    self.send_sse(chunk(cid, created, model, {"content": text}))
                if calls:
                    self.send_sse(chunk(cid, created, model, {"tool_calls": calls}))
                finish = "tool_calls" if calls else "stop"
                self.send_sse(chunk(cid, created, model, {}, finish))
                self.wfile.write(b"data: [DONE]\n\n")
                return self.wfile.flush()

            text, calls = deepseek_or_help(prompt, thinking, tools)
            msg = {"role": "assistant", "content": text or None}
            if calls:
                msg["tool_calls"] = calls
            self.send_json(200, {
                "id": chat_id(), "object": "chat.completion", "created": int(time.time()), "model": model,
                "choices": [{"index": 0, "message": msg,
                             "finish_reason": "tool_calls" if calls else "stop"}],
                "usage": {"prompt_tokens": len(prompt), "completion_tokens": len(text),
                          "total_tokens": len(prompt) + len(text)},
            })
        except (BrokenPipeError, ConnectionResetError):
            # OpenCode aborts/retries streams sometimes; closing quietly avoids
            # noisy tracebacks in the bridge log.
            self.close_connection = True
            return
        except Exception as e:
            try:
                self.send_json(500, {"error": {"message": str(e)}})
            except (BrokenPipeError, ConnectionResetError):
                self.close_connection = True


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8202
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"[py-bridge] http://127.0.0.1:{port}/v1", flush=True)
    server.serve_forever()
