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
