# Threat model — local security-verification fixture

Assets: fixture signing key, synthetic receipt boundary, bounded probe execution and integrity of reported evidence. The signing key is random per fixture and never returned to the browser. There is no external account, real receipt or third-party scan target.

Untrusted request content crosses body-size, authentication, origin/intent, object-key, rate and schema checks before a synthetic receipt response. Deliberate guard removal is restricted to locally imported test-factory configuration; the HTTP service offers no disable endpoint and does not read a mutation environment variable.

