import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import request from "supertest";
import { createTarget, controls } from "./target.js";
import { mountStatic } from "./static.js";
const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
export async function liveProbes() {
  const rows = [];
  for (const name of controls) {
    const t = createTarget();
    let response;
    if (name === "JWT")
      response = await request(t.app)
        .post("/receipts")
        .set("Authorization", "Bearer invalid")
        .send({ amount: 1 });
    if (name === "CSRF")
      response = await request(t.app)
        .post("/receipts")
        .set("Cookie", "fixture_session=" + t.token())
        .set("Origin", "https://attacker.example")
        .send({ amount: 1 });
    if (name === "BODY_LIMIT")
      response = await request(t.app)
        .post("/receipts")
        .set("Authorization", "Bearer " + t.token())
        .send({ amount: 1, details: { blob: "x".repeat(16384) } });
    if (name === "PROTOTYPE")
      response = await request(t.app)
        .post("/receipts")
        .set("Authorization", "Bearer " + t.token())
        .set("Content-Type", "application/json")
        .send('{"amount":1,"details":{"__proto__":{"admin":true}}}');
    if (name === "SCHEMA")
      response = await request(t.app)
        .post("/receipts")
        .set("Authorization", "Bearer " + t.token())
        .send({ amount: 1, owner: "admin" });
    if (name === "RATE_LIMIT") {
      for (let i = 0; i < 5; i++)
        await request(t.app)
          .post("/receipts")
          .set("Authorization", "Bearer " + t.token())
          .send({ amount: 1 });
      response = await request(t.app)
        .post("/receipts")
        .set("Authorization", "Bearer " + t.token())
        .send({ amount: 1 });
    }
    const expected = {
      JWT: 401,
      CSRF: 403,
      BODY_LIMIT: 413,
      PROTOTYPE: 400,
      RATE_LIMIT: 429,
      SCHEMA: 400,
    }[name];
    rows.push({
      control: name,
      expected,
      actual: response!.status,
      pass: response!.status === expected,
    });
  }
  return rows;
}
export async function createService() {
  const app = express(),
    buckets = new Map<string, { until: number; count: number }>();
  app.use(express.json({ limit: "2kb" }));
  app.get("/api/health", (_q, r) =>
    r.json({ service: "safescan-api", status: "ok" }),
  );
  app.get("/api/report", (_q, r) => {
    const file = path.join(root, "docs/evidence/mutation-proof.json");
    r.json({
      controls,
      mutation: fs.existsSync(file)
        ? JSON.parse(fs.readFileSync(file, "utf8"))
        : null,
      scope: "Local owned fixture only; no arbitrary URLs or external targets",
    });
  });
  app.post("/api/probe", async (q, r, next) => {
    const origin = q.get("origin");
    if (
      (origin &&
        origin !==
          (q.get("X-Forwarded-Proto") ?? q.protocol) + "://" + q.get("host")) ||
      q.get("X-Requested-With") !== "progression"
    ) {
      r.status(403).json({ error: "ORIGIN_OR_CSRF_REJECTED" });
      return;
    }
    if (
      !q.body ||
      Array.isArray(q.body) ||
      typeof q.body !== "object" ||
      Object.keys(q.body).length
    ) {
      r.status(400).json({ error: "FIXED_LOCAL_TARGET_ONLY" });
      return;
    }
    const ip = q.ip ?? "local",
      time = Date.now();
    let b = buckets.get(ip);
    if (!b || b.until < time) {
      b = { count: 0, until: time + 60000 };
      buckets.set(ip, b);
    }
    if (++b.count > 5) {
      r.status(429).json({ error: "PROBE_RATE_LIMIT" });
      return;
    }
    try {
      r.json({
        results: await liveProbes(),
        target: "ephemeral local fixture",
        external_requests: 0,
      });
    } catch (e) {
      next(e);
    }
  });
  mountStatic(app, root);
  app.use(
    (
      e: any,
      _q: express.Request,
      r: express.Response,
      _n: express.NextFunction,
    ) =>
      r
        .status(e.type === "entity.too.large" ? 413 : 500)
        .json({ error: "REQUEST_REJECTED" }),
  );
  return { app, dispose: async () => {} };
}
