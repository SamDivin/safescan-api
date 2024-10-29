import { it, expect } from "vitest";
import request from "supertest";
import { createTarget, controls, type Control } from "../src/server/target.js";
const mutation = process.env.SAFESCAN_MUTANT as Control | undefined;
if (mutation && !controls.includes(mutation)) throw Error("UNKNOWN_MUTANT");
const fixture = () =>
  createTarget({
    disable: mutation,
    clock: () => Date.parse("2024-10-20T10:00:00Z"),
  });
it("JWT rejects forged signatures, unsigned algorithms and expired/wrong-audience claims", async () => {
  for (const type of ["signature", "none", "expired", "audience"]) {
    const t = fixture(),
      token =
        type === "signature"
          ? t.token().slice(0, -8) + "AAAAAAAA"
          : type === "none"
            ? t.sign(
                {
                  sub: "sam",
                  iss: "safescan-fixture",
                  aud: "receipt-api",
                  exp: 9999999999,
                },
                { alg: "none", typ: "JWT" },
              )
            : t.sign({
                sub: "sam",
                iss: "safescan-fixture",
                aud: type === "audience" ? "different" : "receipt-api",
                exp: type === "expired" ? 1 : 9999999999,
              });
    expect(
      (
        await request(t.app)
          .post("/receipts")
          .set("Authorization", "Bearer " + token)
          .send({ amount: 1 })
      ).status,
    ).toBe(401);
  }
});
it("CSRF rejects cross-origin cookie mutations and missing intent headers", async () => {
  for (const origin of ["https://attacker.example", null]) {
    const t = fixture();
    let req = request(t.app)
      .post("/receipts")
      .set("Cookie", "fixture_session=" + t.token());
    if (origin) req = req.set("Origin", origin);
    expect((await req.send({ amount: 1 })).status).toBe(403);
  }
});
it("BODY_LIMIT rejects an oversized JSON bomb before business logic", async () => {
  const t = fixture();
  expect(
    (
      await request(t.app)
        .post("/receipts")
        .set("Authorization", "Bearer " + t.token())
        .send({ amount: 1, details: { blob: "x".repeat(16384) } })
    ).status,
  ).toBe(413);
});
it("PROTOTYPE rejects nested prototype/constructor keys without mutating global prototypes", async () => {
  for (const k of ["__proto__", "constructor", "prototype"]) {
    const t = fixture();
    expect(
      (
        await request(t.app)
          .post("/receipts")
          .set("Authorization", "Bearer " + t.token())
          .set("Content-Type", "application/json")
          .send('{"amount":1,"details":{"' + k + '":{"isAdmin":true}}}')
      ).status,
    ).toBe(400);
  }
  expect(({} as any).isAdmin).toBeUndefined();
});
it("RATE_LIMIT blocks a burst even with rotating spoofed proxy headers", async () => {
  const t = fixture();
  for (let i = 0; i < 5; i++)
    expect(
      (
        await request(t.app)
          .post("/receipts")
          .set("Authorization", "Bearer " + t.token())
          .set("X-Forwarded-For", "192.0.2." + i)
          .send({ amount: 1 })
      ).status,
    ).toBe(201);
  const r = await request(t.app)
    .post("/receipts")
    .set("Authorization", "Bearer " + t.token())
    .send({ amount: 1 });
  expect(r.status).toBe(429);
  expect(Number(r.headers["retry-after"])).toBeGreaterThan(0);
});
it("SCHEMA rejects extra authority fields, invalid amounts and malformed shapes", async () => {
  for (const body of [
    { amount: 1, owner: "admin" },
    { amount: -1 },
    { amount: "100" },
  ]) {
    const t = fixture();
    expect(
      (
        await request(t.app)
          .post("/receipts")
          .set("Authorization", "Bearer " + t.token())
          .send(body)
      ).status,
    ).toBe(400);
  }
});
