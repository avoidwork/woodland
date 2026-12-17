# Tasks

## 1. Implement hoisted response handlers

- [ ] 1.1 Hoist the response handler closures in `#decorateResponseBase()` (src/woodland.js) so they are created once per app instance and reused across requests, passing `req`/`res` at call time. Preserve the behavior of `res.send`, `res.set`, `res.status`, and `res.error`. Verify by running the woodland unit tests.
- [ ] 1.2 Keep `res.locals = {}` allocated per request since it is request-scoped state. Verify by running the woodland unit tests.

## 2. Add unit tests

- [ ] 2.1 Add unit tests in `tests/unit/woodland.test.js` verifying the response handlers work across multiple concurrent requests. Verify by running the woodland unit tests.
- [ ] 2.2 Run `npm test` and `npm run coverage` to confirm lint passes and 100% line coverage is maintained. Verify by observing both commands exit successfully.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
