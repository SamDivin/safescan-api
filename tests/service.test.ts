import { it, expect } from "vitest";
import request from "supertest";
import { createService, liveProbes } from "../src/server/service.js";
it("live probes execute only against a fresh owned local fixture and all six return the expected denials", async () => {
  const rows = await liveProbes();
  expect(rows).toHaveLength(6);
  expect(rows.every((r) => r.pass)).toBe(true);
});
it("public probe endpoint rejects cross-origin/missing-intent calls and does not accept arbitrary target URLs", async () => {
  const s = await createService();
  try {
    expect(
      (
        await request(s.app)
          .post("/api/probe")
          .send({ target: "https://example.com" })
      ).status,
    ).toBe(403);
    expect(
      (
        await request(s.app)
          .post("/api/probe")
          .set("X-Requested-With", "progression")
          .set("Origin", "https://attacker.example")
          .send({})
      ).status,
    ).toBe(403);
    expect(
      (
        await request(s.app)
          .post("/api/probe")
          .set("X-Requested-With", "progression")
          .send({ target: "https://example.com" })
      ).status,
    ).toBe(400);
    const r = await request(s.app)
      .post("/api/probe")
      .set("X-Requested-With", "progression")
      .send({});
    expect(r.body.external_requests).toBe(0);
    expect(r.body.target).toBe("ephemeral local fixture");
  } finally {
    await s.dispose();
  }
});
it("mutation evidence is a read-only disk artifact rather than a production protection toggle", async () => {
  const s = await createService();
  try {
    const r = await request(s.app).get("/api/report");
    expect(r.status).toBe(200);
    expect(r.body.controls).toHaveLength(6);
    expect(r.body.scope).toContain("no arbitrary URLs");
    expect(
      (await request(s.app).post("/api/disable").send({ control: "JWT" }))
        .status,
    ).toBe(404);
  } finally {
    await s.dispose();
  }
});
