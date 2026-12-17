# Design

## Context

See proposal.md - Why. The route handling hot path in `#handleAllowedRoute()` (src/woodland.js) copies the middleware array per request, and `next()` (src/middleware.js) allocates three closures per invocation. This is a pure performance refactor with no observable behavior change.

## Goals / Non-Goals

**Goals:**
- Remove the per-request `middleware.slice(exitIndex)` array allocation in `#handleAllowedRoute()`.
- Reduce closure allocation in `next()` so the immediate and non-immediate paths do not both allocate all three closures when only a subset is needed.
- Preserve the public `next(req, res, middleware, immediate = false)` signature and all routing/error-handling semantics.
- Maintain 100% line coverage and pass `npm test` / `npm run build`.

**Non-Goals:**
- No change to the public API, routing semantics, middleware registry, or configuration.
- No new constants in `src/constants.js` (existing `FUNCTION`, `ERROR_HANDLER_LENGTH`, `INT_0` are reused).
- No change to the `computeRoutes` / `reduce` routing logic.

## Decisions

### Decision 1: Pass the iterator directly instead of slicing

In `#handleAllowedRoute()`, the exit chain currently does `middleware.slice(exitIndex)[Symbol.iterator]()`. Instead, create an iterator over `middleware` and advance it `exitIndex` times before handing it to `next()`. This removes the per-request array allocation while preserving the exact ordering and error-handler semantics.

- **Alternative considered:** Keep the slice. Rejected because it allocates a new array on every request, which is the exact overhead being removed.
- **Alternative considered:** Change `next()` to accept an offset. Rejected because it changes the public signature and couples `next()` to array indexing; advancing the iterator at the call site keeps `next()` unchanged.

### Decision 2: Reduce closure allocation in `next()`

The `execute` closure is self-referential (it passes itself as `nextFn` to middleware and error handlers), so it cannot be fully eliminated. The refactor avoids allocating closures that are not needed for the chosen immediate/non-immediate path. The immediate path (exit chain) and the non-immediate path (main chain) should not both allocate all three closures when only a subset is needed.

- **Alternative considered:** Keep all three closures always. Rejected because it allocates closures that are not needed for the chosen path.
- **Constraint:** The `execute` recursion must be preserved — it is the mechanism by which the middleware chain advances.

### Decision 3: Pure refactor → `skip_specs: true`

No spec-level behavior changes, so the change opts out of specs via `skip_specs: true` in `.openspec.yaml`. This avoids inventing a requirement purely to satisfy validation.

## Risks / Trade-offs

- [Iterator advancement loop adds a small loop over `exitIndex` elements] → This is O(n) but avoids the O(n) array allocation and copy; net allocation reduction on the hot path. The loop runs only for the exit chain, which is typically short.
- [Refactoring `next()` could break error-handler scanning or the `req.app?.error` path] → Mitigated by preserving the exact `ERROR_HANDLER_LENGTH` scan and `req.app?.error` invocation, and by the existing test suite in `tests/unit/middleware.test.js` covering these paths.
- [New code paths may lack coverage] → Mitigated by running the full suite with 100% line coverage and adding tests for any new branches.
