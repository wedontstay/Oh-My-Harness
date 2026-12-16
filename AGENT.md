# ☬ SHΞN™ Agent Execution Map — DeepSeek Web Bridge

> ☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™

You are the agent inside OpenCode. Execute these steps in order. The human should do **only the login step** and nothing else.

## 0. Rules

- Login is **headless Chromium only**; VNC mode has been removed. Never suggest VNC, third-party browsers (Kiwi etc.), or manual file editing.
- Do NOT ask the human to edit JSON, copy tokens, or run installation commands manually.
- Do NOT kill processes or restart the OpenCode service while you are running inside a session; the installer merges the provider and starts the bridge itself.
- If port `8202` is already serving, leave it alone.
- Runtime paths use `SHEN_DEEPSEEK_HOME` (default `~/.config/shen-deepseek`).

## 1. Get the package

```bash
if [ -d "$HOME/Oh-My-Harness/.git" ]; then
  cd "$HOME/Oh-My-Harness" && git pull
else
  git clone https://github.com/wedontstay/Oh-My-Harness.git "$HOME/Oh-My-Harness"
  cd "$HOME/Oh-My-Harness"
fi
```

## 2. Install everything with one command

```bash
bash install.sh
```

The installer handles the whole stack automatically:

- installs Termux dependencies when needed: `python`, `clang`, `nodejs-lts`, `chromium` (with `x11-repo` if needed), `curl`, `termux-tools`
- copies runtime files to `~/.config/shen-deepseek` and compiles `pow_fast.so`
- merges the `deepseek-web` provider into `~/.config/opencode/opencode.jsonc` (or `opencode.json`) with a timestamped backup
- starts the bridge supervisor (auto-restarts the bridge), requests `termux-wake-lock`
- installs an OpenCode autostart wrapper and a `~/.termux/boot/50-shen-deepseek.sh` Termux:Boot hook

Verify the bridge:

```bash
curl -s http://127.0.0.1:8202/health
```

Expected: `"ok": true` and `"token": "missing"` (normal before the first login).

## 3. Verify the model is registered

```bash
python3 - <<'PY'
import json
from pathlib import Path
candidates = [Path.home()/'.config/opencode/opencode.jsonc', Path.home()/'.config/opencode/opencode.json']
for p in candidates:
    if p.exists():
        raw = p.read_text()
        try:
            data = json.loads(raw)
        except Exception:
            # installer normalizes the config after merging, so this should be valid JSON
            raise SystemExit(f'config is not valid JSON: {p}')
        assert 'deepseek-web' in (data.get('providers') or {}), 'deepseek-web provider missing'
        print(f'provider OK: {p}')
        break
else:
    raise SystemExit('no OpenCode config found')
PY
```

If OpenCode is installed in PATH you can also check:

```bash
timeout 20 opencode models --standalone 2>/dev/null | grep deepseek-web || true
```

Expected model: `deepseek-web/deepseek-web-chat`.

If the model is not listed because OpenCode was already open before installation, tell the human to reopen/refresh OpenCode once. Do **not** restart the service from inside your own session.

## 4. Tell the human how to log in (only human action)

Send this exact Persian message:

```
مدل deepseek-web/deepseek-web-chat آماده است. یک پیام با همین مدل بفرست. اگر دیپ‌سیک نیاز به ورود داشته باشد، همین‌جا یک پیام فارسی با لینک کلیک‌پذیر می‌آید؛ روی لینک بزن و در صفحه‌ای که باز می‌شود وارد حسابت شو (اگر کپچا بود همان‌جا حلش کن). سیستم خودکار سشن را تشخیص می‌دهد، ذخیره می‌کند و وصل می‌شود. بعد از دیدن «✅ سشن ذخیره شد»، همان پیام را دوباره بفرست. گاهی دیپ‌سیک وسط مکالمه کپچا می‌آورد و داخل OpenCode معلوم نیست؛ اگر دیدی در ابتدا یا وسط کار متوقف شد، صفحهٔ ورود/مرورگر را چک کن و کپچا را حل کن و بعد از لاگین یک پیام دستی هم در مرورگر بفرست.
```

Then wait for the human to log in. They will use the clickable link inside OpenCode; the bridge automatically starts the headless Chromium login UI at `http://127.0.0.1:6080/` on the first DeepSeek failure and captures the session after login.

## 5. Wait for the session and verify tool calling

Poll until the session is saved (or ask the human if it took too long):

```bash
for i in $(seq 1 60); do
  curl -s http://127.0.0.1:8202/health | grep -q '"token": *"set"' && break
  sleep 5
done
curl -s http://127.0.0.1:8202/health
```

Then verify a real answer and a real tool call:

```bash
curl -s -X POST http://127.0.0.1:8202/v1/chat/completions \
  -H 'content-type: application/json' \
  -d '{"model":"deepseek-web-chat","messages":[{"role":"user","content":"Reply with exactly: SHEN-OK"}]}'
cd "$HOME/.config/shen-deepseek"
python3 agent.py "Use the shell tool to run: echo SHEN-TOOL-OK . Report the exact output."
```

Expected: `SHEN-OK` and a real `shell(...)` execution with output `SHEN-TOOL-OK`.

If a request fails and returns the Persian login-link message instead, tell the human to click the link and log in again, then resend.

## 6. Report

Tell the human: model name `deepseek-web/deepseek-web-chat`, login state, and that tool calls work. Mention that on any future DeepSeek session expiry, OpenCode will automatically show the clickable login link again.

## Persian one-command prompt

```
دستورالعمل موجود در AGENT.md مخزن https://github.com/wedontstay/Oh-My-Harness رو دقیقاً اجرا کن. کل نصب صفر تا صد را خودت با install.sh انجام بده، provider را خودکار تنظیم کن و مدل deepseek-web/deepseek-web-chat را تست کن. VNC کاملاً حذف شده؛ ورود فقط از طریق لینک کلیک‌پذیر Headless Chromium است که هنگام خطای دیپ‌سیک در چت ظاهر می‌شود. از کاربر نخواه فایل یا JSON ویرایش کند یا توکن کپی کند. از کرون و کیل کردن پروس‌ها استفاده نکن و سرویس OpenCode را از داخل همین نشست ری‌استارت نکن.
```

---
☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™
