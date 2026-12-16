#!/data/data/com.termux/files/usr/bin/bash 
# ☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™
# Trademark notice: SHΞN™ and SHΞЯVIN™ are trademarks of the author.
# One-shot installer / starter for the SHΞN™ DeepSeek Web Bridge.
# VNC mode has been removed: login uses the automatic headless Chromium view.
set -u
SRC="$(cd "$(dirname "$0")" && pwd)"
HOME_DIR="${SHEN_DEEPSEEK_HOME:-$HOME/.config/shen-deepseek}"
PORT="${SHEN_DEEPSEEK_PORT:-8202}"

case "${1:-}" in
  "" ) ;;
  -h|--help)
    echo "Usage: bash install.sh"
    echo "Installs dependencies, configures OpenCode, starts the DeepSeek Web bridge"
    echo "and its supervisor. On any DeepSeek login/session error, OpenCode shows"
    echo "a clickable link to the headless Chromium login page (port 6080)."
    exit 0 ;;
  *)
    echo "[shen] unknown option: $1" >&2
    echo "[shen] VNC mode was removed; login is automatic via headless Chromium." >&2
    exit 2 ;;
esac

say(){ printf '[shen] %s\n' "$*"; }

# ── 1) Dependencies (Termux) ────────────────────────────────────────────────
if [ "${SHEN_DEEPSEEK_SKIP_DEPS:-0}" != "1" ] && command -v pkg >/dev/null 2>&1; then
  need=0
  for b in python3 curl node termux-wake-lock; do
    command -v "$b" >/dev/null 2>&1 || need=1
  done
  if ! command -v chromium-browser >/dev/null 2>&1 && ! command -v chromium >/dev/null 2>&1 \
      && ! command -v google-chrome >/dev/null 2>&1; then
    need=1
  fi
  if ! command -v clang >/dev/null 2>&1 && ! command -v gcc >/dev/null 2>&1; then
    need=1
  fi
  if [ "$need" = "1" ]; then
    say "Installing Termux packages (python, clang, nodejs-lts, chromium, curl, termux-tools)…"
    pkg update -y >/dev/null 2>&1 || true
    pkg install -y x11-repo >/dev/null 2>&1 || true
    pkg install -y python clang nodejs-lts chromium curl termux-tools >/dev/null 2>&1 || \
      pkg install -y python clang nodejs-lts chromium curl termux-tools || true
  else
    say "Dependencies already installed."
  fi
elif [ "${SHEN_DEEPSEEK_SKIP_DEPS:-0}" != "1" ]; then
  say "Termux pkg not found; checking existing commands."
fi

if command -v termux-wake-lock >/dev/null 2>&1; then
  termux-wake-lock >/dev/null 2>&1 || true
  say "Termux wake lock requested."
fi

if ! command -v opencode >/dev/null 2>&1; then
  say "Note: OpenCode CLI was not found in PATH; install OpenCode before using the model."
fi

MISSING=""
for b in python3 node curl; do
  command -v "$b" >/dev/null 2>&1 || MISSING="$MISSING $b"
done
if ! command -v chromium-browser >/dev/null 2>&1 && ! command -v chromium >/dev/null 2>&1 \
    && ! command -v google-chrome >/dev/null 2>&1; then
  MISSING="$MISSING chromium"
fi
if ! command -v clang >/dev/null 2>&1 && ! command -v gcc >/dev/null 2>&1 && ! command -v cc >/dev/null 2>&1; then
  MISSING="$MISSING compiler"
fi
if [ -n "$MISSING" ]; then
  say "WARNING: missing dependencies:$MISSING"
  say "         Install them (pkg install python clang nodejs-lts chromium curl) and rerun."
fi
if command -v node >/dev/null 2>&1; then
  if ! node -e 'if (!globalThis.WebSocket || !globalThis.fetch) process.exit(1)' >/dev/null 2>&1; then
    say "WARNING: Node.js is older than v22 and lacks built-in WebSocket. Update nodejs-lts."
  fi
fi

# ── 2) Install runtime files ────────────────────────────────────────────────
mkdir -p "$HOME_DIR" "$HOME_DIR/skills"
cp "$SRC"/py/*.py "$SRC"/py/*.c "$HOME_DIR"/
cp "$SRC"/skill.md "$HOME_DIR"/skill.md
cp "$SRC"/scripts/* "$HOME_DIR"/
chmod 755 "$HOME_DIR"/*.sh 2>/dev/null || true

if [ ! -f "$HOME_DIR/session.json" ]; then
  printf '%s\n' '{"authorization":"","cookies":[],"headers":{}}' > "$HOME_DIR/session.json"
fi
chmod 600 "$HOME_DIR/session.json" 2>/dev/null || true

CC="$(command -v clang || command -v gcc || command -v cc || true)"
if [ -n "$CC" ]; then
  if "$CC" -shared -fPIC -O3 -o "$HOME_DIR/pow_fast.so" "$HOME_DIR/pow_fast.c"; then
    say "PoW kernel compiled."
  else
    say "WARNING: PoW kernel compile failed; check compiler output."
  fi
else
  say "WARNING: no C compiler found; cannot build pow_fast.so."
fi

# ── 3) Configure OpenCode provider automatically ───────────────────────────
OPENCODE_DIR="$HOME/.config/opencode"
mkdir -p "$OPENCODE_DIR"
if [ -f "$OPENCODE_DIR/opencode.jsonc" ]; then
  OPENCODE_CFG="$OPENCODE_DIR/opencode.jsonc"
elif [ -f "$OPENCODE_DIR/opencode.json" ]; then
  OPENCODE_CFG="$OPENCODE_DIR/opencode.json"
else
  OPENCODE_CFG="$OPENCODE_DIR/opencode.jsonc"
fi

python3 - "$SRC/opencode-provider.json" "$OPENCODE_CFG" <<'PY'
import json, os, shutil, sys, time
from pathlib import Path

snippet_path = Path(sys.argv[1])
cfg_path = Path(sys.argv[2])
snippet = json.loads(snippet_path.read_text(encoding="utf-8"))
provider = snippet["deepseek-web"]


def strip_jsonc(text: str) -> str:
    """Remove // and /* */ comments plus trailing commas outside strings."""
    out = []
    i, n = 0, len(text)
    in_str = False
    quote = ""
    esc = False
    while i < n:
        c = text[i]
        if in_str:
            out.append(c)
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == quote:
                in_str = False
            i += 1
            continue
        if c in "\"'":
            in_str = True
            quote = c
            out.append(c)
            i += 1
            continue
        if c == "/" and i + 1 < n and text[i + 1] == "/":
            while i < n and text[i] not in "\r\n":
                i += 1
            continue
        if c == "/" and i + 1 < n and text[i + 1] == "*":
            i += 2
            while i + 1 < n and not (text[i] == "*" and text[i + 1] == "/"):
                i += 1
            i += 2
            continue
        out.append(c)
        i += 1
    s = "".join(out)
    res = []
    i, n = 0, len(s)
    in_str = False
    quote = ""
    esc = False
    while i < n:
        c = s[i]
        if in_str:
            res.append(c)
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == quote:
                in_str = False
            i += 1
            continue
        if c in "\"'":
            in_str = True
            quote = c
            res.append(c)
            i += 1
            continue
        if c == ",":
            j = i + 1
            while j < n and s[j].isspace():
                j += 1
            if j < n and s[j] in "}]":
                i += 1
                continue
        res.append(c)
        i += 1
    return "".join(res)


cfg_path.parent.mkdir(parents=True, exist_ok=True)
backup_name = None
if cfg_path.exists():
    raw = cfg_path.read_text(encoding="utf-8")
    try:
        data = json.loads(raw)
    except Exception:
        data = json.loads(strip_jsonc(raw))
    if not isinstance(data, dict):
        raise SystemExit("[shen] OpenCode config root is not an object")
    backup = cfg_path.with_name(cfg_path.name + ".bak-shen-" + time.strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(cfg_path, backup)
    backup_name = backup.name
else:
    data = {}
if "$schema" not in data:
    data["$schema"] = "https://opencode.ai/config.json"
providers = data.get("providers")
if not isinstance(providers, dict):
    providers = {}
    data["providers"] = providers
providers["deepseek-web"] = provider
tmp = cfg_path.with_name(cfg_path.name + ".tmp")
tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
os.replace(tmp, cfg_path)
print(f"[shen] OpenCode provider configured in {cfg_path}" + (f" (backup: {backup_name})" if backup_name else ""))
PY

# ── 4) OpenCode autostart wrapper + Termux:Boot hook ──────────────────────
install_opencode_wrapper(){
  target="$HOME/.local/bin/opencode"
  mkdir -p "$HOME/.local/bin"
  if [ -e "$target" ] && ! grep -q 'SHEN_DEEPSEEK_AUTOSTART' "$target" 2>/dev/null; then
    say "Keeping existing $target."
    return 0
  fi
  cat > "$target" <<'EOS'
#!/data/data/com.termux/files/usr/bin/bash
# SHEN_DEEPSEEK_AUTOSTART — keep the local DeepSeek bridge alive with OpenCode
REAL=""
for p in "${PREFIX:-/data/data/com.termux/files/usr}/bin/opencode" "$HOME/.opencode/bin/opencode" "/usr/local/bin/opencode" "/usr/bin/opencode"; do
  if [ -x "$p" ] && [ "$p" != "$0" ]; then REAL="$p"; break; fi
done
case " $* " in
  *" serve "*|*" pair "*|*" service start "*)
    HOOK="${SHEN_DEEPSEEK_HOME:-$HOME/.config/shen-deepseek}/supervise-bridge.sh"
    if [ -f "$HOOK" ]; then
      mkdir -p "$HOME/.cache/shen-deepseek/log"
      setsid nohup bash "$HOOK" >> "$HOME/.cache/shen-deepseek/log/supervisor.log" 2>&1 < /dev/null &
    fi
    ;;
esac
if [ -n "$REAL" ]; then exec "$REAL" "$@"; fi
echo "[shen] real opencode binary not found" >&2
exit 127
EOS
  chmod 755 "$target"
  for rc in "$HOME/.bashrc" "$HOME/.profile"; do
    touch "$rc"
    if ! grep -q 'SHEN_DEEPSEEK_PATH' "$rc" 2>/dev/null; then
      printf '\n# SHEN_DEEPSEEK_PATH — make the OpenCode autostart wrapper visible\ncase "$PATH:" in "$HOME/.local/bin:"*) ;; *) export PATH="$HOME/.local/bin:$PATH" ;; esac\n' >> "$rc"
    fi
  done
  say "OpenCode autostart wrapper installed at $target."
}
install_opencode_wrapper

BOOT_DIR="$HOME/.termux/boot"
mkdir -p "$BOOT_DIR"
cat > "$BOOT_DIR/50-shen-deepseek.sh" <<EOS
#!/data/data/com.termux/files/usr/bin/bash
termux-wake-lock >/dev/null 2>&1 || true
export SHEN_DEEPSEEK_HOME="$HOME_DIR"
export SHEN_DEEPSEEK_PORT="$PORT"
setsid nohup bash "$HOME_DIR/supervise-bridge.sh" >> "$HOME/.cache/shen-deepseek/log/supervisor.log" 2>&1 < /dev/null &
EOS
chmod 700 "$BOOT_DIR/50-shen-deepseek.sh"

# ── 5) Start bridge + background supervisor ─────────────────────────────────
mkdir -p "$HOME/.cache/shen-deepseek/log"
setsid nohup env \
  SHEN_DEEPSEEK_HOME="$HOME_DIR" \
  SHEN_DEEPSEEK_PORT="$PORT" \
  bash "$HOME_DIR/supervise-bridge.sh" \
  >> "$HOME/.cache/shen-deepseek/log/supervisor.log" 2>&1 < /dev/null &

OK=0
for _ in $(seq 1 75); do
  if curl -sf -m 1 "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; then
    OK=1
    break
  fi
  sleep 0.2
done

echo
if [ "$OK" = "1" ]; then
  say "☬ SHΞN™ DeepSeek Web Bridge ready on http://127.0.0.1:$PORT"
  say "Health: $(curl -s -m 2 "http://127.0.0.1:$PORT/health" || true)"
else
  say "WARNING: bridge did not become healthy yet. Check:"
  say "  $HOME/.cache/shen-deepseek/log/bridge.log"
fi
say "OpenCode provider: deepseek-web/deepseek-web-chat"
say "Automatic login UI (starts on first DeepSeek error): http://127.0.0.1:${SHEN_LOGIN_UI_PORT:-6080}/"
say "If OpenCode was already open and the model is not listed yet, reopen/refresh OpenCode once."
say "For reliable background operation on Android, exclude Termux from battery optimization."
echo
echo "☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™"
