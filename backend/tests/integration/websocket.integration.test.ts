import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { createServer, type Server } from "node:http";
import { AddressInfo } from "node:net";
import WebSocket from "ws";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { attachWebSocketServer } from "../../src/ws/gateway.js";

const app = createApp();
let server: Server;
let port: number;

beforeAll(async () => {
  server = createServer(app);
  attachWebSocketServer(server);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  port = (server.address() as AddressInfo).port;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

function tokenFromSetCookie(setCookie: string[]): string {
  const cookie = setCookie.find((c) => c.startsWith("accessToken="));
  if (!cookie) throw new Error("no accessToken cookie");
  return cookie.split(";")[0].split("=")[1];
}

async function registerUser(identifier: string) {
  const res = await request(app)
    .post("/api/v1/auth/register")
    .send({ identifier, displayName: identifier, password: "password123" });
  return {
    userId: res.body.user.id as string,
    token: tokenFromSetCookie(res.headers["set-cookie"] as unknown as string[]),
    cookie: (res.headers["set-cookie"] as unknown as string[]).join("; "),
  };
}

function connect(token?: string): WebSocket {
  const url = token
    ? `ws://127.0.0.1:${port}/ws?token=${token}`
    : `ws://127.0.0.1:${port}/ws`;
  return new WebSocket(url);
}

function nextMessage(ws: WebSocket, type?: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout waiting for ${type ?? "message"}`)), 4000);
    function onMessage(raw: WebSocket.RawData) {
      const data = JSON.parse(raw.toString());
      if (!type || data.type === type) {
        clearTimeout(timer);
        ws.off("message", onMessage);
        resolve(data);
      }
    }
    ws.on("message", onMessage);
  });
}

describe("WebSocket gateway", () => {
  it("WS-INT-01: authenticated user connects and receives 'connected'", async () => {
    const alice = await registerUser("wsalice1");
    const ws = connect(alice.token);
    const msg = await nextMessage(ws, "connected");
    expect(msg.payload.userId).toBe(alice.userId);
    ws.close();
  });

  it("WS-INT-02: unauthenticated connect is closed with 4001", async () => {
    const ws = connect();
    const code = await new Promise<number>((resolve) => {
      ws.on("close", (c) => resolve(c));
    });
    expect(code).toBe(4001);
  });

  it("WS-INT-03: message:send relays message:new to the other participant", async () => {
    const alice = await registerUser("wsalice3");
    const bob = await registerUser("wsbob3");

    const convRes = await request(app)
      .post("/api/v1/conversations")
      .set("Cookie", alice.cookie)
      .send({ participantId: bob.userId });
    const conversationId = convRes.body.id as string;

    const aliceWs = connect(alice.token);
    const bobWs = connect(bob.token);
    await Promise.all([nextMessage(aliceWs, "connected"), nextMessage(bobWs, "connected")]);

    const incoming = nextMessage(bobWs, "message:new");
    aliceWs.send(
      JSON.stringify({
        type: "message:send",
        payload: { conversationId, content: "Hello over WS" },
      })
    );

    const msg = await incoming;
    expect(msg.payload.content).toBe("Hello over WS");
    expect(msg.payload.senderId).toBe(alice.userId);
    expect(msg.payload.conversationId).toBe(conversationId);

    aliceWs.close();
    bobWs.close();
  });
});
