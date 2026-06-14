# Tasks: Mini WhatsApp Clone

**Input**: Design documents from `/specs/001-whatsapp-clone/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: **TDD REQUIRED** — integration tests written FIRST per `.cursor/rules/tdd-development.mdc` and plan.md. Each user story phase begins with failing tests.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story label (US1–US5)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`, `backend/tests/integration/`
- **Frontend**: `frontend/src/`, `frontend/tests/integration/`
- **Docker**: `backend/docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize both standalone services and shared tooling

- [X] T001 Create backend directory structure per plan in `backend/src/` (`app.ts`, `server.ts`, `config/`, `middleware/`, `models/`, `routes/`, `services/`, `ws/`, `utils/`)
- [X] T002 Create frontend directory structure per plan in `frontend/src/` (`components/`, `pages/`, `hooks/`, `services/`, `stores/`, `styles/`)
- [X] T003 [P] Initialize backend TypeScript project with `backend/package.json`, `backend/tsconfig.json` (Express, ws, mongoose, ioredis, bcrypt, jsonwebtoken, zod, pino, vitest, supertest, mongodb-memory-server)
- [X] T004 [P] Initialize frontend TypeScript project with `frontend/package.json`, `frontend/vite.config.ts`, `frontend/tsconfig.json` (React 18, Vite 5, React Router, Zustand, Vitest, Testing Library, MSW)
- [X] T005 [P] Create `backend/.env.example` and `frontend/.env.example` per `quickstart.md`
- [X] T006 [P] Create `backend/Dockerfile` and `frontend/Dockerfile` for standalone container builds
- [X] T007 Create `backend/docker-compose.yml` orchestrating `api`, `frontend` (build `../frontend`), `mongodb`, `redis` with port mappings from plan.md
- [X] T008 [P] Create root `README.md` with project overview, docker compose commands, and links to `specs/001-whatsapp-clone/quickstart.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST complete before any user story

**⚠️ CRITICAL**: No user story work until this phase is complete

### Tests (Foundation)

- [X] T009 [P] Configure Vitest for backend in `backend/vitest.config.ts` with `mongodb-memory-server` and test setup in `backend/tests/setup.ts`
- [X] T010 [P] Configure Vitest for frontend in `frontend/vitest.config.ts` with jsdom and setup in `frontend/tests/setup.ts`

### Implementation (Foundation)

- [X] T011 [P] Implement environment config loader in `backend/src/config/index.ts` (PORT, MONGODB_URI, REDIS_URL, JWT_SECRET, CORS_ORIGIN)
- [X] T012 [P] Implement MongoDB connection module in `backend/src/config/database.ts`
- [X] T013 [P] Implement Redis client module in `backend/src/config/redis.ts`
- [X] T014 [P] Create Express app factory in `backend/src/app.ts` with CORS, JSON parser, cookie parser, health route `GET /health`
- [X] T015 [P] Create error handling middleware in `backend/src/middleware/errorHandler.ts` and request logger in `backend/src/middleware/logger.ts`
- [X] T016 [P] Create User Mongoose model in `backend/src/models/User.ts` per `data-model.md` (identifier unique index, passwordHash, displayName)
- [X] T017 [P] Create design tokens in `frontend/src/styles/tokens.css` and globals in `frontend/src/styles/globals.css` per `.cursor/rules/figma-design-system.mdc`
- [X] T018 Create HTTP server bootstrap in `backend/src/server.ts` attaching Express app (WS handler added in US2)
- [X] T019 [P] Create API client base in `frontend/src/services/api.ts` with credentials and base URL from env
- [X] T020 [P] Create app router shell in `frontend/src/App.tsx` and `frontend/src/main.tsx` with React Router placeholder routes

**Checkpoint**: Foundation ready — `docker compose up` starts infra; health endpoint responds; both apps compile

---

## Phase 3: User Story 1 — Account Creation and Sign-In (Priority: P1) 🎯 MVP

**Goal**: Users register, sign in, sign out with secure sessions; WhatsApp-branded auth UI

**Independent Test**: Create two accounts, sign in/out; unauthenticated requests to protected routes return 401; each user sees only their session

### Tests for User Story 1 ⚠️ WRITE FIRST — MUST FAIL

- [X] T021 [P] [US1] Integration test register/login/logout/me in `backend/tests/integration/auth.integration.test.ts` (POST register 201, POST login 200, GET me 200, POST logout 204, invalid creds 401)
- [X] T022 [P] [US1] Integration test auth UI flows in `frontend/tests/integration/auth.integration.test.tsx` (sign-up form submits, sign-in form submits, error on bad credentials)

### Implementation for User Story 1

- [X] T023 [P] [US1] Implement JWT utilities and Redis session store in `backend/src/services/authService.ts` (bcrypt hash, jti allowlist, cookie helpers)
- [X] T024 [P] [US1] Implement auth middleware in `backend/src/middleware/auth.ts` (validate JWT + Redis session)
- [X] T025 [US1] Implement auth routes in `backend/src/routes/auth.ts` (register, login, logout, me) per `contracts/rest-api.yaml`
- [X] T026 [US1] Mount auth routes at `/api/v1/auth` in `backend/src/app.ts`
- [X] T027 [P] [US1] Create auth Zustand store in `frontend/src/stores/authStore.ts`
- [X] T028 [P] [US1] Create WhatsApp-branded `frontend/src/components/auth/SignUpForm.tsx` and `SignInForm.tsx` with `*.module.css` (green accents per FR-018)
- [X] T029 [US1] Create `frontend/src/pages/SignUpPage.tsx`, `SignInPage.tsx`, and protected route wrapper in `frontend/src/components/auth/ProtectedRoute.tsx`
- [X] T030 [US1] Wire auth routes in `frontend/src/App.tsx` (redirect signed-in users to chats, block unsigned from protected routes)

**Checkpoint**: US1 complete — `npm run test:integration` passes for auth; manual register/login via UI and curl works

---

## Phase 4: User Story 2 — One-to-One Text Messaging (Priority: P1)

**Goal**: Two users exchange text messages in a private conversation with history; Chat thread UI matches Figma `0:8257` on mobile

**Independent Test**: Two signed-in users send messages via API/WS; both see chronological history with sender identity and timestamp

### Tests for User Story 2 ⚠️ WRITE FIRST — MUST FAIL

- [X] T031 [P] [US2] Integration test message send/history in `backend/tests/integration/messages.integration.test.ts` (POST message 201, GET history chronological, empty content 400, non-participant 403)
- [X] T032 [P] [US2] Integration test WebSocket message send in `backend/tests/integration/websocket.integration.test.ts` (WS-INT-01 connect, WS-INT-03 message:send → message:new)
- [X] T033 [P] [US2] Integration test chat thread UI in `frontend/tests/integration/chat-thread.integration.test.tsx` (renders messages, compose input, send button, empty message blocked)

### Implementation for User Story 2

- [X] T034 [P] [US2] Create Conversation model in `backend/src/models/Conversation.ts` (sorted participantIds unique index, lastMessageAt, lastMessagePreview)
- [X] T035 [P] [US2] Create Message model in `backend/src/models/Message.ts` (conversationId, senderId, content, status, timestamps)
- [X] T036 [US2] Implement conversation service in `backend/src/services/conversationService.ts` (get-or-create pair, participant check)
- [X] T037 [US2] Implement message service in `backend/src/services/messageService.ts` (send, list history, update conversation preview)
- [X] T038 [US2] Implement conversation routes in `backend/src/routes/conversations.ts` (GET list stub, POST create/get-or-create) and message routes in `backend/src/routes/messages.ts` (GET history, POST send)
- [X] T039 [US2] Implement WebSocket gateway in `backend/src/ws/gateway.ts` and event handlers in `backend/src/ws/events.ts` per `contracts/websocket.md` (auth on connect, message:send, message:new)
- [X] T040 [US2] Attach WebSocket server to HTTP server in `backend/src/server.ts` at path `/ws`
- [X] T041 [P] [US2] Create WebSocket client hook in `frontend/src/hooks/useWebSocket.ts` and service in `frontend/src/services/ws.ts`
- [X] T042 [P] [US2] Create `frontend/src/components/chat/MessageBubble.tsx`, `MessageInput.tsx`, `ReadReceipt.tsx` with CSS Modules per Figma tokens
- [X] T043 [US2] Create `frontend/src/components/chat/ChatThread.tsx` and `frontend/src/pages/ChatPage.tsx` matching Figma Chat frame `0:8257` on mobile
- [X] T044 [US2] Create chat store in `frontend/src/stores/chatStore.ts` and wire send/receive to REST + WS

**Checkpoint**: US2 complete — two users can open a conversation and exchange text messages in real time with history

---

## Phase 5: User Story 3 — Conversation List and Navigation (Priority: P2)

**Goal**: Signed-in user sees conversation list ordered by recent activity; desktop split-pane layout

**Independent Test**: Multiple conversations sort correctly on new message; selecting opens thread; empty state shows search guidance; desktop shows list + thread side-by-side

### Tests for User Story 3 ⚠️ WRITE FIRST — MUST FAIL

- [X] T045 [P] [US3] Integration test conversation list in `backend/tests/integration/conversations.integration.test.ts` (GET list ordered by lastMessageAt desc, preview text, participant info)
- [X] T046 [P] [US3] Integration test chat list UI in `frontend/tests/integration/chat-list.integration.test.tsx` (renders rows with name/preview/date, empty state, click navigates to thread)

### Implementation for User Story 3

- [X] T047 [US3] Complete GET `/api/v1/conversations` in `backend/src/routes/conversations.ts` with ConversationListItem projection per `data-model.md`
- [X] T048 [US3] Emit `conversation:updated` WS event in `backend/src/ws/events.ts` when new message updates preview/order
- [X] T049 [P] [US3] Create `frontend/src/components/chat/ChatListItem.tsx` (74px row, avatar, preview, date, separator per Figma)
- [X] T050 [US3] Create `frontend/src/components/chat/ChatList.tsx` matching Figma Chats frame `0:8855` on mobile (omit tab bar, broadcast/group row per figma-design-system.mdc)
- [X] T051 [P] [US3] Create `frontend/src/components/layout/MobileShell.tsx` and `DesktopShell.tsx` (split-pane ≥768px per FR-019)
- [X] T052 [US3] Create `frontend/src/pages/ChatsPage.tsx` wiring list selection to active thread (desktop: simultaneous view; mobile: navigate to thread)
- [X] T053 [US3] Update `frontend/src/App.tsx` routes so post-login lands on ChatsPage with layout shells

**Checkpoint**: US3 complete — conversation list navigates to threads; desktop split-pane works

---

## Phase 6: User Story 4 — Find and Start a New Chat (Priority: P2)

**Goal**: Header search bar filters conversations AND surfaces new users to start chats

**Independent Test**: Search filters existing chats; unchatted users appear in results; selecting opens new or existing thread; self-chat prevented; no results shows empty message

### Tests for User Story 4 ⚠️ WRITE FIRST — MUST FAIL

- [X] T054 [P] [US4] Integration test dual search in `backend/tests/integration/search.integration.test.ts` (GET /users/search?q= filters conversations + finds users, excludes self, no duplicate entries, unknown user empty)
- [X] T055 [P] [US4] Integration test search UI in `frontend/tests/integration/search.integration.test.tsx` (searchbox in header, filters list, shows new users section, select opens thread)

### Implementation for User Story 4

- [X] T056 [US4] Implement search service in `backend/src/services/searchService.ts` (dual conversation filter + user discovery, dedupe rule from spec edge cases)
- [X] T057 [US4] Implement GET `/api/v1/users/search` in `backend/src/routes/users.ts` per `contracts/rest-api.yaml` SearchResponse schema
- [X] T058 [P] [US4] Create `frontend/src/components/ui/SearchBar.tsx` with CSS Module (always-visible in Chats header)
- [X] T059 [US4] Integrate SearchBar into `frontend/src/components/chat/ChatList.tsx` header replacing Figma Edit/compose area
- [X] T060 [US4] Wire search results in `frontend/src/stores/chatStore.ts` and `ChatsPage.tsx` (select user → create/open conversation → open thread)

**Checkpoint**: US4 complete — search bar dual behavior works end-to-end

---

## Phase 7: User Story 5 — Message Delivery and Read Status (Priority: P3)

**Goal**: Senders see delivered/read indicators; recipients receive messages without manual refresh

**Independent Test**: Sender sees delivered after recipient receives; sender sees read after recipient opens thread; offline user sees messages on next sign-in

### Tests for User Story 5 ⚠️ WRITE FIRST — MUST FAIL

- [ ] T061 [P] [US5] Integration test delivery/read WS flow in `backend/tests/integration/websocket.integration.test.ts` (WS-INT-04 delivered, WS-INT-05 read, message status transitions)
- [ ] T062 [P] [US5] Integration test read receipt API in `backend/tests/integration/messages.integration.test.ts` (POST /conversations/:id/read 204, updates message status)
- [ ] T063 [P] [US5] Integration test read receipt UI in `frontend/tests/integration/read-receipt.integration.test.tsx` (delivery/read indicators update on WS events)

### Implementation for User Story 5

- [ ] T064 [US5] Implement message status transitions in `backend/src/services/messageService.ts` (sent → delivered → read)
- [ ] T065 [US5] Handle `message:delivered`, `conversation:read` WS events in `backend/src/ws/events.ts`; emit `message:status` to sender
- [ ] T066 [US5] Implement POST `/api/v1/conversations/:id/read` in `backend/src/routes/messages.ts`
- [ ] T067 [US5] Register Redis online presence on WS connect/disconnect in `backend/src/ws/gateway.ts` (optional `user:presence` events)
- [ ] T068 [US5] Update `frontend/src/hooks/useWebSocket.ts` to handle `message:status` and `conversation:updated` events
- [ ] T069 [US5] Update `frontend/src/components/chat/MessageBubble.tsx` and `ReadReceipt.tsx` to show delivered/read states per Figma blue checkmarks
- [ ] T070 [US5] Trigger read receipt when `ChatThread.tsx` mounts/opens conversation via REST + WS

**Checkpoint**: US5 complete — delivery and read indicators work in real time

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Production readiness, documentation, and validation

- [ ] T071 [P] Add production `frontend/nginx.conf` and multi-stage build targets in `frontend/Dockerfile`
- [ ] T072 [P] Add API input validation schemas in `backend/src/utils/validators.ts` using zod for all REST and WS payloads
- [ ] T073 [P] Create shared UI primitives in `frontend/src/components/ui/Avatar.tsx`, `Divider.tsx`, `IconButton.tsx` and icons in `frontend/src/components/ui/icons/`
- [ ] T074 Download and persist Figma assets to `frontend/public/assets/figma/` per figma-design-system.mdc (no expiring MCP URLs in code)
- [ ] T075 [P] Add structured logging for auth, message, and WS events in backend services using pino
- [ ] T076 Run all quickstart validation scenarios from `specs/001-whatsapp-clone/quickstart.md` and document results in `README.md`
- [ ] T077 [P] Verify mobile Figma alignment for Chats (`0:8855`) and Chat (`0:8257`) at 375px; note gaps in `specs/001-whatsapp-clone/checklists/requirements.md` if any
- [ ] T078 Final `docker compose up --build` smoke test — register two users, search, chat, verify WS delivery/read

---

## Dependencies & Execution Order

### Phase Dependencies

| Phase | Depends On | Blocks |
|-------|------------|--------|
| 1 Setup | — | Phase 2 |
| 2 Foundational | Phase 1 | All user stories |
| 3 US1 Auth | Phase 2 | US2–US5 (auth required) |
| 4 US2 Messaging | US1 | US3–US5 (needs messages) |
| 5 US3 Conv List | US2 | US4–US5 (needs list UI) |
| 6 US4 Search | US3 | — |
| 7 US5 Delivery/Read | US2 | — (extends WS from US2) |
| 8 Polish | All desired stories | — |

### User Story Dependencies

| Story | Depends On | Can Parallel With |
|-------|------------|-------------------|
| US1 | Foundational | — |
| US2 | US1 | — |
| US3 | US2 | — |
| US4 | US3 | US5 (after US2) |
| US5 | US2 | US4 (after US2) |

### Within Each User Story (TDD)

1. Integration tests FIRST → confirm RED
2. Backend models/services/routes
3. WebSocket handlers (if applicable)
4. Frontend components/pages
5. Confirm GREEN — all story tests pass

### Parallel Opportunities

**Phase 1**: T003, T004, T005, T006, T008 in parallel after T001–T002

**Phase 2**: T009–T017 in parallel; T018 after T014; T019–T020 parallel

**Per story**: All test tasks marked [P] in parallel; backend models marked [P] in parallel; frontend components marked [P] where different files

**Cross-story**: US4 and US5 can run in parallel once US2+US3 complete (different files)

---

## Parallel Example: User Story 1

```bash
# Step 1 — Write failing tests in parallel:
T021: backend/tests/integration/auth.integration.test.ts
T022: frontend/tests/integration/auth.integration.test.tsx

# Step 2 — Backend + frontend impl in parallel where marked [P]:
T023: backend/src/services/authService.ts
T027: frontend/src/stores/authStore.ts
T028: frontend/src/components/auth/SignUpForm.tsx + SignInForm.tsx
```

---

## Parallel Example: User Story 2

```bash
# Failing tests:
T031: backend/tests/integration/messages.integration.test.ts
T032: backend/tests/integration/websocket.integration.test.ts
T033: frontend/tests/integration/chat-thread.integration.test.tsx

# Models in parallel:
T034: backend/src/models/Conversation.ts
T035: backend/src/models/Message.ts
T041: frontend/src/hooks/useWebSocket.ts
T042: frontend/src/components/chat/MessageBubble.tsx + MessageInput.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T008)
2. Complete Phase 2: Foundational (T009–T020)
3. Complete Phase 3: US1 Auth (T021–T030)
4. **STOP and VALIDATE**: Auth integration tests green; register/login via UI
5. Demo: two accounts can be created

### Incremental Delivery

| Increment | Phases | Value Delivered |
|-----------|--------|-----------------|
| MVP | 1–3 (US1) | Secure auth |
| Alpha | +4 (US2) | Real-time messaging |
| Beta | +5–6 (US3–US4) | Full chat UX with search |
| Release | +7–8 (US5 + Polish) | Delivery/read + production ready |

### Suggested MVP Scope

**Minimum**: Phases 1–3 (US1 Auth) — 30 tasks (T001–T030)

**Core product**: Phases 1–5 (through US3) — messaging with conversation list

**Full feature**: All phases T001–T078

---

## Notes

- [P] tasks = different files, no incomplete-task dependencies
- Every user story starts with failing integration tests (TDD)
- Do not mark a task complete if its story's integration tests fail
- Follow `.cursor/rules/figma-design-system.mdc` for all UI tasks
- Commit after each task or logical group
- US2 and US1 are both P1 — US2 follows US1 because messaging requires authentication
