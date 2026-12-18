# Tasks

## 1. Consolidate allow computation into route computation

- [x] 1.1 In `src/woodland.js`, rewrite `#allows()` to derive the allowed-method set from `this.#middleware.routes(uri, method, override)` (which delegates to `computeRoutes`), treating a method as allowed when `result.visible > 0`, and keep the existing `${DELIMITER}${uri}` cache key and `override` semantics. Verify by running the woodland unit tests.
- [x] 1.2 In `src/middleware.js`, remove the now-unused `matches()` and `checkAllowed()` functions and the `allowed` registry method from `createMiddlewareRegistry()`. Verify by running the middleware unit tests and confirming no remaining callers via grep.

## 2. Update and add tests

- [x] 2.1 In `tests/unit/middleware.test.js`, remove the `checkAllowed` and `allowed` describe blocks and any imports of the removed exports. Verify by running the middleware unit tests.
- [x] 2.2 In `tests/unit/woodland.test.js`, add tests asserting the `Allow` header value is correct for GET/HEAD/OPTIONS, for methods with no matching route, for wildcard-only routes, for empty/single/many route tables, and that ignored middleware does not make a method appear allowed. Verify by running the woodland unit tests.
- [x] 2.3 Run `npm test` and `npm run build` to confirm lint passes, 100% line coverage is maintained, and the build succeeds. Verify by observing both commands exit successfully.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
