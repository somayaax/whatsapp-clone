import type { Server } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { verifyAccessToken } from "../services/authService.js";
import { handleClientEvent } from "./events.js";
import { logger } from "../utils/logger.js";

const AUTH_GRACE_MS = 1000;

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    out[key] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

/** userId -> set of live sockets (a user may have multiple devices/tabs). */
const connections = new Map<string, Set<WebSocket>>();

function register(userId: string, ws: WebSocket): void {
  let set = connections.get(userId);
  if (!set) {
    set = new Set();
    connections.set(userId, set);
  }
  set.add(ws);
}

function unregister(userId: string, ws: WebSocket): void {
  const set = connections.get(userId);
  if (!set) return;
  set.delete(ws);
  if (set.size === 0) {
    connections.delete(userId);
  }
}

/** Send a JSON-serialisable payload to every live socket of a user. */
export function emitToUser(userId: string, payload: unknown): void {
  const set = connections.get(userId);
  if (!set) return;
  const data = JSON.stringify(payload);
  for (const ws of set) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(data);
    }
  }
}

export function isUserOnline(userId: string): boolean {
  return connections.has(userId);
}

function bindAuthenticated(ws: WebSocket, userId: string): void {
  register(userId, ws);
  ws.send(JSON.stringify({ type: "connected", payload: { userId } }));
  ws.on("message", (raw) => {
    void handleClientEvent(ws, userId, raw.toString());
  });
  ws.on("close", () => unregister(userId, ws));
}

export function attachWebSocketServer(server: Server): WebSocketServer {
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", async (ws, req) => {
    const url = new URL(req.url ?? "", "http://localhost");
    const queryToken = url.searchParams.get("token") ?? undefined;
    const cookieToken = parseCookies(req.headers.cookie)["accessToken"];
    const token = queryToken ?? cookieToken;

    if (token) {
      const payload = await verifyAccessToken(token);
      if (payload) {
        bindAuthenticated(ws, payload.sub);
        return;
      }
      ws.close(4001, "Unauthorized");
      return;
    }

    // No query token: allow a short window for an `auth` frame.
    const timer = setTimeout(() => ws.close(4001, "Unauthorized"), AUTH_GRACE_MS);

    ws.once("message", async (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.type === "auth" && typeof msg.payload?.token === "string") {
          const payload = await verifyAccessToken(msg.payload.token);
          if (payload) {
            clearTimeout(timer);
            bindAuthenticated(ws, payload.sub);
            return;
          }
        }
      } catch {
        /* fall through to close */
      }
      clearTimeout(timer);
      ws.close(4001, "Unauthorized");
    });
  });

  wss.on("error", (err) => logger.error({ err }, "WebSocket server error"));
  return wss;
}
