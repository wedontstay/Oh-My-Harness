#!/data/data/com.termux/files/usr/bin/bash
# ☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™
# Start the DeepSeek Web bridge detached from the current shell.
set -u
export PATH="${PREFIX:-/data/data/com.termux/files/usr}/bin:$HOME/.local/bin:$HOME/.opencode/bin:$PATH"

HOME_DIR="${SHEN_DEEPSEEK_HOME:-$HOME/.config/shen-deepseek}"
PORT="${SHEN_DEEPSEEK_PORT:-8202}"
CACHE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/shen-deepseek/log"
LOG="$CACHE_DIR/bridge.log"
PIDFILE="$HOME_DIR/bridge.pid"
mkdir -p "$CACHE_DIR" "$HOME_DIR"

is_up() { curl -sf -m 2 "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; }

if is_up; then
  echo "[shen] bridge already up on :$PORT"
  exit 0
fi

if [ ! -f "$HOME_DIR/bridge.py" ]; then
  echo "[shen] missing $HOME_DIR/bridge.py" >&2
  exit 1
fi

cd "$HOME_DIR" || exit 1
setsid nohup env \
  SHEN_DEEPSEEK_HOME="$HOME_DIR" \
  SHEN_DEEPSEEK_PORT="$PORT" \
  python3 ./bridge.py "$PORT" \
  >> "$LOG" 2>&1 < /dev/null &
pid=$!
echo "$pid" > "$PIDFILE"

for _ in $(seq 1 50); do
  if is_up; then
    echo "[shen] bridge up on :$PORT (pid $(cat "$PIDFILE" 2>/dev/null))"
    exit 0
  fi
  sleep 0.2
done

echo "[shen] bridge failed to start; see $LOG" >&2
tail -20 "$LOG" >&2 2>/dev/null || true
exit 1
