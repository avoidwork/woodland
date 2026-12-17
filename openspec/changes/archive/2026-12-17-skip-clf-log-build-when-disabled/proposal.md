# Proposal

## Why

The request-close logging path performs significant work even when logging is disabled. On every request, the `EVT_CLOSE` handler in `src/woodland.js` `#decorateResponse` evaluates `this.#logger.clf(req, res)`, which builds a full common-log-format string via ~10 `.replace()` calls and string concatenation in `src/logger.js` — *before* `log()` checks the `enabled` flag. When logging is off (the common production configuration), all that work is discarded. This runs on the hot path for every request that completes.

## What Changes

- Guard the CLF computation in `src/logger.js` so the expensive common-log-format string build is not executed when logging is disabled.
- The `createLogger` factory's `clf` method returns `EMPTY` when `enabled` is `false`, without invoking the pure `clf` function.
- When `enabled` is `true`, the `clf` method behaves exactly as before.
- No change to log format, log levels, or the `log()` function's enabled/level gating.

## Capabilities

### New Capabilities

None. This is a pure performance optimization with no spec-level behavior change — observable logging output is unchanged. `skip_specs: true` is set in `.openspec.yaml`.

### Modified Capabilities

None.

## Impact

- `src/logger.js` — guard the `clf` wrapper in `createLogger` behind the `enabled` flag.
- `tests/unit/logger.test.js` — add a test asserting `clf` returns `EMPTY` when `enabled: false`.
- No change to `src/woodland.js`; the `EVT_CLOSE` handler continues to call `this.#logger.clf(req, res)`.
