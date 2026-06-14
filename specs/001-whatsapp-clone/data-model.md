# Data Model: Mini WhatsApp Clone

**Date**: 2026-06-14  
**Plan**: [plan.md](./plan.md)

## Entity Relationship Overview

```text
User 1──* Conversation *──1 User
              │
              └──* Message
```

Each `Conversation` has exactly two participants (one-to-one). Messages belong to one conversation.

---

## User

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `_id` | ObjectId | PK | MongoDB default |
| `identifier` | string | required, unique, 3–32 chars, `^[a-zA-Z0-9_]+$` | Username handle (FR-003) |
| `displayName` | string | required, 1–64 chars | Shown in chat list |
| `passwordHash` | string | required | bcrypt; never exposed via API |
| `createdAt` | Date | required | |
| `updatedAt` | Date | required | |

**Indexes**: `{ identifier: 1 }` unique; text index on `displayName` + `identifier` for search.

**State**: No explicit lifecycle beyond active account. Account deletion out of v1 scope except edge-case note in spec.

---

## Conversation

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `_id` | ObjectId | PK | |
| `participantIds` | ObjectId[2] | required, sorted ascending | Canonical pair key; unique compound |
| `lastMessageAt` | Date | required | Drives list ordering (FR-007) |
| `lastMessagePreview` | string | optional, max 120 chars | Denormalized for list performance |
| `createdAt` | Date | required | |

**Uniqueness rule**: `participantIds` stored as `[min(userA, userB), max(userA, userB)]` to prevent duplicate threads (edge case: simultaneous chat start).

**Indexes**:
- `{ participantIds: 1 }` unique
- `{ participantIds: 1, lastMessageAt: -1 }` for per-user list queries

**Query pattern**: Find conversations where `participantIds` contains `currentUserId`, sort by `lastMessageAt` desc.

---

## Message

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `_id` | ObjectId | PK | |
| `conversationId` | ObjectId | required, FK → Conversation | |
| `senderId` | ObjectId | required, FK → User | |
| `content` | string | required, 1–4000 chars, trimmed non-empty | Text only v1 (FR-013) |
| `status` | enum | `sent` \| `delivered` \| `read` | FR-011, FR-012 |
| `createdAt` | Date | required | Immutable timestamp (FR-006) |
| `deliveredAt` | Date | optional | Set on delivery ACK |
| `readAt` | Date | optional | Set when recipient views thread |

**Status transitions**:
```text
sent → delivered (recipient socket receives message:new)
delivered → read (recipient opens conversation / sends read receipt)
```

**Indexes**: `{ conversationId: 1, createdAt: 1 }` for chronological history.

**Authorization**: Only participants of parent conversation may read/write.

---

## Redis (Ephemeral — Not MongoDB)

| Key Pattern | Type | Purpose |
|-------------|------|---------|
| `session:{jti}` | string | JWT session allowlist; deleted on logout |
| `online:{userId}` | SET | Active WebSocket connection IDs |
| `conn:{connectionId}` | HASH | `{ userId, connectedAt }` reverse lookup |

---

## API Projection Types (No Password)

### UserPublic
```typescript
{ id: string; identifier: string; displayName: string; online?: boolean }
```

### ConversationListItem
```typescript
{
  id: string;
  participant: UserPublic;
  lastMessagePreview: string | null;
  lastMessageAt: string; // ISO-8601
  unreadCount?: number;  // optional v1 enhancement
}
```

### MessageDTO
```typescript
{
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  status: 'sent' | 'delivered' | 'read';
  createdAt: string;
  deliveredAt?: string;
  readAt?: string;
}
```

### SearchResult
```typescript
{
  conversations: ConversationListItem[];  // filtered existing
  users: UserPublic[];                    // new-chat candidates (no existing conv)
}
```

---

## Validation Rules Summary

| Rule | Source |
|------|--------|
| Unique identifier | FR-003 |
| No self-conversation | FR-009 |
| Participant-only access | FR-015 |
| Non-empty message content | FR-013 |
| Max 4000 chars | Edge case / research |
| Single conversation per user pair | Edge case |
