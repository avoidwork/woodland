# Design

## Overview

The `writeHead()` function currently always calls `res.getHeaders()` and creates a merged object, even when the passed `headers` argument is empty or there are no existing headers. This is unnecessary allocation and copying on the hot path.

## Approach

Short-circuit `writeHead()` when there is nothing to merge. If `headers` is empty or undefined, call `res.writeHead(res.statusCode)` directly. Only perform the `getHeaders()`/spread merge when both existing headers and passed headers are present.

## Trade-offs

- The merge must still be performed when callers pass headers that need to be combined with existing response headers (set via `setHeader`).
- The short-circuit must preserve the existing behavior of passing the status message to `writeHead`.

## Files

- `src/response.js` — the `writeHead()` function.
- `tests/unit/response.test.js` — tests for `writeHead()`.
