import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../../src/app.js";

const app = createApp();

const alice = {
  identifier: "alice",
  displayName: "Alice",
  password: "password123",
};

describe("POST /api/v1/auth/register", () => {
  it("creates a user and returns 201 with a session cookie", async () => {
    const res = await request(app).post("/api/v1/auth/register").send(alice);

    expect(res.status).toBe(201);
    expect(res.body.user.identifier).toBe("alice");
    expect(res.body.user.displayName).toBe("Alice");
    expect(res.body.user).not.toHaveProperty("passwordHash");
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("rejects a duplicate identifier with 409", async () => {
    await request(app).post("/api/v1/auth/register").send(alice);
    const res = await request(app).post("/api/v1/auth/register").send(alice);

    expect(res.status).toBe(409);
    expect(res.body.error).toBeDefined();
  });

  it("rejects invalid input with 400", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ identifier: "a", displayName: "", password: "short" });

    expect(res.status).toBe(400);
  });
});

describe("POST /api/v1/auth/login", () => {
  it("returns 200 with correct credentials", async () => {
    await request(app).post("/api/v1/auth/register").send(alice);
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ identifier: alice.identifier, password: alice.password });

    expect(res.status).toBe(200);
    expect(res.body.user.identifier).toBe("alice");
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("returns 401 with incorrect password", async () => {
    await request(app).post("/api/v1/auth/register").send(alice);
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ identifier: alice.identifier, password: "wrongpassword" });

    expect(res.status).toBe(401);
  });

  it("returns 401 for unknown user", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ identifier: "ghost", password: "password123" });

    expect(res.status).toBe(401);
  });
});

describe("GET /api/v1/auth/me", () => {
  it("returns the current user when authenticated", async () => {
    const agent = request.agent(app);
    await agent.post("/api/v1/auth/register").send(alice);

    const res = await agent.get("/api/v1/auth/me");
    expect(res.status).toBe(200);
    expect(res.body.identifier).toBe("alice");
  });

  it("returns 401 when not authenticated", async () => {
    const res = await request(app).get("/api/v1/auth/me");
    expect(res.status).toBe(401);
  });
});

describe("POST /api/v1/auth/logout", () => {
  it("ends the session and blocks subsequent access", async () => {
    const agent = request.agent(app);
    await agent.post("/api/v1/auth/register").send(alice);

    const logoutRes = await agent.post("/api/v1/auth/logout");
    expect(logoutRes.status).toBe(204);

    const meRes = await agent.get("/api/v1/auth/me");
    expect(meRes.status).toBe(401);
  });
});
