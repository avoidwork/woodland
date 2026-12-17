# Design

## Context

See proposal.md - Why. The `set()` function in `src/response.js` currently constructs a `new Headers(arg)` and iterates it with `Array.from()` on every request. The `Headers` constructor normalizes and lowercases keys — work already performed by `#buildFinalHeaders()` in `src/woodland.js` before headers reach `set()` via `#decorateResponseBase()`.

## Goals / Non-Goals

**Goals:**
- Eliminate the `new Headers(arg)` constructor round-trip in `set()` for plain-object callers.
- Preserve behavior for `Map` and `Headers` callers.
- Maintain 100% line coverage.

**Non-Goals:**
- No changes to `#buildFinalHeaders()` or `#decorateResponseBase()`.
- No changes to other response handlers.
- No spec-level behavior changes (pure refactor).

## Decisions

**Decision: Direct iteration over the source object's own keys for plain objects.**

For plain objects, iterate the object's own keys directly and call `res.setHeader(key, value)` for each, instead of constructing a `Headers` object. This avoids the constructor normalization cost on the hot path.

- *Alternative considered:* Precompute the headers array once and reuse it. Rejected because `set()` must still support arbitrary callers passing objects.

**Decision: Preserve the `Map`/`Headers` branch.**

Keep `arg instanceof Map || arg instanceof Headers` handling for callers that pass those types. These still iterate via `Array.from()` since they are already iterable collections.

**Decision: Type-check header values (string or number).**

Continue to only set header values that are strings or numbers, per the header-injection prevention rule in AGENTS.md §1.2. Use `STRING` and `NUMBER` constants from `src/constants.js`.

## Risks / Trade-offs

- [Direct iteration does not normalize/lowercase keys] → Acceptable because `#buildFinalHeaders()` already normalizes and lowercases keys before they reach `set()`.
- [Behavior change risk for non-string/non-number values] → Mitigated by preserving the type-check on values before `setHeader`.
