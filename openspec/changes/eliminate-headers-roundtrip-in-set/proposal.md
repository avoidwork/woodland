# Proposal

## Why

The `set()` response handler in `src/response.js` constructs a `new Headers(arg)` object and iterates it with `Array.from()` on every request, measured at ~0.48us per request (~15% of the request path). The `Headers` constructor normalizes and lowercases keys — work the framework already performs in `#buildFinalHeaders()` in `src/woodland.js`. This is redundant work on the hot path.

## What Changes

- Replace the `new Headers(arg)` round-trip in `set()` with direct iteration over the source object's own keys, calling `res.setHeader(key, value)` for each.
- Preserve the `arg instanceof Map || arg instanceof Headers` branch for callers that pass those types.
- Continue to only set header values that are strings or numbers (header-injection prevention).
- Add/update unit tests in `tests/unit/response.test.js` verifying `set()` handles plain objects, `Map`, and `Headers` instances.

This is a pure performance refactor: the observable behavior of `set()` is unchanged. No spec-level behavior changes, so `skip_specs: true` is set in `.openspec.yaml`.

## Capabilities

### New Capabilities

None — pure performance refactor with no behavior change.

### Modified Capabilities

None — no spec-level behavior changes.

## Impact

- `src/response.js` — the `set()` function.
- `src/constants.js` — uses `INT_0`, `STRING`, `NUMBER` constants.
- `tests/unit/response.test.js` — existing `set()` tests.
- No changes to `#buildFinalHeaders()` or `#decorateResponseBase()` in `src/woodland.js`.
