import { useMemo, useState } from "react";
import type { ConversationListItem } from "../../stores/chatStore";
import type { User } from "../../stores/authStore";
import { ChatListItem } from "./ChatListItem";
import { SearchBar } from "../ui/SearchBar";
import styles from "./ChatList.module.css";

interface ChatListProps {
  conversations: ConversationListItem[];
  onSelect: (conversationId: string) => void;
  activeConversationId?: string | null;
  /** Registered users with no existing conversation (US4 discovery). */
  users?: User[];
  onSelectUser?: (userId: string) => void;
  onSearchChange?: (query: string) => void;
}

export function ChatList({
  conversations,
  onSelect,
  activeConversationId,
  users = [],
  onSelectUser,
  onSearchChange,
}: ChatListProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.participant.displayName.toLowerCase().includes(q) ||
        c.participant.identifier.toLowerCase().includes(q)
    );
  }, [conversations, query]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    onSearchChange?.(value);
  };

  const hasQuery = query.trim().length > 0;
  const showEmptyState = conversations.length === 0 && users.length === 0;
  const noMatches = hasQuery && filtered.length === 0 && users.length === 0;

  return (
    <div className={styles.list}>
      <header className={styles.header}>
        <h1 className={styles.title}>Chats</h1>
        <SearchBar value={query} onChange={handleQueryChange} />
      </header>

      <div className={styles.rows}>
        {filtered.map((conversation) => (
          <ChatListItem
            key={conversation.id}
            conversation={conversation}
            active={conversation.id === activeConversationId}
            onSelect={onSelect}
          />
        ))}

        {users.length > 0 ? (
          <>
            <div className={styles.sectionLabel}>Other people</div>
            {users.map((user) => (
              <button
                key={user.id}
                type="button"
                className={styles.row}
                onClick={() => onSelectUser?.(user.id)}
              >
                <div className={styles.avatar} aria-hidden>
                  {user.displayName?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div className={styles.rowBody}>
                  <div className={styles.rowTop}>
                    <span className={styles.name}>{user.displayName}</span>
                  </div>
                  <div className={styles.preview}>@{user.identifier}</div>
                </div>
              </button>
            ))}
          </>
        ) : null}

        {showEmptyState ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No conversations yet</p>
            <p className={styles.emptyHint}>
              Use the search bar above to find people and start a new chat.
            </p>
          </div>
        ) : null}

        {noMatches ? (
          <div className={styles.empty}>
            <p className={styles.emptyHint}>No chats or people match your search.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
