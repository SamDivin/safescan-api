import express, { type Express } from "express";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
export function mountStatic(app: Express, root: string) {
  const dir = path.join(root, "web-export");
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    const file = path.join(dir, "index.html"),
      text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    const hashes = [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
      .filter((m) => m[1])
      .map(
        (m) =>
          "'sha256-" +
          crypto.createHash("sha256").update(m[1]).digest("base64") +
          "'",
      );
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "same-origin");
    res.set(
      "Content-Security-Policy",
      `default-src 'self';script-src 'self' ${hashes.join(" ")};style-src 'self' 'unsafe-inline';img-src 'self' data:;font-src 'self';connect-src 'self';worker-src 'self' blob:;frame-ancestors 'self';object-src 'none';base-uri 'self'`,
    );
    next();
  });
  app.use(express.static(dir));
}
