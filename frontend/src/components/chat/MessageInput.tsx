import { useState, type FormEvent, type KeyboardEvent } from "react";
import styles from "./Chat.module.css";

interface MessageInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [value, setValue] = useState("");

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setValue("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form className={styles.inputBar} onSubmit={handleSubmit}>
      <textarea
        className={styles.input}
        rows={1}
        placeholder="Type a message"
        aria-label="Message"
        value={value}
        disabled={disabled}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <button className={styles.sendButton} type="submit" disabled={disabled} aria-label="Send">
        Send
      </button>
    </form>
  );
}
