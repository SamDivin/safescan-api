# ADR 001 — Selected negative controls, not a decorative mutation score

**Status:** accepted.

## Context

A security test may remain green even after its intended guard disappears. Conversely, a crashing mutant process may appear caught without proving the relevant assertion works.

## Decision

Run the same six control tests under a healthy baseline and six explicit single-control removals. Require one named assertion to fail for each mutant, while unrelated controls stay green. Keep production mounting separate from the mutation selector and preserve machine-readable results.

## Consequences

This establishes sensitivity to the selected six control removals. It does not measure all possible source mutations, all attacks or the security of other portfolio services. The fixture is owned and ephemeral; live probes cannot accept arbitrary targets. Expected negative-control failures are recorded as expected, never hidden or counted as ordinary green tests.
