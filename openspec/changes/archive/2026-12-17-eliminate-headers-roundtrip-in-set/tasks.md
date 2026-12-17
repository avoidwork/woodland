# Tasks

## 1. Implement set() optimization

- [x] 1.1 Replace the `new Headers(arg)` round-trip in `set()` (src/response.js) with direct iteration over the source object's own keys, calling `res.setHeader(key, value)` for each, while preserving the `arg instanceof Map || arg instanceof Headers` branch. Verify by running the response unit tests.
- [x] 1.2 Continue to only set header values that are strings or numbers, using `STRING` and `NUMBER` constants from `src/constants.js`. Verify by running the response unit tests.

## 2. Add unit tests

- [x] 2.1 Add unit tests in `tests/unit/response.test.js` verifying `set()` handles plain objects, `Map`, and `Headers` instances, including non-string/non-number value filtering. Verify by running the response unit tests.
- [x] 2.2 Run `npm test` and `npm run coverage` to confirm lint passes and 100% line coverage is maintained. Verify by observing both commands exit successfully.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
