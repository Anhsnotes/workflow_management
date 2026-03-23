#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
PID_DIR="$ROOT_DIR/.pids"

mkdir -p "$PID_DIR"

echo "==> Starting PostgreSQL & pgAdmin..."
docker compose -f "$ROOT_DIR/docker-compose.yml" up -d

echo "==> Waiting for PostgreSQL to be ready..."
until docker compose -f "$ROOT_DIR/docker-compose.yml" exec -T postgres pg_isready -U workflow_user -d workflow_db > /dev/null 2>&1; do
  sleep 1
done
echo "    PostgreSQL is ready."

echo "==> Setting up backend virtualenv..."
if [ ! -d "$BACKEND_DIR/.venv" ]; then
  python3 -m venv "$BACKEND_DIR/.venv"
fi
source "$BACKEND_DIR/.venv/bin/activate"
pip install -q -r "$BACKEND_DIR/requirements.txt"

echo "==> Starting backend (FastAPI on :8000)..."
cd "$BACKEND_DIR"
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload > "$ROOT_DIR/.pids/backend.log" 2>&1 &
echo $! > "$PID_DIR/backend.pid"
cd "$ROOT_DIR"

echo "==> Installing frontend dependencies..."
cd "$FRONTEND_DIR"
npm install --silent

echo "==> Starting frontend (Vite on :5173)..."
npm run dev > "$ROOT_DIR/.pids/frontend.log" 2>&1 &
echo $! > "$PID_DIR/frontend.pid"
cd "$ROOT_DIR"

echo ""
echo "Stack is running:"
echo "  Frontend:  http://localhost:5173"
echo "  Backend:   http://localhost:8000"
echo "  API docs:  http://localhost:8000/docs"
echo "  pgAdmin:   http://localhost:5050"
echo ""
echo "Run ./stop.sh to shut everything down."
