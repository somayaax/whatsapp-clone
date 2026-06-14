# Implementation Plan: Mini WhatsApp Clone

**Branch**: `001-whatsapp-clone` | **Date**: 2026-06-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification + user stack requirements (Express, WebSockets, React/Vite, MongoDB, Redis, Docker, TDD, Figma design system)

## Summary

Build a dockerized mini WhatsApp clone as two standalone services: an **Express.js + WebSocket backend** (MongoDB persistence, Redis for sessions/presence) and a **React + Vite frontend** styled per the approved Figma frames. Development follows **TDD** — integration tests written before each feature and must pass after implementation. `backend/docker-compose.yml` orchestrates API, frontend, MongoDB, and Redis.

## Technical Context

**Language/Version**: TypeScript 5.x (frontend + backend), Node.js 20 LTS

**Primary Dependencies**:
- Backend: Express 4, `ws`, Mongoose, ioredis, bcrypt, jsonwebtoken, zod, pino
- Frontend: React 18, Vite 5, React Router, Zustand, Vitest, Testing Library

**Storage**: MongoDB 7 (users, conversations, messages); Redis 7 (session allowlist, WebSocket presence/routing)

**Testing**: Vitest + Supertest (backend integration), Vitest + React Testing Library + MSW (frontend integration). **TDD mandatory** — see `.cursor/rules/tdd-development.mdc`

**Target Platform**: Dockerized Linux containers; browser clients (mobile + desktop responsive)

**Project Type**: Web application — dual standalone services

**Performance Goals**: 95% messages delivered via WebSocket within 2s (SC-002); support 100+ concurrent connections for workshop demo

**Constraints**: Text-only messages v1; Figma fidelity mobile-only for Chats (`0:8855`) + Chat (`0:8257`) frames; no Tailwind

**Scale/Scope**: Workshop/demo — 2 P1 stories (auth, messaging), 3 P2/P3 stories; ~15 REST endpoints + 6 WS event types

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Specification Before Implementation | ✅ PASS | `spec.md` approved with clarifications |
| II. Human Review at Every Stage | ✅ PASS | Plan artifacts ready for human review before `/speckit-tasks` |
| III. Architecture First | ✅ PASS | This plan + data-model + contracts define architecture before code |
| IV. Quality by Default | ✅ PASS | TDD integration tests, validation, logging (pino), error handling in contracts |
| V. Production Mindset | ✅ PASS | Docker, JWT auth, Redis sessions, indexed MongoDB, health checks |
| Documentation (PRD, Architecture, Tasks, API, README) | ✅ PASS | spec=PRD, plan=architecture, contracts=API, quickstart=validation guide; tasks.md via `/speckit-tasks` |
| Testing (integration/unit, acceptance verifiable) | ✅ PASS | Contract + integration test scenarios in `contracts/`; TDD cursor rule |

**Post-design re-check**: All gates pass. No unjustified violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-whatsapp-clone/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── rest-api.yaml
│   └── websocket.md
└── tasks.md              # Phase 2 — /speckit-tasks
```

### Source Code (repository root)

```text
backend/
├── Dockerfile
├── docker-compose.yml    # api + frontend + mongodb + redis
├── package.json
├── tsconfig.json
├── src/
│   ├── app.ts            # Express app factory (testable)
│   ├── server.ts         # HTTP + WS bootstrap
│   ├── config/
│   ├── middleware/       # auth, error, logging
│   ├── models/           # Mongoose schemas
│   ├── routes/           # auth, users, conversations, messages
│   ├── services/         # business logic
│   ├── ws/               # WebSocket handler + events
│   └── utils/
└── tests/
    └── integration/      # TDD: write here FIRST

frontend/
├── Dockerfile
├── nginx.conf            # Production static serve
├── package.json
├── vite.config.ts
├── src/
│   ├── components/
│   │   ├── ui/           # Avatar, SearchBar, icons
│   │   ├── chat/         # ChatList, ChatThread, MessageBubble
│   │   ├── auth/         # SignIn, SignUp (WhatsApp-branded)
│   │   └── layout/       # MobileShell, DesktopShell
│   ├── pages/
│   ├── hooks/            # useWebSocket, useAuth
│   ├── services/         # api client, ws client
│   ├── stores/           # Zustand
│   └── styles/           # tokens.css, globals.css
└── tests/
    └── integration/      # TDD: write here FIRST
```

**Structure Decision**: Dual standalone services per user requirement. `docker-compose.yml` lives in `backend/` and builds `../frontend` as a referenced service. Each service has its own `Dockerfile` and can run independently.

## Architecture

### System Context

```text
┌─────────────┐     REST + WS      ┌──────────────────────────────┐
│   Browser   │ ◄────────────────► │  backend (Express + ws)      │
│  React/Vite │                    │  ├── MongoDB (persistence)   │
└─────────────┘                    │  └── Redis (sessions/live)   │
                                   └──────────────────────────────┘
```

### Application Components

| Component | Responsibility |
|-----------|----------------|
| Auth API | Register, login, logout, JWT + Redis session |
| Users API | Dual search (conversations + new users) |
| Conversations API | List, create/get-or-create pair thread |
| Messages API | History, send (REST fallback), read receipts |
| WebSocket Gateway | Real-time send, delivery, read, list updates |
| React SPA | Figma-aligned UI, WS client, responsive layout |

### Security Considerations

- bcrypt password hashing; JWT in httpOnly cookies
- Redis session allowlist; logout revokes `jti`
- All conversation/message routes verify participant membership
- CORS restricted to frontend origin in production
- Input validation via zod on REST and WS payloads
- Rate limit login/register (Redis counter) — optional v1

### Scalability Considerations

- MongoDB indexes for list/search/history queries (see data-model.md)
- Redis enables multi-instance WS routing if scaled horizontally
- Workshop scope: single API replica sufficient
- Message denormalization (`lastMessagePreview`) avoids N+1 on conversation list

## Docker Compose Layout

`backend/docker-compose.yml` services:

| Service | Image/Build | Ports | Depends On |
|---------|-------------|-------|------------|
| `mongodb` | mongo:7 | 27017 | — |
| `redis` | redis:7-alpine | 6379 | — |
| `api` | `./backend` Dockerfile | 3000 | mongodb, redis |
| `frontend` | `../frontend` Dockerfile | 5173 (dev) / 80 (prod) | api |

Environment variables documented in `quickstart.md`.

## UI / Figma Integration

Follow `.cursor/rules/figma-design-system.mdc`:
- Mobile: match frames `0:8855`, `0:8257`
- Desktop: split-pane ≥768px (FR-019)
- Header search bar (spec clarification) — not in raw Figma
- Omit tab bar, status bar, broadcast/group rows
- Auth: WhatsApp green branding, not Authorization frame

## TDD Workflow (Mandatory)

See `.cursor/rules/tdd-development.mdc`. Per feature:

1. Write integration test(s) from contract scenarios → **RED**
2. Implement minimum code → **GREEN**
3. Refactor preserving green
4. No feature complete without passing integration tests

## Phase 0 Output

✅ [research.md](./research.md) — all technical decisions resolved

## Phase 1 Output

✅ [data-model.md](./data-model.md)  
✅ [contracts/rest-api.yaml](./contracts/rest-api.yaml)  
✅ [contracts/websocket.md](./contracts/websocket.md)  
✅ [quickstart.md](./quickstart.md)  
✅ Agent context updated  
✅ `.cursor/rules/tdd-development.mdc` created

## Complexity Tracking

No constitution violations requiring justification.
