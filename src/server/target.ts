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
      nbf: Math.floor(now() / 1000) - 1,
    });
  app.use((req, res, next) => {
    const key = req.ip ?? "local",
      time = now();
    let b = buckets.get(key);
    if (!b || b.until <= time) {
      b = { count: 0, until: time + 60000 };
      buckets.set(key, b);
    }
    if (options.disable !== "RATE_LIMIT" && ++b.count > 5) {
      res.set("Retry-After", String(Math.ceil((b.until - time) / 1000)));
      res.status(429).json({ error: "RATE_LIMITED" });
      return;
    }
    next();
  });
  app.use(
    express.json({
      limit: options.disable === "BODY_LIMIT" ? "1mb" : "8kb",
      strict: true,
    }),
  );
  function verify(raw: string) {
    if (raw.length > 4096) throw Error();
    const parts = raw.split(".");
    if (parts.length !== 3) throw Error();
    const h = JSON.parse(Buffer.from(parts[0], "base64url").toString()),
      p = JSON.parse(Buffer.from(parts[1], "base64url").toString());
    if (h.alg !== "HS256" || h.typ !== "JWT") throw Error();
    const expected = crypto
        .createHmac("sha256", secret)
        .update(parts[0] + "." + parts[1])
        .digest(),
      actual = Buffer.from(parts[2], "base64url");
    if (
      actual.length !== expected.length ||
      !crypto.timingSafeEqual(actual, expected)
    )
      throw Error();
    const sec = Math.floor(now() / 1000);
    if (
      p.iss !== "safescan-fixture" ||
      p.aud !== "receipt-api" ||
      typeof p.sub !== "string" ||
      !p.sub ||
      !Number.isSafeInteger(p.exp) ||
      p.exp <= sec ||
      (p.nbf !== undefined && (!Number.isSafeInteger(p.nbf) || p.nbf > sec))
    )
      throw Error();
    return p.sub;
  }
  app.use((req, res, next) => {
    const bearer = req.get("authorization")?.match(/^Bearer (\S+)$/)?.[1],
      cookie = req
        .get("cookie")
        ?.split(";")
        .map((s) => s.trim())
        .find((s) => s.startsWith("fixture_session="))
        ?.slice(16);
    if (options.disable === "JWT") {
      res.locals.actor = "mutated";
      next();
      return;
    }
    try {
      res.locals.actor = verify(bearer ?? cookie ?? "");
      next();
    } catch {
      res.status(401).json({ error: "INVALID_TOKEN" });
    }
  });
  app.use((req, res, next) => {
    if (options.disable !== "CSRF") {
      const origin = req.get("origin"),
        expected = req.protocol + "://" + req.get("host");
      if (origin && origin !== expected) {
        res.status(403).json({ error: "ORIGIN_REJECTED" });
        return;
      }
      if (
        !req.get("authorization") &&
        req.get("X-Requested-With") !== "safescan"
      ) {
        res.status(403).json({ error: "CSRF_HEADER_REQUIRED" });
        return;
      }
    }
    next();
  });
  function unsafe(v: unknown, depth = 0): boolean {
    if (depth > 16) return true;
    if (v && typeof v === "object")
      return Object.keys(v).some(
        (k) =>
          ["__proto__", "prototype", "constructor"].includes(k) ||
          unsafe((v as any)[k], depth + 1),
      );
    return false;
  }
  app.post("/receipts", (req, res) => {
    if (options.disable !== "PROTOTYPE" && unsafe(req.body)) {
      res.status(400).json({ error: "UNSAFE_OBJECT" });
      return;
    }
    const parsed = z
      .object({
        amount: z.number().int().min(1).max(1000000),
        memo: z.string().max(160).optional(),
        details: z.record(z.string(), z.unknown()).optional(),
      })
      .strict()
      .safeParse(req.body);
    if (options.disable !== "SCHEMA" && !parsed.success) {
      res.status(400).json({ error: "VALIDATION_ERROR" });
      return;
    }
    res
      .status(201)
      .json({
        recorded: true,
        actor: res.locals.actor,
        amount: req.body.amount,
      });
  });
  app.use((error: any, _req: Request, res: Response, _next: NextFunction) => {
    res
      .status(error.type === "entity.too.large" ? 413 : 400)
      .json({
        error:
          error.type === "entity.too.large"
            ? "PAYLOAD_TOO_LARGE"
            : "INVALID_JSON",
      });
  });
  return { app, token, sign, controls };
}
