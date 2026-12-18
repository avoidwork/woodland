# Tasks

## 1. Implement writeHead() short-circuit

- [x] 1.1 Short-circuit `writeHead()` (src/response.js) so it calls `res.writeHead(res.statusCode)` directly when `headers` is empty or undefined, avoiding the `getHeaders()`/spread merge. Verify by running the response unit tests.
- [x] 1.2 Preserve the merge behavior when both existing headers and passed headers are present. Verify by running the response unit tests.

## 2. Add unit tests

- [x] 2.1 Add unit tests in `tests/unit/response.test.js` verifying `writeHead()` works with no headers, with headers, and with existing response headers. Verify by running the response unit tests.
- [x] 2.2 Run `npm test` and `npm run coverage` to confirm lint passes and 100% line coverage is maintained. Verify by observing both commands exit successfully.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
