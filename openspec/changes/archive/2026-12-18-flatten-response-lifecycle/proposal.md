# Proposal

## Why

The response lifecycle in `src/woodland.js` is split across three private methods — `#onReady()`, `#onSend()`, and `#onDone()` — which adds indirection and makes the response flow hard to follow. `#onReady()` calls `#onSend()`, which returns a `[body, status, headers]` array that is destructured in `send()` (response.js:424). `#onSend` only performs 404 header cleanup (deleting the `Allow` and `Access-Control-Allow-Methods` headers), which is a small amount of logic for a separate method. This change flattens the lifecycle by merging `#onSend` into `#onReady`, producing a clear linear path.

## What Changes

- Remove the `#onSend` private method from `src/woodland.js`.
- Inline its 404 header cleanup (deleting `ALLOW` and `ACCESS_CONTROL_ALLOW_METHODS` from the headers object and removing them from the response) directly into `#onReady`.
- Preserve the `[body, status, headers]` return contract so `send()` in `src/response.js` is unchanged.
- Retain the `#time` / `X_RESPONSE_TIME` timing logic in `#onReady`.
- No public API, dependency, or security-surface changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This is a pure internal refactor with no spec-level behavior change: the 404 header-omission behavior is preserved exactly. The change opts out of specs via `skip_specs: true` in `.openspec.yaml`.

## Non-goals

- Changing the `send()` signature or the `onReady`/`onDone` callback contract in `src/response.js`.
- Modifying `#onDone()` or its no-content (204/304) `Content-Length` logic.
- Any public API, configuration, or security behavior change.
- Introducing new dependencies or abstractions.

## Impact

- `src/woodland.js` — remove `#onSend`, inline its 404 cleanup into `#onReady`.
- `src/response.js` — read-only reference; the `send()` destructuring at line 424 is unchanged.
- Tests — update/add tests in `tests/unit/` and `tests/integration/` to verify 404 responses omit `Allow` and `Access-Control-Allow-Methods` (with and without CORS), and that normal, 404, and CORS responses behave identically. Edge cases: 204/304 no-content responses.
