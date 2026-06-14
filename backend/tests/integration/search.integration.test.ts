import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../../src/app.js";

const app = createApp();

async function registerAgent(identifier: string, displayName?: string) {
  const agent = request.agent(app);
  const res = await agent.post("/api/v1/auth/register").send({
    identifier,
    displayName: displayName ?? identifier[0].toUpperCase() + identifier.slice(1),
    password: "password123",
  });
  return { agent, userId: res.body.user.id as string };
}

describe("GET /api/v1/users/search", () => {
  it("returns matching users to start a new chat (no existing conversation)", async () => {
    const alice = await registerAgent("alice");
    await registerAgent("bob", "Bobby");

    const res = await alice.agent.get("/api/v1/users/search").query({ q: "bob" });

    expect(res.status).toBe(200);
    expect(res.body.conversations).toEqual([]);
    expect(res.body.users).toHaveLength(1);
    expect(res.body.users[0].identifier).toBe("bob");
    expect(res.body.users[0]).not.toHaveProperty("passwordHash");
  });

  it("places a user with an existing conversation under conversations, not users", async () => {
    const alice = await registerAgent("alice2");
    const bob = await registerAgent("bob2", "Bobby");

    await alice.agent.post("/api/v1/conversations").send({ participantId: bob.userId });

    const res = await alice.agent.get("/api/v1/users/search").query({ q: "bob" });

    expect(res.status).toBe(200);
    expect(res.body.conversations).toHaveLength(1);
    expect(res.body.conversations[0].participant.identifier).toBe("bob2");
    // No duplicate: bob is not also listed under users.
    expect(res.body.users).toEqual([]);
  });

  it("excludes the current user from results", async () => {
    const alice = await registerAgent("alice3", "Alice");

    const res = await alice.agent.get("/api/v1/users/search").query({ q: "alice" });

    expect(res.status).toBe(200);
    expect(res.body.users.find((u: { identifier: string }) => u.identifier === "alice3")).toBeUndefined();
  });

  it("matches on display name case-insensitively", async () => {
    const alice = await registerAgent("alice4");
    await registerAgent("zoe4", "Charlie");

    const res = await alice.agent.get("/api/v1/users/search").query({ q: "char" });

    expect(res.status).toBe(200);
    expect(res.body.users).toHaveLength(1);
    expect(res.body.users[0].identifier).toBe("zoe4");
  });

  it("returns empty results for an unknown query", async () => {
    const alice = await registerAgent("alice5");
    const res = await alice.agent.get("/api/v1/users/search").query({ q: "nobodyxyz" });

    expect(res.status).toBe(200);
    expect(res.body.conversations).toEqual([]);
    expect(res.body.users).toEqual([]);
  });

  it("requires authentication (401)", async () => {
    const res = await request(app).get("/api/v1/users/search").query({ q: "x" });
    expect(res.status).toBe(401);
  });
});
