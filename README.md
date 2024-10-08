# SafeScan API

**Break the guard. Prove the alarm. Security regression tests that demonstrate they can detect a missing protection.**

TypeScript · Vitest · Supertest · Next.js · GitHub Actions  
Designed and engineered by **Kwitonda Sam Divin** · Kigali, Rwanda

[Mutation evidence](docs/evidence/mutation-proof.json) · [Architecture](docs/ARCHITECTURE.md) · [Threat model](docs/THREAT_MODEL.md) · [Operations](docs/OPERATIONS.md)

![SafeScan API: actual security verification workspace](docs/media/workspace.webp)

## Why I built it

A green security suite can be false reassurance: a test may assert a response without ever proving that the protection caused it. I built SafeScan around a stricter question—**if this guard disappears, does the corresponding test fail for the right reason?**

The target is intentionally small and owned locally. The project is a focused regression harness, not a tool for scanning arbitrary websites or claiming a complete penetration test.

## The verification contract

| Protection | Adversarial input | Required boundary |
|---|---|---|
| JWT | Forged signature, unsigned algorithm, expired/wrong-audience claims | HTTP 401 |
| CSRF / origin | Cross-origin cookie mutation or missing intent header | HTTP 403 |
| JSON body budget | Oversized JSON body | HTTP 413 before business logic |
| Unsafe object keys | Nested `__proto__`, `constructor`, `prototype` | HTTP 400; no global prototype change |
| Burst limit | Six requests, including spoofed forwarding headers | HTTP 429 after five allowed requests |
| Strict schema | Extra authority fields, wrong types, invalid amounts | HTTP 400 |

```mermaid
flowchart LR
  A[Healthy six-test baseline] --> B[Disable exactly one fixture guard]
  B --> C[Run the same security suite]
  C --> D[Require the named assertion to fail]
  D --> E[Reject crashes / unrelated failures]
  E --> F[Record artifact + restore hardened target]
```

## Executed mutation proof

**Six selected mutants killed out of six.** Each mutant produces exactly one expected failed test; the five unrelated control tests remain green. A crashed runner, missing report or unrelated failure does not count as a successful detection.

The mutation command uses seven test processes and **42 case executions**: the six-test baseline plus the same suite under each control removal. Six failures are deliberate evidence, not hidden regressions. These selected mutations are not a whole-codebase mutation score or production security certification.

## Run locally

```sh
npm ci
npm test
npm run test:security
npm run build
npm start
# http://localhost:4034/apps/safescan-api/
```

