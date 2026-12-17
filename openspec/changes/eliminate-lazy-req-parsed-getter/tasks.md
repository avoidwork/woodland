# Tasks

## 1. Replace lazy getter with eager parse

- [ ] 1.1 Refactor `#decorate()` in `src/woodland.js` to compute `const parsed = parse(req)` once and assign `req.parsed = parsed` as a plain writable property, removing the `Object.defineProperty` lazy getter and the re-definition, and verify `Object.defineProperty(req, "parsed"` no longer appears in the method and `req.host = req.parsed.hostname` / `#allows(req.parsed.pathname)` still work.

## 2. Add unit tests for req.parsed population

- [ ] 2.1 Add unit tests in `tests/unit/woodland.test.js` verifying `req.parsed` is populated as a URL instance with correct `pathname`/`hostname` for a normal request, and verify the tests pass.
- [ ] 2.2 Add unit tests verifying `req.parsed` is populated correctly for a request with a host header and for a malformed-URL request (exercising the `parse()` fallback path), and verify the tests pass.

## 3. Verification

- [ ] 3.1 Run `npm test` (lint + full suite) and verify all tests pass with 100% line coverage.
- [ ] 3.2 Run `npm run build` and verify the dist files build successfully.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
