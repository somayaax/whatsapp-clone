import type { MessageStatus } from "../../stores/chatStore";
import styles from "./Chat.module.css";

interface ReadReceiptProps {
  status: MessageStatus;
}

/** Single tick = sent, double tick = delivered, blue double tick = read. */
export function ReadReceipt({ status }: ReadReceiptProps) {
  const isRead = status === "read";
  const isDouble = status === "delivered" || status === "read";

  return (
    <span
      className={`${styles.receipt} ${isRead ? styles.receiptRead : ""}`}
      aria-label={`message ${status}`}
      role="img"
    >
      {isDouble ? "✓✓" : "✓"}
    </span>
  );
}
