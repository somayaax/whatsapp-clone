import { useEffect, useRef } from "react";
import { createChatSocket, type ServerEvent } from "../services/ws";
import { useChatStore, type Message } from "../stores/chatStore";
import { useAuthStore } from "../stores/authStore";

interface ConversationUpdatePayload {
  id: string;
  lastMessagePreview: string | null;
  lastMessageAt: string;
}

/** Maintains a live chat WebSocket while the user is authenticated. */
export function useWebSocket(): void {
  const status = useAuthStore((s) => s.status);
  const receiveMessage = useChatStore((s) => s.receiveMessage);
  const applyConversationUpdate = useChatStore((s) => s.applyConversationUpdate);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (status !== "authenticated") return;

    let closed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

    const connect = () => {
      const ws = createChatSocket({
        onEvent: (event: ServerEvent) => {
          if (event.type === "message:new") {
            receiveMessage(event.payload as Message);
          } else if (event.type === "conversation:updated") {
            applyConversationUpdate(event.payload as ConversationUpdatePayload);
          }
        },
        onClose: () => {
          if (!closed) {
            reconnectTimer = setTimeout(connect, 2000);
          }
        },
      });
      wsRef.current = ws;
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [status, receiveMessage, applyConversationUpdate]);
}
