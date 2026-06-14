# Research: Mini WhatsApp Clone

**Date**: 2026-06-14  
**Plan**: [plan.md](./plan.md)

## 1. Backend Framework — Express.js

**Decision**: Express.js 4.x with TypeScript for REST API; `ws` attached to the same HTTP server for WebSocket messaging.

**Rationale**: User-mandated stack. Express is mature, well-documented, and integrates cleanly with WebSocket upgrades. TypeScript improves contract safety across REST + WS event payloads.

**Alternatives considered**:
- Fastify — faster, but user specified Express
- Socket.io — higher-level abstractions; raw `ws` is sufficient for one-to-one events and keeps payloads explicit

---

## 2. Real-Time Messaging — WebSockets

**Decision**: Native WebSocket (`ws` package) with JSON event protocol documented in `contracts/websocket.md`. HTTP server handles REST; WS path `/ws` handles live events.

**Rationale**: Meets FR-010 (no manual refresh). Event types map directly to delivery/read status updates (FR-011, FR-012).

**Alternatives considered**:
- Server-Sent Events — one-way only; insufficient for bidirectional chat
- Long polling — higher latency; fails SC-002 (2s delivery target)

**Event flow**:
1. Client connects with JWT → server registers socket in Redis (`online:{userId}`)
2. `message:send` via WS → persist MongoDB → emit `message:new` to recipient socket(s)
3. Recipient ACK → `message:delivered` to sender
4. Recipient opens thread → `message:read` to sender

---

## 3. Database — MongoDB

**Decision**: MongoDB 7.x via Mongoose ODM. Collections: `users`, `conversations`, `messages`.

**Rationale**: Document model fits chat messages and flexible metadata. Workshop-friendly with official Docker image. Unique index on `users.identifier` enforces FR-003.

**Alternatives considered**:
- PostgreSQL — relational normalization adds complexity for workshop scope
- SQLite — poor fit for concurrent WebSocket writers across containers

**Indexing strategy**:
- `users.identifier` — unique
- `conversations.participantIds` — compound unique (sorted pair) for single-thread-per-pair
- `messages.conversationId + createdAt` — thread history queries
- `users.displayName`, `users.identifier` — text index for search (FR-008)

---

## 4. Redis — When and Why

**Decision**: Redis 7.x for (a) online presence / socket routing, (b) JWT session allowlist, (c) optional rate limiting.

**Rationale**: Not required for CRUD persistence (MongoDB handles that). Redis solves real-time connection lookup: map `userId → socketId(s)` so the WS layer can push without scanning all connections. Session allowlist supports logout invalidation (FR-002).

**Alternatives considered**:
- In-memory Map only — breaks with multiple backend replicas; acceptable for single-container workshop but Redis future-proofs
- Redis as primary store — rejected; messages belong in MongoDB for durability (SC-004)

**Keys**:
- `session:{jti}` — active JWT sessions (TTL = token expiry)
- `online:{userId}` — SET of connection IDs
- `conn:{connectionId}` — HASH `{ userId, connectedAt }`

---

## 5. Frontend — React + Vite

**Decision**: React 18 + Vite 5 + TypeScript. CSS Modules + design tokens per `.cursor/rules/figma-design-system.mdc`. React Router for auth/chats routes. Zustand for chat UI state.

**Rationale**: User-mandated. Vite provides fast HMR for UI iteration against Figma frames. CSS Modules align with design system rules (no Tailwind).

**Alternatives considered**:
- Next.js — SSR unnecessary for workshop SPA
- Tailwind — explicitly excluded by figma-design-system rules unless plan overrides (it does not)

---

## 6. Authentication

**Decision**: JWT access tokens (15 min) + refresh tokens (7 days) in httpOnly cookies. Passwords hashed with bcrypt (cost 12). Register/login via REST; WS auth via `?token=` query on connect or first `auth` frame.

**Rationale**: FR-001/002/015 require secure sessions. httpOnly cookies reduce XSS token theft. Redis stores valid `jti` for revocation on sign-out.

**Alternatives considered**:
- Session cookies + MongoDB sessions — workable but Redis is already in stack
- LocalStorage JWT — rejected for XSS risk

---

## 7. Docker & Service Layout

**Decision**: Two standalone services (`backend/`, `frontend/`), each with its own `Dockerfile`. `backend/docker-compose.yml` orchestrates: `api`, `frontend`, `mongodb`, `redis`.

**Rationale**: User requirement — standalone dockerized services; compose lives in backend and references frontend via `build: ../frontend` context.

**Port mapping (default)**:
| Service | Port |
|---------|------|
| frontend | 5173 (dev) / 80 (prod nginx) |
| backend API + WS | 3000 |
| MongoDB | 27017 |
| Redis | 6379 |

---

## 8. Testing Strategy — TDD with Integration Tests First

**Decision**: Test-Driven Development enforced via `.cursor/rules/tdd-development.mdc`. Write failing integration tests before feature implementation; implementation must make them pass.

**Backend testing**:
- **Runner**: Vitest (unified with frontend) or Jest — **Vitest** chosen for monorepo consistency
- **HTTP**: Supertest against Express app
- **DB**: `mongodb-memory-server` for integration tests (no Docker required in CI)
- **WS**: `ws` client in integration tests for message delivery scenarios
- **Order**: contract test → integration test (red) → implement (green)

**Frontend testing**:
- **Runner**: Vitest + React Testing Library
- **Integration**: MSW mocks REST/WS for component integration tests; Playwright optional for E2E in quickstart
- **UI**: Visual regression manual against Figma screenshots (SC-007)

**Alternatives considered**:
- Unit-only tests — insufficient for FR-010/011/012 real-time flows
- E2E-only — slower feedback loop; integration tests first per user request

---

## 9. Message Validation & Limits

**Decision**: Max message length 4000 characters. Reject empty/whitespace (FR-013). Conversation pair uniqueness via sorted `participantIds` array.

**Rationale**: Spec edge case "reasonable length limit." 4000 matches common chat app limits.

---

## 10. Figma UI Implementation

**Decision**: Follow `.cursor/rules/figma-design-system.mdc` — mobile fidelity for frames `0:8855` (Chats) and `0:8257` (Chat); desktop split-pane ≥768px; header search bar added per spec clarifications.

**Rationale**: Clarified spec + design system rules already define scope deltas from raw Figma MCP output.

---

## Resolved NEEDS CLARIFICATION

All technical context items resolved from user input and research above. No open clarifications remain for planning.
