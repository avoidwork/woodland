# Proposal

## Why

`#allows()` in `src/woodland.js` and `computeRoutes()` in `src/middleware.js` both regex-match the full route table for the same URI on every cache miss, performing duplicate routing work per request. `#allows()` iterates every registered method calling `#middleware.allowed()` → `checkAllowed()` → `matches()`, while `computeRoutes()` iterates the wildcard and method route maps via `reduce()`. Under a large route table this is the dominant routing cost, and the two scans are redundant.

## What Changes

- Derive the `Allow` header value from the route result produced by `computeRoutes()` instead of running a separate `#allows()` scan. `#allows()` will call `#middleware.routes(uri, method, override)` for each registered method and treat a method as allowed when `result.visible > 0` (a non-ignored handler matched).
- Remove the now-redundant `matches()` and `checkAllowed()` functions and the `allowed` registry method from `src/middleware.js`, since routing logic is consolidated into `computeRoutes()`.
- Preserve the existing `#buildAllowedList()` implicit HEAD/OPTIONS logic and the `#allows()` cache key/override semantics.

This is a pure internal refactor: the observable `Allow` header value and routing behavior are unchanged. No spec-level behavior changes, so `skip_specs: true` is set in `.openspec.yaml`.

## Capabilities

### New Capabilities

None — pure performance refactor with no behavior change.

### Modified Capabilities

None — no spec-level behavior changes.

## Impact

- `src/woodland.js` — `#allows()`, `#buildAllowedList()`, `#decorate()`.
- `src/middleware.js` — `computeRoutes()`, removal of `matches()`/`checkAllowed()`/`allowed`.
- `tests/unit/middleware.test.js` — remove tests for removed `checkAllowed`/`allowed`; add tests for new `#allows` behavior.
- `tests/unit/woodland.test.js` — allow-header correctness tests.

## Non-goals

- No change to public routing methods, CORS, or response handling.
- No change to the `Allow` header value or its omission on 404.
