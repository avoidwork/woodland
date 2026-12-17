# Tasks

## 1. Guard CLF build

- [ ] 1.1 Guard the `clf` wrapper in `createLogger` behind the `enabled` flag in `src/logger.js`, returning `EMPTY` when disabled, and verify the `tests/unit/logger.test.js` suite passes
- [ ] 1.2 Add a test in `tests/unit/logger.test.js` asserting `clf` returns `EMPTY` when `enabled: false` and the full CLF string when enabled, and verify the test passes

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
