# Tasks

## 1. Flatten the response lifecycle

- [x] 1.1 In `src/woodland.js`, remove the `#onSend` private method and inline its 404 header cleanup (deleting `ALLOW` and `ACCESS_CONTROL_ALLOW_METHODS` from the headers object and calling `res.removeHeader()` for both) directly into `#onReady`, preserving the `[body, status, headers]` return. Verify `#onSend` no longer exists and `#onReady` returns the array after the cleanup.

## 2. Tests

- [x] 2.1 Add/update unit tests covering the 404 path through `#onReady` so that 404 responses omit the `Allow` and `Access-Control-Allow-Methods` headers, both with and without CORS. Verify the relevant test file passes.
- [x] 2.2 Add/update tests confirming normal (200), 404, and CORS responses behave identically, including 204/304 no-content responses. Verify the relevant test file passes.

## 3. Verification

- [x] 3.1 Run the targeted test files and `npm run lint`; verify they pass with no regressions.
- [x] 3.2 Run `npm test` (full suite with 100% line coverage) and `npm run build`; verify both pass.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
