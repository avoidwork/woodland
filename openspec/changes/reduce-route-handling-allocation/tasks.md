# Tasks

## 1. Eliminate slice copy in route handling

- [ ] 1.1 Refactor `#handleAllowedRoute()` in `src/woodland.js` to pass the middleware iterator directly (advancing it to `result.exit`) instead of `middleware.slice(exitIndex)[Symbol.iterator]()`, and verify `middleware.slice(` no longer appears in the method and the existing `tests/unit/woodland.test.js` route-handling tests pass.

## 2. Reduce closure allocation in next()

- [ ] 2.1 Refactor `next()` in `src/middleware.js` so the immediate and non-immediate paths do not both allocate all three closures (`handleError`, `handleMiddleware`, `execute`) when only a subset is needed, preserving the `ERROR_HANDLER_LENGTH` error-handler scan, `res.send(value)` for non-function values, and `req.app?.error` invocation, and verify the `next` describe block in `tests/unit/middleware.test.js` passes.

## 3. Verification

- [ ] 3.1 Run `npm test` (lint + full suite) and verify all tests pass with 100% line coverage.
- [ ] 3.2 Run `npm run build` and verify the dist files build successfully.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
