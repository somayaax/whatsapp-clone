import type { Message } from "../../stores/chatStore";
import { ReadReceipt } from "./ReadReceipt";
import styles from "./Chat.module.css";

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  return (
    <div className={`${styles.bubbleRow} ${isOwn ? styles.bubbleRowOwn : ""}`}>
      <div className={`${styles.bubble} ${isOwn ? styles.bubbleOwn : styles.bubbleOther}`}>
        <span className={styles.bubbleText}>{message.content}</span>
        <span className={styles.bubbleMeta}>
          <span className={styles.bubbleTime}>{formatTime(message.createdAt)}</span>
          {isOwn ? <ReadReceipt status={message.status} /> : null}
        </span>
      </div>
    </div>
  );
}
