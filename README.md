# SafeScan API

> **Current repository status:** Public personal repository [SamDivin/safescan-api](https://github.com/SamDivin/safescan-api). [Publication and timeline provenance](docs/PUBLICATION.md). Earlier pending-publication notes below are retained local-handover snapshots, superseded by this record.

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

The web workbench reads the actual mutation artifact and can execute fresh live probes against a hardened ephemeral local fixture. It never accepts an external target URL, never exposes a fixture token, and cannot disable production protections. The mutation seam is an explicit factory option used by the test harness; the mounted service does not read a disabling environment variable.

## Engineering decisions

- Authenticate against a pinned HS256 algorithm, constant-time signature comparison, issuer/audience and bounded time claims—not decoded claims alone.
- Bound parsing before strict schema validation; reject unsafe nested keys and excessive recursion depth.
- Do not trust caller-supplied forwarding headers as limiter identity in the fixture.
- Assert the **specific expected test failure**, not merely a nonzero child-process status.
- Separate interactive hardened probes from offline negative-control mutation runs.

[Architecture decision](docs/ADR-001-negative-controls.md) · [Executed verification](docs/TEST_EVIDENCE.md).

## Scope and non-goals

The fixture contains no real financial data or external account. Its in-process limiter is not a distributed rate-limit system; its hand-implemented small HS256 contract is not a complete OAuth/OIDC identity platform. No request-smuggling, distributed DoS, dependency exploit, production IdP or independent penetration-test certification is claimed. Test only systems you own or are authorized to assess.

## Project context

Part of my retrospective Engineering Progression portfolio. October 2024 is a curriculum position, not a claim of historical implementation. Planned **public** personal repository `SamDivin/safescan-api`; see the [publication record](docs/PUBLICATION.md). Supplied CI is not a fake success badge. Detailed deployment limits remain in the operations guide.
