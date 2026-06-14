# Feature Specification: Mini WhatsApp Clone

**Feature Branch**: `001-whatsapp-clone`

**Created**: 2026-06-14

**Status**: Draft

**Input**: User description: "I want to create a mini whatsapp clone"

## Clarifications

### Session 2026-06-14

- Q: How should the Figma design guide feature scope? → A: Implement Chats list + Chat thread from Figma only; skip all other tabs/screens.
- Q: What layout and form factor should Chats and Chat thread use on web? → A: Responsive — Figma layout on mobile; simplified wider layout on desktop.
- Q: How should users start a new chat without the Figma Add Modal? → A: Search bar embedded in the Chats list header (always visible).
- Q: What should the header search bar do when the user types? → A: Dual behavior — filter existing conversations AND show matching registered users to start new chats.
- Q: How should sign-in and sign-up screens be styled? → A: WhatsApp-branded styling (green accents, familiar look) without using the Figma Authorization layout.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Account Creation and Sign-In (Priority: P1)

A new user creates an account with a display name and unique identifier, then signs in to access the messaging application. Returning users sign in with their credentials to resume conversations. Sign-in and sign-up screens use WhatsApp-branded styling (green accents, familiar typography) without replicating the Figma Authorization frame.

**Why this priority**: Identity is the foundation of messaging. Without accounts, users cannot send or receive messages reliably or maintain conversation history.

**Independent Test**: Can be fully tested by creating two accounts, signing in and out, and verifying each user sees only their own session and profile.

**Acceptance Scenarios**:

1. **Given** a visitor on the sign-up screen, **When** they provide a valid display name, unique identifier, and password, **Then** an account is created and they are signed in.
2. **Given** a registered user, **When** they sign in with correct credentials, **Then** they are taken to their conversation list.
3. **Given** a registered user, **When** they sign in with incorrect credentials, **Then** they see a clear error and remain unsigned in.
4. **Given** a signed-in user, **When** they sign out, **Then** their session ends and they cannot access conversations until signing in again.

---

### User Story 2 - One-to-One Text Messaging (Priority: P1)

A signed-in user selects another registered user and exchanges text messages in a private conversation. Messages appear in chronological order and are visible to both participants. The conversation thread screen follows the visual design of the **WhatsApp Chat** screen in the approved Figma reference.

**Why this priority**: Real-time private messaging is the core value proposition of a WhatsApp-style application.

**Independent Test**: Can be fully tested by two signed-in users exchanging messages and confirming both see the same conversation content in order.

**Acceptance Scenarios**:

1. **Given** two registered users, **When** User A sends a text message to User B, **Then** User B sees the message in their conversation with User A.
2. **Given** an open conversation, **When** a user sends a message, **Then** the message appears in the conversation thread with a visible timestamp.
3. **Given** a conversation with prior messages, **When** either user opens the conversation, **Then** the full message history for that pair is displayed.
4. **Given** a user composing a message, **When** they submit an empty or whitespace-only message, **Then** the message is not sent and the user receives clear feedback.

---

### User Story 3 - Conversation List and Navigation (Priority: P2)

A signed-in user sees a list of all their active one-to-one conversations, ordered by most recent activity. They can open any conversation from this list and return to it later. The conversation list screen follows the visual design of the **WhatsApp Chats** screen in the approved Figma reference and includes an always-visible search bar in the header for finding contacts and starting new chats.

**Why this priority**: Users need a familiar inbox-style view to find and resume chats without searching for contacts each time.

**Independent Test**: Can be fully tested by creating multiple conversations, sending messages in different threads, and verifying the list order and navigation behavior.

**Acceptance Scenarios**:

1. **Given** a signed-in user with at least one conversation, **When** they open the app, **Then** they see a list of conversations showing the other participant and the latest message preview.
2. **Given** multiple conversations, **When** a new message arrives in one thread, **Then** that conversation moves to the top of the list.
3. **Given** the conversation list, **When** the user selects a conversation, **Then** they are taken to the full message thread for that contact.
4. **Given** a user with no conversations yet, **When** they open the app, **Then** they see an empty state with guidance to use the header search bar to find a contact.
5. **Given** a signed-in user on a desktop-width browser, **When** they view the messaging area, **Then** they see a simplified wider layout with conversation list and active chat accessible without leaving the main messaging view.
6. **Given** a signed-in user with multiple conversations, **When** they type in the header search bar, **Then** the conversation list filters to show only matching existing conversations.

---

### User Story 4 - Find and Start a New Chat (Priority: P2)

A signed-in user uses the always-visible search bar in the Chats list header to filter existing conversations and find other registered users by display name or unique identifier, then starts a new one-to-one conversation with a selected contact.

**Why this priority**: Users must be able to discover and initiate conversations with others; this completes the basic messaging loop beyond replying to existing chats.

**Independent Test**: Can be fully tested by searching for a known user, starting a chat, and sending the first message without any prior conversation history.

**Acceptance Scenarios**:

1. **Given** a signed-in user on the Chats list, **When** they type in the header search bar, **Then** existing conversations matching the query are shown and matching registered users without an existing conversation are also shown (excluding themselves).
2. **Given** search results include a user without an existing conversation, **When** the user selects that contact, **Then** a new conversation opens ready for messaging.
3. **Given** search results include an existing conversation, **When** the user selects it, **Then** the existing conversation opens.
4. **Given** a user with no matching conversations or users, **When** they search, **Then** they see a clear empty-result message.
5. **Given** a signed-in user, **When** they attempt to start a chat with themselves, **Then** the action is prevented.

---

### User Story 5 - Message Delivery and Read Status (Priority: P3)

When a user sends a message, they receive feedback on whether it was delivered and whether the recipient has seen it. Recipients see new messages without manually refreshing the conversation.

**Why this priority**: Delivery and read awareness are signature WhatsApp behaviors that improve trust and responsiveness, but the app remains usable without them for an initial release.

**Independent Test**: Can be fully tested by two users in an active conversation and observing delivery indicators update when the recipient receives and opens the message.

**Acceptance Scenarios**:

1. **Given** a sent message, **When** the recipient's client receives it, **Then** the sender sees a delivered status indicator.
2. **Given** a delivered message, **When** the recipient opens the conversation containing that message, **Then** the sender sees a read status indicator.
3. **Given** a signed-in user viewing a conversation, **When** the other participant sends a new message, **Then** the new message appears in the thread without manual refresh.
4. **Given** a user who is offline, **When** messages are sent to them, **Then** those messages appear in the conversation when they next sign in.

---

### Edge Cases

- What happens when two users start a conversation with each other at the same time? The system maintains a single shared conversation thread for the pair.
- How does the system handle very long messages? Messages up to a reasonable length limit are accepted; beyond that, the user receives clear validation feedback.
- What happens when a user searches for a contact who does not exist? The system shows no matching conversations or users with a helpful message, without exposing whether an identifier is registered.
- What happens when a search matches both an existing conversation and the same user in the new-contact results? The user appears only in the filtered conversation list; duplicate entries are not shown.
- How does the system handle concurrent sessions for the same account on multiple devices? Messages remain consistent across sessions; the most recent sign-in behavior follows standard session rules documented in assumptions.
- What happens when a recipient deletes their account? Their conversations are no longer reachable for new messages; existing conversation history handling follows the documented retention assumption.
- How does the system behave under slow or interrupted connectivity? Unsent messages remain in the compose area with retry guidance; received messages are not lost once accepted by the system.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow new users to register with a display name, unique identifier, and password.
- **FR-002**: System MUST allow registered users to sign in and sign out securely.
- **FR-003**: System MUST ensure each user's unique identifier is distinct across all accounts.
- **FR-004**: System MUST allow a signed-in user to send text messages to another registered user in a private one-to-one conversation.
- **FR-005**: System MUST persist message history per conversation and display messages in chronological order.
- **FR-006**: System MUST show each message with the sender identity and a timestamp.
- **FR-007**: System MUST provide a conversation list showing all of the user's one-to-one threads, ordered by most recent activity.
- **FR-008**: System MUST provide an always-visible search bar in the Chats list header that filters existing conversations by participant name or identifier and shows matching registered users who do not yet have a conversation with the searcher.
- **FR-009**: System MUST prevent users from starting a conversation with themselves.
- **FR-010**: System MUST deliver new messages to the recipient without requiring manual refresh of the conversation view.
- **FR-011**: System MUST indicate message delivery status to the sender once the recipient has received the message.
- **FR-012**: System MUST indicate message read status to the sender once the recipient has viewed the message in the conversation.
- **FR-013**: System MUST validate message content and reject empty or whitespace-only submissions.
- **FR-014**: System MUST present clear, user-friendly error messages for failed sign-in, not-found searches, and invalid input.
- **FR-015**: System MUST restrict conversation and message access to authenticated participants of that conversation only.
- **FR-016**: On viewports at or below mobile width, the conversation list screen MUST match the layout, visual hierarchy, and key UI elements of the **WhatsApp Chats** frame in the approved Figma design reference.
- **FR-017**: On viewports at or below mobile width, the one-to-one chat thread screen MUST match the layout, visual hierarchy, and key UI elements of the **WhatsApp Chat** frame in the approved Figma design reference.
- **FR-018**: Sign-in and sign-up screens MUST use WhatsApp-branded styling (green accents, familiar typography) and MUST NOT replicate the Figma Authorization frame layout. Contact search is integrated into the Chats list header search bar rather than a separate screen.
- **FR-019**: On desktop-width viewports, the application MUST present a simplified wider layout that shows the conversation list and active chat thread in a single messaging view without requiring full-screen page transitions between list and thread.

### Key Entities

- **User**: A registered person using the application; identified by a unique identifier, display name, and authentication credentials; may be online or offline.
- **Conversation**: A private one-to-one message thread between exactly two users; ordered by last activity; contains a reference to both participants.
- **Message**: A text unit sent within a conversation; attributes include sender, content, sent time, delivery status, and read status.
- **Contact Search Result**: A discoverable registered user returned from search; exposes enough information to start a conversation without revealing private data.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user can register, find another user, send a first message, and receive a reply in under 3 minutes without assistance.
- **SC-002**: 95% of sent messages appear in the recipient's conversation within 2 seconds under normal operating conditions.
- **SC-003**: 90% of test users can locate an existing conversation and send a follow-up message on their first attempt.
- **SC-004**: 100% of messages remain visible in conversation history after sign-out and subsequent sign-in for both participants.
- **SC-005**: Unauthenticated users cannot view or send messages in any conversation (verified through access attempts).
- **SC-006**: At least 80% of pilot users report the messaging experience feels "responsive and easy to follow" in a brief satisfaction survey.
- **SC-007**: On mobile-width viewports, a design review confirms at least 90% of identified visual elements on the Chats list and Chat thread screens are present and correctly placed relative to the approved Figma reference.
- **SC-008**: On desktop-width viewports, users can view the conversation list and an active chat thread simultaneously without full-screen navigation between those two views.

## Assumptions

- **Design reference**: [WhatsApp UI Screens (Community Figma)](https://www.figma.com/design/uXMllTR5rWxquc1mBqwksZ/WhatsApp-UI-Screens--Community-?node-id=0-8102). Only the **WhatsApp Chats** and **WhatsApp Chat** frames are in scope for Figma-aligned UI implementation.
- **Responsive layout**: On mobile-width viewports, Chats and Chat thread follow the approved Figma frames. On desktop-width viewports, a simplified wider layout is used; Figma pixel-matching is required only at mobile width.
- **Figma screens out of UI scope**: Authorization, Status, Calls, Settings, Add Modal, Contact Info, Camera, and all other frames/tabs in the Figma kit are not implemented; their navigation elements (e.g., Status/Calls tabs, bottom tab bar) are omitted from the application.
- The application targets web browsers as the primary client for the initial release; native mobile apps are out of scope.
- One-to-one text messaging is in scope; group chats, voice calls, video calls, and status/stories features are out of scope for this release.
- Media sharing (images, files, audio) is out of scope; only plain text messages are supported initially.
- **Contact search entry point**: Users find and start new chats via an always-visible search bar in the Chats list header; the Figma Add Modal is not used.
- **Search bar behavior**: The header search bar filters existing conversations and surfaces matching registered users for new chats in a single dual-purpose interaction.
- User discovery is limited to the header search bar within the application's registered user directory; importing phone contacts or external address books is out of scope.
- User identifiers are user-chosen handles (e.g., username-style), not verified phone numbers.
- **Auth screen styling**: Sign-in and sign-up use WhatsApp-branded visual styling; the Figma Authorization frame layout is not replicated.
- Password-based authentication is sufficient for the initial release; social login and multi-factor authentication are out of scope.
- Message history is retained for the lifetime of the account unless a future data policy specifies otherwise.
- The application is intended for demonstration and workshop use, not for regulated industries requiring end-to-end encryption compliance in v1.
- Concurrent use of the same account on multiple devices is supported at a basic level; advanced per-device session management is not required.
- Standard web application performance expectations apply: the interface remains usable on typical desktop and mobile browsers with stable internet connectivity.
