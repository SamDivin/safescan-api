# Operations

Node 22 recommended (minimum 20.19). `npm ci && npm run typecheck && npm test && npm run test:security && npm run build && npm start`. Port 4034, `/apps/safescan-api/`, bind 0.0.0.0. All browser assets are local. Rebuild static HTML and restart if the server's CSP/index versions change.

`npm test` runs nine ordinary cases: six control tests and three service/owned-probe cases. `npm run test:security` starts seven processes and produces 42 case executions, including six deliberate expected failures. The runner validates their identities, not just exit codes. Do not run that command with a globally inherited SAFESCAN_MUTANT; the runner explicitly clears it for baseline execution.

The live probe service requires an intent header, checks origin and rate-limits invocations. It cannot scan arbitrary URLs or disable protections. Its fixture and rate buckets are local/in-memory, not a distributed enforcement tier. This is a demonstration of regression-test sensitivity, not a production authentication gateway.

Container and CI definitions are supplied, not remotely/container-executed. The image runs the mutation proof before exporting the UI so the reported artifact comes from a build step. Production proxy trust, TLS, dependency maintenance, monitoring and independent security/load review remain deployment gates. See the threat model before reusing a fixture component in a real API.
