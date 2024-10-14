# Architecture — prove the negative control

The owned Express fixture implements six independent guards. `createTarget` exposes an explicit mutation seam for the test harness; the mounted showcase always uses hardened defaults and never consults SAFESCAN_MUTANT. Tests alone translate that environment selector into a fixture option.

`tests/security.test.ts` defines six named control tests. `scripts/mutation-proof.mjs` starts a clean baseline plus one child process per disabled guard. A valid negative control requires exactly the named test failure and five unrelated passes. Before each child starts its old report is removed; signal termination is rejected. A nonzero process status alone is insufficient: missing reports, crashes and unrelated failures are rejected.

