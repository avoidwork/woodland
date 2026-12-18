# Design

## Overview

The cache-miss path in `#allows()` and `computeRoutes()` allocates `Array.from(map.values())` per call and iterates every route. This is wasteful when the goal is to find a single matching route.

## Approach

- Replace `Array.from(map.values())` with direct `Map` iteration (`for...of` over the map) to avoid per-call array allocation.
- Short-circuit `matches()` to return early once a matching non-ignored handler is found.
- Preserve the existing behavior of `reduce()` for collecting all matching middleware handlers.

## Trade-offs

- Direct `Map` iteration is equivalent in behavior to `Array.from(map.values())` but avoids the intermediate array allocation.
- Short-circuiting `matches()` is safe because it only needs to determine whether *any* non-ignored handler matches.

## Files

- `src/middleware.js` — `reduce()`, `matches()`, `computeRoutes()`.
- `src/woodland.js` — `#allows()`.
- `tests/unit/middleware.test.js` — route matching tests.
