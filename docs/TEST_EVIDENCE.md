# Verification record

## SafeScan

- Nine ordinary cases pass: six controls plus three service/owned-probe cases.
- The separate mutation command runs a six-test baseline and six single-control removals: seven processes, 42 test-case executions, 36 passing assertions and **six required expected failures**. Every mutant fails exactly its own named test. These failures are evidence, not hidden normal-suite regressions.
- Old report files are deleted before each child; signalled/timed-out/missing-report runs and unrelated/skipped assertions cannot count as caught mutants. This is six selected negative controls, not a whole-codebase mutation score.
- Browser live probes hit only a fresh local owned fixture and show the actual HTTP denials; evidence export contains the executed matrix. No arbitrary external URL or guard-disable endpoint is exposed.

## Quarter-wide regression boundary

- 38 ordinary local cases + nine PostgreSQL API cases = **47 successful regular case executions**. SafeScan's 42-execution negative-control matrix is reported separately; its six deliberate failures are not labelled ordinary passes. Additional onboarding/security reruns are not inflated into unique cases.
- Three standalone npm ci/typecheck/Next.js 16.5.0 production exports passed with each repository's own lockfile/dependencies. No reliance on an ancestor node_modules is needed for the measured HandoverKit run.
- Chromium: **17/17 checks**, zero page exceptions and zero CSP errors. All three apps fit 360px with no clipped headings. The aggregate report covers the full quarter, not 17 tests for this individual app.
- Automated axe A/AA scans report zero violations for the tested desktop states. This is not complete WCAG conformance, a screen-reader audit or native accessibility certification.
- **37/37 HTTP checks** (root + all 36 apps); **4/4 LRU/socket regressions**, including MenuFlow eviction/remount/broadcast.
- Root/three app/native Node advisory snapshots report zero known findings when checked. Pattern/link checks are additional hygiene, not independent security certification.

## Remaining acceptance gates

Native hardware-backed storage/biometric/device sync, executed Docker/Compose, fresh-human onboarding, production identity, TLS/secrets, reviewed migrations/runtime privileges, backups/recovery/retention and independent security/load review remain open as applicable. Remote source publication is verified in PUBLICATION.md; no remote CI success is inferred from local results.
