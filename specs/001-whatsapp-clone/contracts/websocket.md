# WebSocket Contract

**Endpoint**: `ws://localhost:3000/ws` (production: `wss://{host}/ws`)  
**Protocol**: JSON text frames  
**Auth**: Pass JWT as query param `?token={accessToken}` on connect, or send `auth` event as first frame.

---

## Connection Lifecycle

1. Client opens WebSocket with valid JWT.
2. Server validates token + Redis session allowlist.
3. Server registers connection in Redis (`online:{userId}`).
4. Server sends `connected` event.
5. On disconnect, server removes connection from Redis.

**Close codes**:
| Code | Reason |
|------|--------|
| 4001 | Unauthorized / invalid token |
| 4002 | Session revoked |

---

## Client → Server Events

### `auth` (optional if token in query)

```json
{ "type": "auth", "payload": { "token": "<jwt>" } }
```

### `message:send`

Send a message in an open conversation. Server persists to MongoDB and relays.

```json
{
  "type": "message:send",
  "payload": {
    "conversationId": "664f1a2b3c4d5e6f7a8b9c0d",
    "content": "Hello!"
  }
}
```

**Validation**: Same rules as REST `POST /conversations/{id}/messages`.

### `message:delivered`

Recipient acknowledges receipt (client received `message:new`).

```json
{
  "type": "message:delivered",
  "payload": {
    "messageId": "664f1a2b3c4d5e6f7a8b9c0e"
  }
}
```

### `conversation:read`

Recipient opened conversation; mark unread messages as read.

```json
{
  "type": "conversation:read",
  "payload": {
    "conversationId": "664f1a2b3c4d5e6f7a8b9c0d"
  }
}
```

### `ping`

```json
{ "type": "ping" }
```

---

## Server → Client Events

### `connected`

```json
{
  "type": "connected",
  "payload": {
    "userId": "664f1a2b3c4d5e6f7a8b9c0a"
  }
}
```

### `message:new`

New message for recipient (and echo to sender for multi-device consistency).

```json
{
  "type": "message:new",
  "payload": {
    "id": "664f1a2b3c4d5e6f7a8b9c0e",
    "conversationId": "664f1a2b3c4d5e6f7a8b9c0d",
    "senderId": "664f1a2b3c4d5e6f7a8b9c0a",
    "content": "Hello!",
    "status": "sent",
    "createdAt": "2026-06-14T10:10:00.000Z"
  }
}
```

### `message:status`

Delivery or read status update for sender.

```json
{
  "type": "message:status",
  "payload": {
    "messageId": "664f1a2b3c4d5e6f7a8b9c0e",
    "conversationId": "664f1a2b3c4d5e6f7a8b9c0d",
    "status": "delivered",
    "deliveredAt": "2026-06-14T10:10:01.000Z"
  }
}
```

```json
{
  "type": "message:status",
  "payload": {
    "messageId": "664f1a2b3c4d5e6f7a8b9c0e",
    "conversationId": "664f1a2b3c4d5e6f7a8b9c0d",
    "status": "read",
    "readAt": "2026-06-14T10:12:00.000Z"
  }
}
```

### `conversation:updated`

List reorder / preview update for both participants.

```json
{
  "type": "conversation:updated",
  "payload": {
    "id": "664f1a2b3c4d5e6f7a8b9c0d",
    "lastMessagePreview": "Hello!",
    "lastMessageAt": "2026-06-14T10:10:00.000Z"
  }
}
```

### `user:presence`

Optional online/offline broadcast to conversation partners.

```json
{
  "type": "user:presence",
  "payload": {
    "userId": "664f1a2b3c4d5e6f7a8b9c0b",
    "online": true
  }
}
```

### `error`

```json
{
  "type": "error",
  "payload": {
    "code": "VALIDATION_ERROR",
    "message": "Message content cannot be empty"
  }
}
```

### `pong`

```json
{ "type": "pong" }
```

---

## Integration Test Scenarios (TDD)

Write these tests **before** implementation:

1. **WS-INT-01**: Authenticated user connects → receives `connected`.
2. **WS-INT-02**: Unauthenticated connect → closed with 4001.
3. **WS-INT-03**: User A sends `message:send` → User B receives `message:new` within 2s.
4. **WS-INT-04**: User B sends `message:delivered` → User A receives `message:status` delivered.
5. **WS-INT-05**: User B sends `conversation:read` → User A receives `message:status` read.
6. **WS-INT-06**: Offline user on reconnect receives pending messages via REST history + live `message:new` for new ones.
