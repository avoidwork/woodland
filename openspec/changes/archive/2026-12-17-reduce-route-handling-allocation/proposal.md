# Proposal

## Why

The route handling hot path in `#handleAllowedRoute()` allocates a new array on every served request via `middleware.slice(exitIndex)`, and the `next()` function in `src/middleware.js` allocates three closures on every invocation even when the immediate and non-immediate paths do not both need all three. This per-request allocation is pure overhead on the framework's primary serving path.

## What Changes

- Eliminate the `middleware.slice(exitIndex)` array copy in `#handleAllowedRoute()` by passing the middleware iterator directly and advancing it to the exit index without copying.
- Reduce closure creation in `next()` so the immediate and non-immediate paths do not both allocate all three closures (`handleError`, `handleMiddleware`, `execute`) when only a subset is needed.
- Preserve the public `next(req, res, middleware, immediate = false)` signature and all routing/error-handling semantics.

This is a pure performance refactor with no observable behavior change. No spec-level behavior changes, so `skip_specs: true` is set in `.openspec.yaml`.

## Capabilities

### New Capabilities

None. This is a pure refactor with no new system behavior.

### Modified Capabilities

None. No existing spec-level requirements change.

## Impact

- `src/woodland.js` — `#handleAllowedRoute()` (lines 686-698): remove the slice copy.
- `src/middleware.js` — `next()` (lines 72-130): reduce closure allocation.
- `src/constants.js` — existing constants (`FUNCTION`, `ERROR_HANDLER_LENGTH`, `INT_0`) reused; no new constants required.
- Tests: `tests/unit/middleware.test.js` and `tests/unit/woodland.test.js` must continue to pass with 100% line coverage.
- No public API, dependency, or configuration changes.
