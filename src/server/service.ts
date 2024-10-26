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
