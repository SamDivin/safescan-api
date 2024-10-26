import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const controls = [
    "JWT",
    "CSRF",
    "BODY_LIMIT",
    "PROTOTYPE",
    "RATE_LIMIT",
    "SCHEMA",
  ],
  rows = [];
fs.mkdirSync(".cache", { recursive: true });
for (const mutant of [null, ...controls]) {
  const file = path.resolve(".cache/" + (mutant ?? "baseline") + ".json"),
    env = { ...process.env };
  delete env.SAFESCAN_MUTANT;
  if (mutant) env.SAFESCAN_MUTANT = mutant;
  fs.rmSync(file, { force: true });
  const r = spawnSync(
    "npm",
    [
