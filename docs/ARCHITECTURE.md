# Architecture — prove the negative control

The owned Express fixture implements six independent guards. `createTarget` exposes an explicit mutation seam for the test harness; the mounted showcase always uses hardened defaults and never consults SAFESCAN_MUTANT. Tests alone translate that environment selector into a fixture option.

`tests/security.test.ts` defines six named control tests. `scripts/mutation-proof.mjs` starts a clean baseline plus one child process per disabled guard. A valid negative control requires exactly the named test failure and five unrelated passes. Before each child starts its old report is removed; signal termination is rejected. A nonzero process status alone is insufficient: missing reports, crashes and unrelated failures are rejected.

The Next workbench reads the actual JSON evidence artifact. Its POST probe endpoint accepts only an empty object and invokes Supertest against fresh hardened local fixtures. No external target URL, arbitrary file access, process execution or guard-disable action is exposed. A separate five-per-minute probe budget limits expensive repeat invocations. That in-process bound is not distributed DoS protection.

JWT verification pins HS256, validates the signature in constant time and checks issuer, audience, subject, expiry and optional not-before. The small fixture contract is not a substitute for a reviewed production OIDC provider. Body size is bounded before validation; recursive unsafe-key checks precede a strict request schema. The fixture's five-per-minute IP limiter explicitly ignores untrusted proxy forwarding headers.
