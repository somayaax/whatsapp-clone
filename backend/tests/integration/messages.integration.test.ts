import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../../src/app.js";

const app = createApp();

async function registerAgent(identifier: string) {
  const agent = request.agent(app);
  const res = await agent.post("/api/v1/auth/register").send({
    identifier,
    displayName: identifier[0].toUpperCase() + identifier.slice(1),
    password: "password123",
  });
  return { agent, userId: res.body.user.id as string };
}

describe("One-to-one messaging REST", () => {
  let alice: Awaited<ReturnType<typeof registerAgent>>;
  let bob: Awaited<ReturnType<typeof registerAgent>>;
  let conversationId: string;

  beforeEach(async () => {
    alice = await registerAgent("alice");
    bob = await registerAgent("bob");

    const res = await alice.agent
      .post("/api/v1/conversations")
      .send({ participantId: bob.userId });

    expect([200, 201]).toContain(res.status);
    conversationId = res.body.id;
    expect(conversationId).toBeDefined();
  });

  it("returns the same conversation for the reversed pair (no duplicates)", async () => {
    const res = await bob.agent
      .post("/api/v1/conversations")
      .send({ participantId: alice.userId });

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(conversationId);
  });

  it("rejects a conversation with self (400)", async () => {
    const res = await alice.agent
      .post("/api/v1/conversations")
      .send({ participantId: alice.userId });

    expect(res.status).toBe(400);
  });

  it("sends a message and returns 201 with status 'sent'", async () => {
    const res = await alice.agent
      .post(`/api/v1/conversations/${conversationId}/messages`)
      .send({ content: "Hello Bob!" });

    expect(res.status).toBe(201);
    expect(res.body.content).toBe("Hello Bob!");
    expect(res.body.senderId).toBe(alice.userId);
    expect(res.body.status).toBe("sent");
    expect(res.body.conversationId).toBe(conversationId);
    expect(res.body.createdAt).toBeDefined();
  });

  it("rejects empty message content (400)", async () => {
    const res = await alice.agent
      .post(`/api/v1/conversations/${conversationId}/messages`)
      .send({ content: "   " });

    expect(res.status).toBe(400);
  });

  it("returns history in chronological order for a participant", async () => {
    await alice.agent
      .post(`/api/v1/conversations/${conversationId}/messages`)
      .send({ content: "first" });
    await bob.agent
      .post(`/api/v1/conversations/${conversationId}/messages`)
      .send({ content: "second" });

    const res = await alice.agent.get(`/api/v1/conversations/${conversationId}/messages`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].content).toBe("first");
    expect(res.body[1].content).toBe("second");
  });

  it("forbids non-participants from reading history (403)", async () => {
    const carol = await registerAgent("carol");
    const res = await carol.agent.get(`/api/v1/conversations/${conversationId}/messages`);

    expect(res.status).toBe(403);
  });

  it("forbids non-participants from sending (403)", async () => {
    const carol = await registerAgent("carol");
    const res = await carol.agent
      .post(`/api/v1/conversations/${conversationId}/messages`)
      .send({ content: "intruder" });

    expect(res.status).toBe(403);
  });

  it("requires authentication (401)", async () => {
    const res = await request(app).get(`/api/v1/conversations/${conversationId}/messages`);
    expect(res.status).toBe(401);
  });
});
