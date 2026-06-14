const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:3000/ws";

export interface ServerEvent<T = unknown> {
  type: string;
  payload: T;
}

export interface SocketHandlers {
  onEvent: (event: ServerEvent) => void;
  onOpen?: () => void;
  onClose?: () => void;
}

/**
 * Open a chat WebSocket. Authentication uses the httpOnly session cookie,
 * which the browser attaches to the handshake automatically (same-site).
 */
export function createChatSocket(handlers: SocketHandlers): WebSocket {
  const ws = new WebSocket(WS_URL);

  ws.onopen = () => handlers.onOpen?.();
  ws.onclose = () => handlers.onClose?.();
  ws.onmessage = (event) => {
    try {
      handlers.onEvent(JSON.parse(event.data) as ServerEvent);
    } catch {
      /* ignore malformed frames */
    }
  };

  return ws;
}

export const wsUrl = WS_URL;
