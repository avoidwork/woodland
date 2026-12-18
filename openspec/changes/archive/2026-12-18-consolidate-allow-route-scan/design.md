# Design

## Context

See proposal.md — Why. `#allows()` in `src/woodland.js` currently determines the `Allow` header by iterating every registered method and calling `#middleware.allowed()` → `checkAllowed()` → `matches()`, which regex-tests the wildcard and method route maps. `computeRoutes()` in `src/middleware.js` performs the same regex scan over the same maps via `reduce()` when the route is computed for the request. On a cache miss both scans run for the same URI, duplicating routing work.

## Goals / Non-Goals

**Goals:**
- Make `computeRoutes()` the single place that scans the route table for a URI.
- Derive the `Allow` header from the `computeRoutes()` result (`result.visible > 0`).
- Remove the now-redundant `matches()`, `checkAllowed()`, and `allowed` registry method.

**Non-Goals:**
- No change to public routing methods, CORS, or response handling.
- No change to the `Allow` header value or its omission on 404.

## Decisions

**Decision: Use `result.visible > 0` as the "allowed" signal.**
`computeRoutes()` already computes `visible`, the count of non-ignored handlers that matched the URI for a given method (via `reduce()` over the wildcard map and, when `method !== WILDCARD`, the method map). This is exactly the semantics of the current `matches()`: a method is allowed if any non-ignored handler matches the wildcard map or the method map. Reusing `visible` avoids a second scan and keeps the "allowed" determination consistent with what actually gets routed.
- Alternative considered: add a boolean `allowed` field to the `computeRoutes()` result. Rejected — `visible > 0` already encodes the same information without expanding the result shape.

**Decision: Remove `matches()`, `checkAllowed()`, and the `allowed` registry method.**
Once `#allows()` derives its result from `computeRoutes()`, `checkAllowed()`/`matches()` have no remaining callers (the `allowed` registry method is only used by `#allows()`). Keeping them would be dead code. Removing them keeps routing logic in a single place.
- Alternative considered: keep `checkAllowed()` as a thin wrapper over `computeRoutes()`. Rejected — it would still be an unused public export and violate the "single place" goal.

**Decision: Preserve `#allows()` cache key and override semantics.**
`#allows()` keeps its `${DELIMITER}${uri}` cache key and `override` cache-bypass behavior. Each method's `computeRoutes()` call uses the shared `#cache` (via `#middleware.routes`), so route results are cached per `method${DELIMITER}${uri}` key. The `#allows()` result is cached separately under the URI-only key. This preserves existing caching behavior exactly.

## Risks / Trade-offs

- [Removing `checkAllowed`/`matches` breaks external consumers] → These are internal exports used only by `#allows()`; the public API (`app.allowed` is not exposed in `types/woodland.d.ts`) is unchanged. Verify no other callers via grep before removal.
- [`visible` semantics diverge from `matches` for ignored middleware] → Both count only non-ignored handlers; `computeRoutes` computes `visible` by checking `ignored.has()`, matching `matches()`. Covered by tests.
- [Cache key collision between `#allows` and `computeRoutes`] → `#allows` uses `${DELIMITER}${uri}` and `computeRoutes` uses `${method}${DELIMITER}${uri}`; distinct keys, no collision.

## Migration Plan

No migration — internal refactor with no public API or data model change. Rollback is a revert of the change.

## Open Questions

None.
