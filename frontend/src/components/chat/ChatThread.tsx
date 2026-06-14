import { useEffect, useRef } from "react";
import type { Message } from "../../stores/chatStore";
import type { User } from "../../stores/authStore";
import { MessageBubble } from "./MessageBubble";
import { MessageInput } from "./MessageInput";
import styles from "./Chat.module.css";

interface ChatThreadProps {
  messages: Message[];
  currentUserId: string;
  participant?: Pick<User, "id" | "identifier" | "displayName"> | null;
  onSend: (content: string) => void;
  onBack?: () => void;
}

export function ChatThread({ messages, currentUserId, participant, onSend, onBack }: ChatThreadProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [messages.length]);

  return (
    <section className={styles.thread}>
      <header className={styles.threadHeader}>
        {onBack ? (
          <button className={styles.backButton} onClick={onBack} aria-label="Back">
            ‹
          </button>
        ) : null}
        <div className={styles.threadAvatar} aria-hidden>
          {participant?.displayName?.[0]?.toUpperCase() ?? "?"}
        </div>
        <div className={styles.threadTitle}>{participant?.displayName ?? "Chat"}</div>
      </header>

      <div className={styles.messages}>
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.senderId === currentUserId}
          />
        ))}
        <div ref={endRef} />
      </div>

      <MessageInput onSend={onSend} />
    </section>
  );
}
