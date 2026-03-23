#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_DIR="$ROOT_DIR/.pids"

stop_process() {
  local name="$1"
  local pidfile="$PID_DIR/$name.pid"

  if [ -f "$pidfile" ]; then
    pid=$(cat "$pidfile")
    if kill -0 "$pid" 2>/dev/null; then
      echo "==> Stopping $name (pid $pid)..."
      kill "$pid" 2>/dev/null || true
      # Wait up to 5 seconds for graceful shutdown
      for i in $(seq 1 10); do
        kill -0 "$pid" 2>/dev/null || break
        sleep 0.5
      done
      # Force kill if still running
      if kill -0 "$pid" 2>/dev/null; then
        echo "    Force killing $name..."
        kill -9 "$pid" 2>/dev/null || true
      fi
      echo "    $name stopped."
    else
      echo "==> $name is not running (stale pid file)."
    fi
    rm -f "$pidfile"
  else
    echo "==> $name is not running (no pid file)."
  fi
}

stop_process "frontend"
stop_process "backend"

echo "==> Stopping Docker containers..."
docker compose -f "$ROOT_DIR/docker-compose.yml" down

rm -rf "$PID_DIR"

echo ""
echo "Stack stopped."
