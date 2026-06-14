import type { ConversationListItem } from "../../stores/chatStore";
import styles from "./ChatList.module.css";

interface ChatListItemProps {
  conversation: ConversationListItem;
  active?: boolean;
  onSelect: (conversationId: string) => void;
}

function formatListDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString([], { month: "numeric", day: "numeric" });
}

export function ChatListItem({ conversation, active, onSelect }: ChatListItemProps) {
  const { participant, lastMessagePreview, lastMessageAt } = conversation;

  return (
    <button
      type="button"
      className={`${styles.row} ${active ? styles.rowActive : ""}`}
      onClick={() => onSelect(conversation.id)}
    >
      <div className={styles.avatar} aria-hidden>
        {participant.displayName?.[0]?.toUpperCase() ?? "?"}
      </div>
      <div className={styles.rowBody}>
        <div className={styles.rowTop}>
          <span className={styles.name}>{participant.displayName}</span>
          <span className={styles.date}>{formatListDate(lastMessageAt)}</span>
        </div>
        <div className={styles.preview}>{lastMessagePreview ?? "Tap to start chatting"}</div>
      </div>
    </button>
  );
}
