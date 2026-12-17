# Design

## Context

See proposal.md - Why. The `createLogger` factory in `src/logger.js` returns a frozen object whose `clf` method is `clf: (req, res) => clf(req, res, format)`. This wrapper unconditionally invokes the pure `clf` function, which builds the CLF string via ~10 `.replace()` calls. The `enabled` flag is already destructured in the factory scope (`const { enabled = true, ... } = config`).

## Goals / Non-Goals

**Goals:**
- Prevent the CLF string build when logging is disabled.
- Keep the guard co-located with the `enabled` flag it depends on.
- Preserve the `clf` public API contract (it remains a function on the logger object).

**Non-Goals:**
- No change to the pure exported `clf` function.
- No change to `src/woodland.js` `#decorateResponse`.
- No change to log format, levels, or the `log()` function's gating.

## Decisions

**Guard in the logger factory rather than conditionally registering the `EVT_CLOSE` handler in `#decorateResponse`.**

Rationale: The `enabled` flag lives in the `createLogger` factory scope, so the guard is co-located with its dependency. This avoids touching the request-decoration hot path in `woodland.js` and preserves the `clf` public API contract.

Alternatives considered:
- *Conditionally register `EVT_CLOSE` in `#decorateResponse`*: rejected because it couples the request-decoration path to logging config and requires threading the enabled state into `woodland.js`.
- *Guard inside the pure `clf` function*: rejected because `clf` is a pure function with no knowledge of the `enabled` flag; adding an `enabled` parameter would change its signature and break direct callers/tests.

**Return `EMPTY` when disabled.**

The only consumer of `logger.clf()` is `#decorateResponse`, which passes the result to `log()`. When disabled, `log()` no-ops, so the returned value is discarded. Returning the `EMPTY` constant (already imported in `logger.js`) avoids magic values.

## Risks / Trade-offs

- [The `clf` method on a disabled logger now returns `EMPTY` instead of a CLF string] → Acceptable: the only consumer discards the value when disabled; no other consumer relies on `clf` returning a string when logging is disabled.
- [Behavioral change if a future consumer calls `clf()` on a disabled logger expecting a string] → Mitigation: the `clf` method remains a function; only its return value when disabled changes, which is consistent with the disabled-logging contract.
