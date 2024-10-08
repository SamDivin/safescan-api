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
