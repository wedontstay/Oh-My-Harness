# ☬ SHΞN™ Agent Execution Map — DeepSeek Web Bridge

> ☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™

You are the agent inside OpenCode. Execute these steps in order. The human should do **only step 4** and nothing else.

## 0. Rules

- Default path is no VNC. Use VNC **only** when the human is on a phone / a browser without bookmarklets (Brave Android, Termux): run `bash install.sh --vnc`. This automatically installs the VNC dependencies, acquires a wake lock and requests battery-optimization exemption — never suggest third-party browsers (Kiwi etc.) or ask the human to grant permissions manually.
- Do NOT create cron entries or detached watcher loops. The single allowed exception is the built-in `capture.mjs --watch` started by the agent in step 3.
- Do NOT kill processes. If port 8202 is already serving, leave it alone.
- Do NOT ask the human to edit JSON or copy config. You do it yourself.
- Runtime paths use `SHEN_DEEPSEEK_HOME` (default `~/.config/shen-deepseek`).

## 1. Get the package

```bash
git clone https://github.com/aishervin/Oh-My-Harness.git ~/Oh-My-Harness
cd ~/Oh-My-Harness
```

If it already exists: `cd ~/Oh-My-Harness && git pull`.

## 2. Install and start the bridge

```bash
bash install.sh
```

Verify:

```bash
curl -s http://127.0.0.1:8202/health
```

Expected `"ok": true` with `"token": "missing"` at this stage. The bridge lives in a detached tmux session named `shen-deepseek`.

## 3. Open the browser for the human (agent does this)

On desktop, launch **both** URLs in the device's default browser (on phones/Brave skip this and go straight to the VNC branch below):

```bash
# Android / Termux
am start -a android.intent.action.VIEW -d https://chat.deepseek.com
am start -a android.intent.action.VIEW -d http://127.0.0.1:8202/login
# Desktop alternative: xdg-open https://chat.deepseek.com && xdg-open http://127.0.0.1:8202/login
```

Then send this exact message to the human (Persian):

```
مرورگر را بالا آوردم. لطفاً داخل صفحهٔ DeepSeek که باز شد، لاگین کن. سپس به تب/page ی http://127.0.0.1:8202/login برو و دکمهٔ بوکمارکلت «SHΞN™ Capture DeepSeek Session» رو بزن. هیچچیزی لازم نیست کپی کنی — توکن بهطور خودکار ذخیره میشود.
```

If bookmarklets are unavailable in their browser (phones, Brave Android, Termux), use the VNC branch instead of the bookmarklet instructions above:

```bash
bash install.sh --vnc
```

Then send this exact message to the human (Persian):

```
مرورگر مخصوص موبایل بالا آمد. لطفاً توی مرورگر گوشیت آدرس http://127.0.0.1:6080/vnc.html?autoconnect=true&resize=scale&reconnect=true رو باز کن و رمز dsvnc2026 رو بزن. توی پنجرهٔ Chromium داخلش وارد حساب DeepSeek شو. به محض اینکه لاگین تموم شد، توکن و کوکیها خودکار توسط اپن کد گرفته و ذخیره میشوند — نیازی به گفتن چیزی نیست.
```

Immediately after sending that message, start the auto-capture watcher in the background (do NOT wait for the human to tell you they logged in):

```bash
node "$HOME/.config/shen-deepseek/capture.mjs" --watch
```

It detects the login by itself, saves `session.json`, reloads the bridge and prints `CONNECTED`. Then poll until it is set:

```bash
for i in $(seq 1 60); do
  curl -s http://127.0.0.1:8202/health | grep -q '"token": *"set"' && break
  sleep 5
done
```

## 4. Human does only this

- Desktop path: log in to DeepSeek, then click the bookmarklet (or paste the token if the fallback was needed).
- Mobile/VNC path: just open `http://127.0.0.1:6080/vnc.html?autoconnect=true&resize=scale&reconnect=true`, enter the password and log in. Nothing else — the watcher from step 3 captures everything automatically.

## 5. Wait for the session, then register the model yourself

Poll until saved:

```bash
for i in $(seq 1 60); do
  curl -s http://127.0.0.1:8202/health | grep -q '"token": *"set"' && break
  sleep 5
done
```

Merge the provider into OpenCode config with a backup — no manual editing by the human:

```bash
python3 - <<'PY'
import json, os, shutil
home = os.path.expanduser('~')
p = os.path.join(home, '.config/opencode/opencode.jsonc')
shutil.copy(p, p + '.bak-shen')
data = json.load(open(p))
snippet = json.load(open(os.path.join(home, 'Oh-My-Harness/opencode-provider.json')))
data.setdefault('providers', {})['deepseek-web'] = snippet['deepseek-web']
with open(p, 'w') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
print('provider merged')
PY
```

Validate:

```bash
python3 -c "import json;json.load(open('$HOME/.config/opencode/opencode.jsonc'));print('config OK')"
opencode models --standalone | grep deepseek-web
```

Expected: `deepseek-web/deepseek-web-chat`.

## 6. Verify everything

```bash
curl -s -X POST http://127.0.0.1:8202/v1/chat/completions \
  -H 'content-type: application/json' \
  -d '{"model":"deepseek-web-chat","messages":[{"role":"user","content":"Reply with exactly: SHEN-OK"}]}'
cd ~/.config/shen-deepseek
python3 agent.py "Use the shell tool to run: echo SHEN-TOOL-OK . Report the exact output."
```

Expected: `SHEN-OK` and a real `shell(...)` execution with output `SHEN-TOOL-OK`.

## 7. Report

Tell the human: model name, that the browser login is done, and that tool calls work.

## Fallback (no tmux)

`install.sh` falls back to `setsid nohup`. Re-run `bash install.sh` after a device reboot.

## Persian one-command prompt

```
دستورالعمل موجود در AGENT.md مخزن https://github.com/aishervin/Oh-My-Harness رو دقیقاً اجرا کن. خودت مرورگر رو با آدرس دیپسیک بالا بیار، به کاربر بگو لاگین کنه و دکمهٔ بوکمارکلت رو بزنه، سپس اسنیپت مدل رو خودت توی opencode.jsonc ادغام کن و تولکالینگ رو تست کن. اگر کاربر روی گوشی/ترمونیکس است یا مرورگرش بوکمارکلت ندارد (مثل Brave Android)، بهجای بوکمارکلت از `bash install.sh --vnc` و سپس `node capture.mjs` استفاده کن. از کرون و کیل پروسها استفاده نکن.
```

---
☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™
