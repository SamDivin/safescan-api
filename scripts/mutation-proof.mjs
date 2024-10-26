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
      "exec",
      "--",
      "vitest",
      "run",
      "tests/security.test.ts",
      "--maxWorkers=1",
      "--reporter=json",
      "--outputFile=" + file,
    ],
    { env, encoding: "utf8", timeout: 60000 },
  );
  if (
    r.error ||
    r.signal ||
    !Number.isInteger(r.status) ||
    !fs.existsSync(file)
  )
    throw Error("Runner failed: " + String(r.error ?? r.stderr));
  const result = JSON.parse(fs.readFileSync(file, "utf8")),
    failures = result.testResults
      .flatMap((t) => t.assertionResults)
      .filter((t) => t.status === "failed")
      .map((t) => t.title);
