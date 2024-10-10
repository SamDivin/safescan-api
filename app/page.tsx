"use client";
import { useEffect, useState } from "react";
import { Download } from "./ui";
const descriptions: Record<string, [string, string]> = {
  JWT: [
    "Identity is not a suggestion.",
    "Pinned HS256 algorithm, signature, issuer, audience and expiry checks. Forged claims never become authority.",
  ],
  CSRF: [
    "Intent must cross the boundary.",
    "Cookie mutations require an intent header; hostile origins are rejected before the receipt handler.",
  ],
  BODY_LIMIT: [
    "Small requests. Bounded work.",
    "An 8 KiB JSON budget rejects oversized bodies before schema validation and business logic.",
  ],
  PROTOTYPE: [
    "Data stays data.",
    "Nested prototype, constructor and __proto__ keys are rejected. Recursion depth is bounded.",
  ],
  RATE_LIMIT: [
    "A burst should hit a ceiling.",
    "Five requests per fixture IP/minute. Untrusted forwarded headers cannot rotate the limiter identity.",
  ],
  SCHEMA: [
    "Only the contract gets through.",
    "Strict fields, bounded integer amounts and server-derived actor identity—not client-supplied authority.",
  ],
};
export default function Page() {
  const [report, setReport] = useState<any>(null),
    [results, setResults] = useState<any[]>([]),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    void fetch("/apps/safescan-api/api/report")
      .then((r) => r.json())
      .then(setReport)
      .catch(() => setNotice("Could not load the verification artifact."));
  }, []);
  async function probe() {
    setBusy(true);
    setNotice("");
    try {
      const r = await fetch("/apps/safescan-api/api/probe", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "progression",
          },
          body: "{}",
        }),
        v = await r.json();
      if (!r.ok) throw Error(v.error);
      setResults(v.results);
      setNotice(
        "Six live probes completed against a fresh, local owned fixture. No external targets contacted.",
      );
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to security workbench
      </a>
      <header className="bar">
        <a className="wordmark" href="/apps/safescan-api/">
          <span className="logo">↗</span>SafeScan API
          <span className="tag">Trust the test, not the checkbox</span>
        </a>
        <nav className="standalone-bar" aria-label="Page navigation">
          <a href="#controls">Controls</a>
          <a href="#evidence">Mutation proof</a>
        </nav>
      </header>
      <main className="workspace" id="main">
        <div className="workspace-label">
          <span>SAM DIVIN / SECURITY ENGINEERING</span>
          <span>
            OWNED FIXTURE ONLY <i />
          </span>
        </div>
        <div className="hero-row">
          <div>
            <p className="eyebrow">
              A SECURITY TEST SHOULD NOTICE WHEN SECURITY DISAPPEARS
            </p>
            <h1>
              Break the guard.
              <br />
              Prove the alarm.
            </h1>
            <p className="lead">
              A green suite means little if it still passes with a protection
              switched off. SafeScan verifies the baseline, removes one guard at
              a time, and checks that the right test fails.
            </p>
          </div>
          <div className="hero-side">
            <span className="badge">ADVERSARIAL VERIFICATION / TYPESCRIPT</span>
            <p style={{ marginTop: 14 }}>
              A deliberately small local target. Not a vulnerability scanner,
              penetration-test certification or production-wide mutation score.
            </p>
          </div>
        </div>
        <div className="stats">
          {[
            [
              "Controls under test",
              "06",
              "Focused, independently disabled guards",
            ],
            [
              "Deliberate mutants killed",
              report?.mutation?.mutants_killed ?? "—",
              "Artifact from the executed test command",
            ],
            [
              "Unexpected failures",
              report?.mutation?.baseline_pass ? "00" : "—",
              "Healthy baseline before each mutation",
            ],
            ["External scan targets", "00", "No arbitrary URL or SSRF surface"],
          ].map(([label, value, note]) => (
            <div className="stat" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
              <small>{note}</small>
            </div>
          ))}
        </div>
        <div className="flow" aria-label="Verification pipeline">
          <span>01 / Hardened baseline</span>
          <b>→</b>
          <span>02 / Disable one control</span>
          <b>→</b>
          <span>03 / Expect one failure</span>
          <b>→</b>
          <span>04 / Restore + record</span>
        </div>
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        <div className="grid wide-grid">
          <section className="card" id="controls">
            <div className="card-head">
              <div>
                <p className="eyebrow">THE DEFENSE CONTRACTS</p>
                <h2>Six guards. Six alarms.</h2>
              </div>
              <button
                className="primary"
                style={{ width: "auto", margin: 0 }}
                disabled={busy}
                onClick={() => void probe()}
              >
                Run live probes ↗
              </button>
            </div>
            <div className="check-grid">
              {Object.entries(descriptions).map(([control, [title, copy]]) => {
                const live = results.find((r) => r.control === control),
                  proof = report?.mutation?.results.find(
                    (r: any) => r.disabled === control,
                  );
                return (
                  <article className="control-card" key={control}>
                    <p className="eyebrow">{control.replaceAll("_", " / ")}</p>
                    <h3>{title}</h3>
                    <p>{copy}</p>
                    <span className="badge">
                      {proof?.verified
                        ? "DISABLED MUTANT CAUGHT"
                        : "MUTATION NOT RECORDED"}
                    </span>
                    <div className="result">
                      <span>LIVE PROBE</span>
                      <strong>
                        {live
                          ? live.pass
                            ? "BLOCKED · HTTP " + live.actual
                            : "UNEXPECTED · " + live.actual
                          : "NOT RUN"}
                      </strong>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          <div>
            <section className="card evidence" id="evidence">
              <p className="eyebrow">EVIDENCE, NOT DECORATION</p>
              <h2>
                The test fails
                <br />
                for a reason.
              </h2>
              <p>
                The test runner confirms exactly one expected assertion fails
                for each deliberate control removal. A crash, missing test
                report or unrelated failure does not count as a killed mutant.
              </p>
              <div className="code">
                npm ci{"\n"}npm test{"\n"}npm run test:security
              </div>
              <p>
                Mutation switches exist only in the fixture factory/test
                harness. There is no web endpoint or production environment
                switch that disables a guard.
              </p>
            </section>
            <section className="card">
              <div className="card-head">
                <h3>The mutation ledger.</h3>
              </div>
              {report?.mutation ? (
                <>
                  <div className="table-wrap">
                    <table>
                      <caption>
                        Recorded baseline and deliberate mutants
                      </caption>
                      <thead>
                        <tr>
                          <th>Disabled</th>
                          <th>Pass</th>
                          <th>Expected fail</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.mutation.results.map((r: any) => (
                          <tr key={r.disabled}>
                            <td>{r.disabled}</td>
                            <td>{r.passed}</td>
                            <td>{r.failed}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="controls">
                    <Download
                      value={report.mutation}
                      name="safescan-mutation-proof.json"
                      label="Export mutation proof"
                    />
                  </div>
                </>
              ) : (
                <p>Run the mutation command to create the evidence artifact.</p>
              )}
              <p className="section-note">
                Six selected mutations, 42 test-case executions. Six failures
                are deliberate proof—not six unhandled regressions.
              </p>
            </section>
          </div>
        </div>
      </main>
      <footer>
        <span>SAFESCAN API / SAM DIVIN</span>
        <span>Specific controls. Reproducible attacks. Honest scope.</span>
      </footer>
    </>
  );
}
