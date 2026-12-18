# Proposal

## Why

The `writeHead()` response handler in `src/response.js` always calls `res.getHeaders()` and spreads `{ ...existing, ...headers }` on every send, producing a full header-object copy per response even when there are no headers to merge. This is unnecessary allocation and copying on the hot path.

## What Changes

- Short-circuit `writeHead()` when there is nothing to merge: if `headers` is empty or undefined, call `res.writeHead(res.statusCode)` directly without the `getHeaders()`/spread dance.
- Only perform the merge when both existing headers and passed headers are present.
- Add/update unit tests in `tests/unit/response.test.js` verifying `writeHead()` works with no headers, with headers, and with existing response headers.

This is a pure performance refactor: the observable behavior of `writeHead()` is unchanged. No spec-level behavior changes, so `skip_specs: true` is set in `.openspec.yaml`.

## Capabilities

### New Capabilities

None — pure performance refactor with no behavior change.

### Modified Capabilities

None — no spec-level behavior changes.

## Impact

- `src/response.js` — the `writeHead()` function.
- `tests/unit/response.test.js` — existing `writeHead()` tests.
- No changes to `#onDone()` in `src/woodland.js`.
