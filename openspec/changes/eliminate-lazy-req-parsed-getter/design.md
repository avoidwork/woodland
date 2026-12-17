# Design

## Context

See proposal.md - Why. The request hot path in `#decorate()` (src/woodland.js) defines `req.parsed` as a lazy `Object.defineProperty` getter that calls `parse()` → `new URL()` on first access, then re-defines the property as a writable value. This is a pure performance refactor with no observable behavior change.

## Goals / Non-Goals

**Goals:**
- Replace the lazy `Object.defineProperty` getter for `req.parsed` in `#decorate()` with an eager parse computed once and assigned as a plain writable property.
- Preserve the malformed-URL fallback in `parse()` (src/request.js lines 148-160).
- Maintain 100% line coverage and pass `npm test` / `npm run build`.
- Add unit tests verifying `req.parsed` is populated correctly for normal, host-header, and malformed-URL requests.

**Non-Goals:**
- No change to the public API, routing semantics, middleware registry, or configuration.
- No change to `parse()` in `src/request.js` beyond preserving its existing behavior.
- No new constants in `src/constants.js` (existing `parse`, `HTTP_PREFIX`, `EMPTY`, `SLASH`, `INT_8000` are reused).
- No change to the `#allows`, `route`, `#handleAllowedRoute`, or `logRoute` logic that consume `req.parsed`.

## Decisions

### Decision 1: Eager parse assigned as a plain property

In `#decorate()`, compute `const parsed = parse(req)` once and assign `req.parsed = parsed` as a plain writable property. Remove the `Object.defineProperty` getter and the re-definition entirely.

- **Alternative considered:** Keep the lazy getter but cache the parsed value more efficiently. Rejected because the getter itself is the overhead being removed — the `defineProperty` call and the getter re-check add cost on top of the parse.
- **Alternative considered:** Keep the getter but make it non-redefining. Rejected because the getter access itself still adds per-access overhead, and `req.parsed` is accessed many times per request.

### Decision 2: Preserve the malformed-URL fallback

The `parse()` function in `src/request.js` wraps `new URL()` in a try/catch and falls back to `new URL("http://localhost" + arg.url)` on failure. This behavior is preserved unchanged. The eager parse in `#decorate()` calls `parse(req)` exactly as the getter did, so the fallback path is still exercised for malformed URLs.

- **Alternative considered:** Inline the URL construction in `#decorate()`. Rejected because it duplicates the `parse()` logic and breaks DRY; `parse()` is the single source of truth for URL construction and fallback.

### Decision 3: Pure refactor → `skip_specs: true`

No spec-level behavior changes, so the change opts out of specs via `skip_specs: true` in `.openspec.yaml`. This avoids inventing a requirement purely to satisfy validation.

## Risks / Trade-offs

- [The eager parse runs on every request even when `req.parsed` is never accessed] → This is the intended trade-off: the parse is the dominant cost, and it was already being computed on first access in the hot path. Computing it eagerly once removes the getter overhead and the repeated re-definition. The parse itself is unavoidable since `req.parsed` is accessed in `#decorate`, `route`, `#handleAllowedRoute`, `#allows`, and `logRoute`.
- [Removing the getter could break code that relies on lazy evaluation] → Mitigated by verifying `req.parsed` is a URL instance with `hostname`/`pathname`/`search` available at decorate time, and by the existing test suite covering the request path.
- [New code paths may lack coverage] → Mitigated by running the full suite with 100% line coverage and adding tests for the normal, host-header, and malformed-URL `req.parsed` population.
