# Proposal

## Why

On a cache miss, `#allows()` iterates all registered methods calling `checkAllowed` → `matches`, which does `Array.from(map.values())` plus a regex test per route. Measured at ~0.52us for 50 routes, scaling linearly with route count. The first request to each new path pays this cost.

## What Changes

- Optimize the cache-miss path in `#allows()`/`computeRoutes()` by avoiding the `Array.from(map.values())` allocation per call and short-circuiting `matches()` once a matching non-ignored handler is found.
- Add/update unit tests in `tests/unit/middleware.test.js` verifying allowed-method determination for various route configurations.

This is a pure performance refactor: the observable behavior of route matching is unchanged. No spec-level behavior changes, so `skip_specs: true` is set in `.openspec.yaml`.

## Capabilities

### New Capabilities

None — pure performance refactor with no behavior change.

### Modified Capabilities

None — no spec-level behavior changes.

## Impact

- `src/middleware.js` — `reduce()`, `matches()`, and `computeRoutes()`.
- `src/woodland.js` — `#allows()`.
- `tests/unit/middleware.test.js` — existing route matching tests.
