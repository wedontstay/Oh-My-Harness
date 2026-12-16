#!/data/data/com.termux/files/usr/bin/bash
# ☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™
# Lightweight supervisor: keep the DeepSeek Web bridge alive in the background.
set -u
export PATH="${PREFIX:-/data/data/com.termux/files/usr}/bin:$HOME/.local/bin:$HOME/.opencode/bin:$PATH"

HOME_DIR="${SHEN_DEEPSEEK_HOME:-$HOME/.config/shen-deepseek}"
PORT="${SHEN_DEEPSEEK_PORT:-8202}"
CACHE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/shen-deepseek/log"
LOG="$CACHE_DIR/supervisor.log"
PIDFILE="$HOME_DIR/supervise.pid"
mkdir -p "$CACHE_DIR" "$HOME_DIR"

if [ -f "$PIDFILE" ]; then
  old="$(cat "$PIDFILE" 2>/dev/null || true)"
  if [ -n "$old" ] && [ "$old" != "$$" ] && kill -0 "$old" 2>/dev/null; then
    exit 0
  fi
fi
echo "$$" > "$PIDFILE"
cleanup() { rm -f "$PIDFILE" 2>/dev/null || true; }
trap cleanup EXIT INT TERM

is_up() { curl -sf -m 2 "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; }

if ! is_up; then
  SHEN_DEEPSEEK_HOME="$HOME_DIR" SHEN_DEEPSEEK_PORT="$PORT" \
    bash "$HOME_DIR/start-bridge.sh" >> "$LOG" 2>&1 || true
fi

while true; do
  sleep 30
  if ! is_up; then
    echo "[$(date -u +%FT%TZ)] bridge down on :$PORT — restarting" >> "$LOG"
    SHEN_DEEPSEEK_HOME="$HOME_DIR" SHEN_DEEPSEEK_PORT="$PORT" \
      bash "$HOME_DIR/start-bridge.sh" >> "$LOG" 2>&1 || true
  fi
done
