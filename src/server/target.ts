import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import crypto from "node:crypto";
import { z } from "zod";
export const controls = [
  "JWT",
  "CSRF",
  "BODY_LIMIT",
  "PROTOTYPE",
  "RATE_LIMIT",
  "SCHEMA",
] as const;
export type Control = (typeof controls)[number];
// This seam is imported by tests only. The mounted application never reads a mutation environment variable.
export function createTarget(
  options: { disable?: Control; clock?: () => number; secret?: Buffer } = {},
) {
  const app = express(),
    secret = options.secret ?? crypto.randomBytes(32),
    now = options.clock ?? Date.now,
    buckets = new Map<string, { count: number; until: number }>();
  app.disable("x-powered-by");
  app.set("trust proxy", false);
  const sign = (
    payload: Record<string, unknown>,
    header: Record<string, unknown> = { alg: "HS256", typ: "JWT" },
  ) => {
    const body = [header, payload]
      .map((v) => Buffer.from(JSON.stringify(v)).toString("base64url"))
      .join(".");
    return (
      body +
      "." +
      crypto.createHmac("sha256", secret).update(body).digest("base64url")
    );
  };
  const token = () =>
    sign({
      sub: "sam",
      iss: "safescan-fixture",
      aud: "receipt-api",
      exp: Math.floor(now() / 1000) + 300,
