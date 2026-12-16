#!/data/data/com.termux/files/usr/bin/bash
# ☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™
# Trademark notice: SHΞN™ and SHΞЯVIN™ are trademarks of the author.
# One-shot installer / starter for the SHΞN™ DeepSeek Web Bridge.
set -u
SRC="$(cd "$(dirname "$0")" && pwd)"
HOME_DIR="${SHEN_DEEPSEEK_HOME:-$HOME/.config/shen-deepseek}"
PORT="${SHEN_DEEPSEEK_PORT:-8202}"
SESSION="shen-deepseek"
VNC="${SHEN_DEEPSEEK_VNC:-0}"
for arg in "$@"; do
  [ "$arg" = "--vnc" ] && VNC=1
done

mkdir -p "$HOME_DIR" "$HOME_DIR/skills"
cp "$SRC"/py/*.py "$SRC"/py/*.c "$HOME_DIR"/
cp "$SRC"/skill.md "$HOME_DIR"/skill.md
if [ -d "$SRC/scripts" ]; then
  cp "$SRC"/scripts/* "$HOME_DIR"/
  chmod +x "$HOME_DIR"/*.sh 2>/dev/null || true
fi

if [ ! -f "$HOME_DIR/session.json" ]; then
  printf '%s\n' '{"authorization":"","cookies":[],"headers":{}}' > "$HOME_DIR/session.json"
  chmod 600 "$HOME_DIR/session.json"
fi

CC="$(command -v clang || command -v gcc || command -v cc || true)"
if [ -n "$CC" ]; then
  "$CC" -shared -fPIC -O3 -o "$HOME_DIR/pow_fast.so" "$HOME_DIR/pow_fast.c"
else
  echo "[SHΞN] WARNING: no C compiler found; PoW will be slow." >&2
fi

if command -v tmux >/dev/null 2>&1; then
  if ! tmux has-session -t "$SESSION" 2>/dev/null; then
    tmux new-session -d -s "$SESSION" \
      "cd '$HOME_DIR' && exec python3 bridge.py '$PORT'"
  fi
else
  if ! curl -sf -m 3 "http://127.0.0.1:$PORT/health" >/dev/null; then
    setsid nohup python3 "$HOME_DIR/bridge.py" "$PORT" \
      > "$HOME_DIR/bridge.log" 2>&1 < /dev/null &
  fi
fi

sleep 2
curl -sf -m 5 "http://127.0.0.1:$PORT/health" || true
echo
echo "☬ SHΞN™ DeepSeek Web Bridge ready."
if [ "$VNC" = "1" ]; then
  echo
  echo "Mobile login mode (--vnc): installing VNC dependencies + permissions…"
  bash "$HOME_DIR/setup-vnc.sh" || true
  bash "$HOME_DIR/vnc-start.sh"
  echo
  echo "1) Open  http://127.0.0.1:${SHEN_DEEPSEEK_VNC_PORT:-6080}/vnc.html?autoconnect=true&resize=scale&reconnect=true"
  echo "   Password: ${SHEN_DEEPSEEK_VNC_PASS:-dsvnc2026}"
  echo "2) Log in to DeepSeek in the Chromium window."
  echo "3) The session is captured automatically by OpenCode:"
  echo "     node \"$HOME_DIR/capture.mjs\" --watch"
else
  echo "When DeepSeek Web needs a login, the bridge replies in OpenCode with a"
  echo "clickable login link and starts the headless Chromium login view on demand:"
  echo "  http://127.0.0.1:${SHEN_LOGIN_UI_PORT:-6080}/"
  echo "Log in there once; the session is captured and connected automatically."
  echo
  echo "Alternative manual/bookmarklet login page:"
  echo "  http://127.0.0.1:$PORT/login"
  echo "Legacy VNC mode (also installs Chromium/VNC deps if missing):"
  echo "  bash install.sh --vnc"
fi
if ! command -v chromium-browser >/dev/null 2>&1; then
  echo
  echo "[SHΞN] Note: chromium-browser was not found. The automatic login page needs it."
  echo "      Install Chromium (x11-repo + chromium), or use 'bash install.sh --vnc' once."
fi
echo
echo "☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™"
