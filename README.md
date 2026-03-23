# Workflow Management

A web application for creating, editing, and analyzing workflow diagrams using Mermaid.js. Workflows are stored in PostgreSQL and automatically parsed into nodes (components) and edges (relationships) for analytics.

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + Mermaid.js + CodeMirror
- **Backend**: Python + FastAPI + SQLAlchemy (async) + asyncpg
- **Database**: PostgreSQL 16 (via Docker)

## Prerequisites

- Docker & Docker Compose
- Node.js >= 18
- Python >= 3.11

## Quick Start

### 1. Start PostgreSQL

```bash
docker compose up -d
```

This starts PostgreSQL on port `5432` and pgAdmin on port `5050`.

### 2. Start the Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API runs at `http://localhost:8000`. Tables are auto-created on startup.

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The UI runs at `http://localhost:5173` with API proxied to the backend.

## API Endpoints

| Method   | Path                           | Description                    |
|----------|--------------------------------|--------------------------------|
| `GET`    | `/api/health`                  | Health check                   |
| `POST`   | `/api/workflows`               | Create workflow (auto-parses)  |
| `GET`    | `/api/workflows`               | List all workflows             |
| `GET`    | `/api/workflows/{id}`          | Get workflow with nodes/edges  |
| `PUT`    | `/api/workflows/{id}`          | Update workflow (re-parses)    |
| `DELETE` | `/api/workflows/{id}`          | Delete workflow                |
| `GET`    | `/api/workflows/{id}/nodes`    | Get parsed nodes               |
| `GET`    | `/api/workflows/{id}/edges`    | Get parsed edges               |

## Database Schema

- **workflows**: id, name, description, mermaid_code, created_at, updated_at
- **nodes**: id, workflow_id, node_id, label, shape, created_at
- **edges**: id, workflow_id, source_node_id, target_node_id, label, edge_type, created_at

## Mermaid Flowchart Support

The parser handles standard Mermaid flowchart syntax:

```
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Process]
    B -->|No| D[Other Process]
    C --> E((End))
    D --> E
```

Supported node shapes: rectangle `[]`, rounded `()`, diamond `{}`, circle `(())`, stadium `([])`, subroutine `[[]]`, cylinder `[()]`, hexagon `{{}}`.

Supported edge types: arrow `-->`, line `---`, dotted `-.->`, thick `==>`, with labels `-->|text|`.
