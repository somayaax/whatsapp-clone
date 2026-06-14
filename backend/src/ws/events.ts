import type { WebSocket } from "ws";
import { sendMessage } from "../services/messageService.js";
import { HttpError } from "../middleware/errorHandler.js";
import { emitToUser } from "./gateway.js";
import { logger } from "../utils/logger.js";

interface ClientEvent {
  type: string;
  payload?: Record<string, unknown>;
}

function sendError(ws: WebSocket, code: string, message: string): void {
  ws.send(JSON.stringify({ type: "error", payload: { code, message } }));
}

/** Broadcast a newly-created message to both participants. */
export function broadcastNewMessage(
  participantIds: string[],
  message: {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    status: string;
    createdAt: string;
  }
): void {
  for (const pid of participantIds) {
    emitToUser(pid, { type: "message:new", payload: message });
    emitToUser(pid, {
      type: "conversation:updated",
      payload: {
        id: message.conversationId,
        lastMessagePreview: message.content,
        lastMessageAt: message.createdAt,
      },
    });
  }
}

export async function handleClientEvent(ws: WebSocket, userId: string, raw: string): Promise<void> {
  let event: ClientEvent;
  try {
    event = JSON.parse(raw) as ClientEvent;
  } catch {
    sendError(ws, "BAD_JSON", "Invalid JSON frame");
    return;
  }

  switch (event.type) {
    case "ping":
      ws.send(JSON.stringify({ type: "pong" }));
      return;

    case "message:send": {
      const conversationId = String(event.payload?.conversationId ?? "");
      const content = String(event.payload?.content ?? "");
      try {
        const { message, participantIds } = await sendMessage({
          conversationId,
          senderId: userId,
          content,
        });
        broadcastNewMessage(participantIds, message);
      } catch (err) {
        if (err instanceof HttpError) {
          sendError(ws, err.code, err.message);
        } else {
          logger.error({ err }, "message:send failed");
          sendError(ws, "INTERNAL_ERROR", "Failed to send message");
        }
      }
      return;
    }

    default:
      // Unhandled event types (delivered/read/presence) are added in later phases.
      return;
  }
}
