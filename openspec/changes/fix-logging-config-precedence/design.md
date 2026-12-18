# Design

## Context

See proposal.md - Why. The bug is confined to `validateLogging()` in `src/config.js`, which feeds environment variables into the `configValue` slot of `resolveLoggingValue()`, inverting the documented config > env > default priority. The `resolveLoggingValue` helper itself is correct and must not change.

## Goals / Non-Goals

**Goals:**
- Restore config > env > default precedence for `logging.level`, `logging.format`, and `logging.enabled`.
- Simplify the convoluted `enabled` ternary into a readable expression without changing behavior.

**Non-Goals:**
- No changes to `resolveLoggingValue`.
- No changes to the logger module, other config fields, or the public API/types.

## Decisions

**Decision 1: Swap argument order at both call sites.**
The fix is to pass the config value as the first argument and the env value as the second: `resolveLoggingValue(logging.format, envLogFormat, LOG_FORMAT)` and `resolveLoggingValue(logging.level, envLogLevel, INFO)`. This aligns the callers with the helper's documented contract. Alternative considered: modifying the helper to accept swapped semantics — rejected because the helper's contract is correct and used elsewhere.

**Decision 2: Simplify the `enabled` computation using `resolveLoggingValue`.**
Replace the nested ternary with a call to `resolveLoggingValue(logging.enabled, envLogEnabled, TRUE)`, then coerce the resolved value to a boolean. The env var is a string (`"false"` disables), so the resolved env value must be compared against `FALSE` to preserve the existing "string false disables" semantics. This keeps the precedence logic uniform across all three fields and removes the nested ternary.

## Risks / Trade-offs

- [Env string coercion] → The env `WOODLAND_LOG_ENABLED` is a string; comparing the resolved value against `FALSE` preserves the existing behavior where only the literal string `"false"` disables. Covered by tests.
- [Cross-test env contamination] → Tests must restore/delete env vars in `finally` blocks. Covered by test hygiene.

## Migration Plan

No migration required. This is a bug fix restoring documented behavior; no config or API changes.

## Open Questions

None.
