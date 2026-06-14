# Mini WhatsApp Clone

A dockerized mini WhatsApp clone with real-time one-to-one text messaging.

- **Backend**: Express.js + WebSocket (TypeScript), MongoDB, Redis
- **Frontend**: React + Vite (TypeScript), CSS Modules styled per the approved Figma design
- **Two standalone, dockerized services** orchestrated via Docker Compose

> Spec-driven project. See [`specs/001-whatsapp-clone/`](specs/001-whatsapp-clone/) for the specification, plan, contracts, and tasks.

## Architecture

```text
Browser (React/Vite) ──REST + WebSocket──► Express API
                                           ├── MongoDB (persistence)
                                           └── Redis (sessions / presence)
```

## Quick Start (Docker)

```bash
cd backend
docker compose up --build
```

| URL | Service |
|-----|---------|
| http://localhost:5173 | Frontend |
| http://localhost:3000/api/v1 | REST API |
| ws://localhost:3000/ws | WebSocket |
| http://localhost:3000/health | Health check |

## Local Development

```bash
# 1. Infrastructure
cd backend && docker compose up mongodb redis -d

# 2. Backend
cd backend && cp .env.example .env && npm install && npm run dev

# 3. Frontend
cd frontend && cp .env.example .env && npm install && npm run dev
```

## Testing (TDD)

Integration tests are written **before** features and must pass after implementation
(see [`.cursor/rules/tdd-development.mdc`](.cursor/rules/tdd-development.mdc)).

```bash
cd backend && npm run test:integration
cd frontend && npm run test:integration
```

## Documentation

| Document | Path |
|----------|------|
| Specification | [`specs/001-whatsapp-clone/spec.md`](specs/001-whatsapp-clone/spec.md) |
| Implementation plan | [`specs/001-whatsapp-clone/plan.md`](specs/001-whatsapp-clone/plan.md) |
| Data model | [`specs/001-whatsapp-clone/data-model.md`](specs/001-whatsapp-clone/data-model.md) |
| REST API contract | [`specs/001-whatsapp-clone/contracts/rest-api.yaml`](specs/001-whatsapp-clone/contracts/rest-api.yaml) |
| WebSocket contract | [`specs/001-whatsapp-clone/contracts/websocket.md`](specs/001-whatsapp-clone/contracts/websocket.md) |
| Quickstart & validation | [`specs/001-whatsapp-clone/quickstart.md`](specs/001-whatsapp-clone/quickstart.md) |
| Task breakdown | [`specs/001-whatsapp-clone/tasks.md`](specs/001-whatsapp-clone/tasks.md) |
