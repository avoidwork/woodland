# Proposal

## Why

The `send()` function in `src/response.js` has high cyclomatic complexity, with deeply nested branches for pipeable bodies, range requests, error handling, and stream destruction, plus several repeated `if (!res.headersSent)` re-checks. This makes the function hard to follow, hard to test exhaustively, and easy to break when adding new response types.

## What Changes

- Extract the pipeable-body path into a named helper that handles `writeHead`, the stream error handler (destroy + end when headers are already sent, `res.error(500)` otherwise), and piping.
- Extract the range-handling logic for the plain-body path into a named helper that computes `partialHeaders`, slices the buffer for a valid `req.range`, and calls `res.error(416)` for an invalid range.
- Extract the plain-body path into a named helper that handles object-to-string conversion and the non-range `onDone` call.
- Keep `send()` as a thin dispatcher that calls `onReady`, computes `isPipeable`, and delegates to the appropriate helper.
- Add unit tests covering each extracted path: pipeable, range, plain body, stream error, and 416 handling.

This is a pure refactor: no behavior changes, no public API changes, no new security surface.

## Capabilities

### New Capabilities

None. This is a pure refactor with no spec-level behavior change, so `skip_specs: true` is set in `.openspec.yaml`.

### Modified Capabilities

None.

## Impact

- `src/response.js` — the `send()` function is decomposed into named helpers.
- `tests/unit/response.test.js` — new tests covering each extracted path.
- No new dependencies. No changes to other modules. No public API changes.
