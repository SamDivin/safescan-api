# Verification record

## SafeScan

- Nine ordinary cases pass: six controls plus three service/owned-probe cases.
- The separate mutation command runs a six-test baseline and six single-control removals: seven processes, 42 test-case executions, 36 passing assertions and **six required expected failures**. Every mutant fails exactly its own named test. These failures are evidence, not hidden normal-suite regressions.
- Old report files are deleted before each child; signalled/timed-out/missing-report runs and unrelated/skipped assertions cannot count as caught mutants. This is six selected negative controls, not a whole-codebase mutation score.
- Browser live probes hit only a fresh local owned fixture and show the actual HTTP denials; evidence export contains the executed matrix. No arbitrary external URL or guard-disable endpoint is exposed.

## Quarter-wide regression boundary
