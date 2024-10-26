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
