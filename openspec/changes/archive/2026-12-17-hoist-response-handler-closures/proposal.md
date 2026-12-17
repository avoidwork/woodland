# Proposal

## Why

The `#decorateResponseBase()` method in `src/woodland.js` allocates four closures (`createErrorHandler`, `createSendHandler`, `createSetHandler`, `createStatusHandler`) plus a `res.locals` object on every request. These are constant functions that do not depend on the request, so they are pure per-request garbage and GC pressure on the hot path.

## What Changes

- Hoist the response handler creation so the closures are created once per app instance (or at module scope) and reused across requests, passing `req`/`res` at call time.
- Preserve the behavior of `res.send`, `res.set`, `res.status`, and `res.error`.
- Add/update unit tests in `tests/unit/woodland.test.js` verifying the handlers work across multiple concurrent requests.

This is a pure performance refactor: the observable behavior of the response handlers is unchanged. No spec-level behavior changes, so `skip_specs: true` is set in `.openspec.yaml`.

## Capabilities

### New Capabilities

None — pure performance refactor with no behavior change.

### Modified Capabilities

None — no spec-level behavior changes.

## Impact

- `src/woodland.js` — the `#decorateResponseBase()` method.
- `tests/unit/woodland.test.js` — existing response handler tests.
- No changes to the `create*Handler` factory functions in `src/response.js`.
