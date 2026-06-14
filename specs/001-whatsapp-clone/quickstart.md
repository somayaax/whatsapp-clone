# Quickstart: Mini WhatsApp Clone

**Plan**: [plan.md](./plan.md) | **Contracts**: [rest-api.yaml](./contracts/rest-api.yaml), [websocket.md](./contracts/websocket.md)

## Prerequisites

- Docker & Docker Compose
- Node.js 20+ (local dev without Docker)
- Git

## Run with Docker (Recommended)

```bash
cd backend
docker compose up --build
```

| URL | Service |
|-----|---------|
| http://localhost:5173 | Frontend (dev) |
| http://localhost:3000/api/v1 | REST API |
| ws://localhost:3000/ws | WebSocket |

Health check: `GET http://localhost:3000/health` → `{ "status": "ok" }`

## Local Development (Without Docker)

### 1. Start infrastructure

```bash
cd backend
docker compose up mongodb redis -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev          # http://localhost:3000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev          # http://localhost:5173
```

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/whatsapp
REDIS_URL=redis://localhost:6379
JWT_SECRET=change-me-in-production
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
CORS_ORIGIN=http://localhost:5173
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:3000/api/v1
VITE_WS_URL=ws://localhost:3000/ws
```

## Run Tests (TDD)

```bash
# Backend integration tests
cd backend && npm run test:integration

# Frontend integration tests
cd frontend && npm run test:integration

# All tests
cd backend && npm test && cd ../frontend && npm test
```

**TDD rule**: Integration tests for a feature must exist and fail before implementation begins. See `.cursor/rules/tdd-development.mdc`.

## Validation Scenarios

### Scenario 1 — Register & Sign In (FR-001, FR-002)

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"identifier":"alice","displayName":"Alice","password":"password123"}' \
  -c cookies.txt

# Expected: 201, Set-Cookie, { "user": { "identifier": "alice", ... } }

# Me
curl http://localhost:3000/api/v1/auth/me -b cookies.txt
# Expected: 200, user profile
```

### Scenario 2 — Start Conversation & Send Message (FR-004, FR-005)

```bash
# Register second user (separate cookie jar)
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"identifier":"bob","displayName":"Bob","password":"password123"}' \
  -c bob.txt

# Alice searches for Bob
curl "http://localhost:3000/api/v1/users/search?q=bob" -b cookies.txt
# Expected: users array contains Bob, conversations empty

# Alice creates conversation with Bob
curl -X POST http://localhost:3000/api/v1/conversations \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"participantId":"<bob-user-id>"}'
# Expected: 201, conversation id

# Alice sends message
curl -X POST http://localhost:3000/api/v1/conversations/<conv-id>/messages \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"content":"Hello Bob!"}'
# Expected: 201, message with status "sent"
```

### Scenario 3 — Real-Time Delivery (FR-010, FR-011)

1. Open browser as Alice → sign in → open conversation with Bob.
2. Open incognito browser as Bob → sign in → open same conversation.
3. Alice sends "Hi" → Bob sees message without refresh within 2s.
4. Alice sees delivery indicator update to delivered.

WebSocket test reference: `contracts/websocket.md` scenarios WS-INT-03/04.

### Scenario 4 — Search Dual Behavior (FR-008)

1. Alice has existing chat with Bob.
2. Type "bo" in header search bar.
3. **Expected**: Bob appears under filtered conversations (not duplicated in new users).
4. Type "charlie" (unregistered).
5. **Expected**: empty state message, no enumeration leak.

### Scenario 5 — Desktop Split Pane (FR-019, SC-008)

1. Open app at viewport ≥768px.
2. **Expected**: conversation list left, active thread right, no full-screen transitions.

### Scenario 6 — Figma Visual Check (SC-007)

1. Open Chats list at 375px width.
2. Compare against Figma frame `0:8855` (minus omitted tabs/actions).
3. Open chat thread — compare against `0:8257` (text messages only).

Reference: `.cursor/rules/figma-design-system.mdc`

## Troubleshooting

| Issue | Fix |
|-------|-----|
| WS connect fails | Check `VITE_WS_URL` and JWT cookie present |
| Mongo connection refused | `docker compose up mongodb -d` |
| CORS errors | Align `CORS_ORIGIN` with frontend URL |
| Tests fail on CI | Ensure `mongodb-memory-server` used in test config |

## Next Steps

Run `/speckit-tasks` to generate dependency-ordered implementation tasks with TDD test-first ordering.
