# Proposal

## Why

The request hot path in `src/woodland.js` `#decorate()` defines `req.parsed` as a lazy `Object.defineProperty` getter (lines 352-363) that calls `parse()` → `new URL()` on first access. This is the single most expensive per-request operation in the framework, measured at ~0.6us per request (~20% of the ~3us request path). The getter is accessed repeatedly across the request path (`#decorate` line 371, `route` line 678, `#handleAllowedRoute` line 700, `#allows` line 258, `logRoute` line 678), and each access re-checks the getter. The lazy pattern re-defines the property on first access, adding `defineProperty` overhead on top of the parse it is trying to defer.

## What Changes

- In `#decorate()` (src/woodland.js), replace the lazy `Object.defineProperty(req, "parsed", { get() {...} })` block with an eager parse computed once: `const parsed = parse(req)` then assign `req.parsed = parsed` as a plain writable property. Remove the getter and the re-definition entirely.
- Preserve the malformed-URL fallback in `parse()` (src/request.js lines 148-160), which catches `new URL()` failures and falls back to `new URL("http://localhost" + arg.url)`.
- `req.host = req.parsed.hostname` and `#allows(req.parsed.pathname)` continue to work unchanged since `req.parsed` remains a URL instance with `hostname`/`pathname`/`search` available.
- Add unit tests in `tests/unit/woodland.test.js` (and/or `tests/unit/request.test.js`) verifying `req.parsed` is populated correctly for a normal request, a request with a host header, and a malformed-URL request (fallback path).

This is a pure performance refactor with no observable behavior change. No spec-level behavior changes, so `skip_specs: true` is set in `.openspec.yaml`.

## Capabilities

### New Capabilities

None. This is a pure refactor with no new system behavior.

### Modified Capabilities

None. No existing spec-level requirements change.

## Impact

- `src/woodland.js` — `#decorate()` (lines 352-363): replace lazy getter with eager `req.parsed = parse(req)`.
- `src/request.js` — `parse()` unchanged; fallback preserved.
- `src/constants.js` — existing constants reused; no new constants required.
- Tests: `tests/unit/woodland.test.js` and `tests/unit/request.test.js` must continue to pass with 100% line coverage; add tests for normal, host-header, and malformed-URL `req.parsed` population.
- No public API, dependency, or configuration changes.
