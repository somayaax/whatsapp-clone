import { describe, it, expect } from "vitest";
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

async function createConversation(agent: ReturnType<typeof request.agent>, participantId: string) {
  const res = await agent.post("/api/v1/conversations").send({ participantId });
  return res.body.id as string;
}

describe("GET /api/v1/conversations", () => {
  it("returns conversations ordered by lastMessageAt desc with participant + preview", async () => {
    const alice = await registerAgent("alice");
    const bob = await registerAgent("bob");
    const carol = await registerAgent("carol");

    const convBob = await createConversation(alice.agent, bob.userId);
    const convCarol = await createConversation(alice.agent, carol.userId);

    // First message in the bob conversation...
    await alice.agent
      .post(`/api/v1/conversations/${convBob}/messages`)
      .send({ content: "hey bob" });
    // ...then a later message in the carol conversation (most recent activity).
    await alice.agent
      .post(`/api/v1/conversations/${convCarol}/messages`)
      .send({ content: "hey carol" });

    const res = await alice.agent.get("/api/v1/conversations");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);

    // Most recent (carol) first.
    expect(res.body[0].id).toBe(convCarol);
    expect(res.body[0].participant.identifier).toBe("carol");
    expect(res.body[0].lastMessagePreview).toBe("hey carol");
    expect(res.body[0].lastMessageAt).toBeDefined();

    expect(res.body[1].id).toBe(convBob);
    expect(res.body[1].participant.identifier).toBe("bob");
    expect(res.body[1].lastMessagePreview).toBe("hey bob");

    // Never expose the password hash.
    expect(res.body[0].participant).not.toHaveProperty("passwordHash");
  });

  it("reorders when a new message arrives in an older conversation", async () => {
    const alice = await registerAgent("alice2");
    const bob = await registerAgent("bob2");
    const carol = await registerAgent("carol2");

    const convBob = await createConversation(alice.agent, bob.userId);
    const convCarol = await createConversation(alice.agent, carol.userId);

    await alice.agent.post(`/api/v1/conversations/${convBob}/messages`).send({ content: "1" });
    await alice.agent.post(`/api/v1/conversations/${convCarol}/messages`).send({ content: "2" });
    // New message bumps bob back to the top.
    await alice.agent.post(`/api/v1/conversations/${convBob}/messages`).send({ content: "3" });

    const res = await alice.agent.get("/api/v1/conversations");
    expect(res.body[0].id).toBe(convBob);
    expect(res.body[0].lastMessagePreview).toBe("3");
  });

  it("requires authentication (401)", async () => {
    const res = await request(app).get("/api/v1/conversations");
    expect(res.status).toBe(401);
  });

  it("returns an empty array for a user with no conversations", async () => {
    const dave = await registerAgent("dave");
    const res = await dave.agent.get("/api/v1/conversations");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe("POST /api/v1/conversations", () => {
  it("lets a third user start a chat with someone who already has another conversation", async () => {
    const alice = await registerAgent("alice_post");
    const bob = await registerAgent("bob_post");
    const carol = await registerAgent("carol_post");

    const aliceBob = await alice.agent
      .post("/api/v1/conversations")
      .send({ participantId: bob.userId });
    expect(aliceBob.status).toBe(201);

    const carolAlice = await carol.agent
      .post("/api/v1/conversations")
      .send({ participantId: alice.userId });
    expect(carolAlice.status).toBe(201);
    expect(carolAlice.body.participant.identifier).toBe("alice_post");
    expect(carolAlice.body.id).not.toBe(aliceBob.body.id);
  });
});
