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
  const pass = mutant
    ? r.status === 1 &&
      result.numTotalTests === 6 &&
      result.numPassedTests === 5 &&
      result.numFailedTests === 1 &&
      failures.length === 1 &&
      failures[0].startsWith(mutant + " ")
    : r.status === 0 && result.numPassedTests === 6;
  if (!pass)
    throw Error(
      "Unexpected mutation result " +
        JSON.stringify({ mutant, status: r.status, failures }),
    );
  rows.push({
    disabled: mutant ?? "none",
    test_count: result.numTotalTests,
    passed: result.numPassedTests,
    failed: result.numFailedTests,
    expected_failure: mutant ?? null,
    failed_assertions: failures,
    verified: true,
  });
  console.log(
    (mutant ? "KILLED " + mutant : "BASELINE PASS") +
      " — " +
      result.numPassedTests +
      " pass / " +
      result.numFailedTests +
      " fail",
  );
}
const report = {
  scope:
    "Six deliberate local fixture-control mutations, not arbitrary mutation-score or production security certification",
  baseline_pass: true,
  mutants_killed: 6,
  mutants_total: 6,
  test_processes: 7,
  assertion_case_executions: 42,
  results: rows,
};
fs.mkdirSync("docs/evidence", { recursive: true });
fs.writeFileSync(
  "docs/evidence/mutation-proof.json",
  JSON.stringify(report, null, 2) + "\n",
);
