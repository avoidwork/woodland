# Tasks

## 1. Fix logging config precedence

- [ ] 1.1 In `src/config.js` `validateLogging()`, swap the argument order at both `resolveLoggingValue` call sites so config wins over env: `resolveLoggingValue(logging.format, envLogFormat, LOG_FORMAT)` and `resolveLoggingValue(logging.level, envLogLevel, INFO)`. Verify by running the config unit tests.
- [ ] 1.2 Simplify the `enabled` computation in `validateLogging()` by replacing the nested ternary with a `resolveLoggingValue(logging.enabled, envLogEnabled, TRUE)` call coerced to a boolean, preserving the existing "string false disables" semantics. Verify by running the config unit tests.

## 2. Add unit tests

- [ ] 2.1 In `tests/unit/config.test.js`, update the existing "should prioritize environment variables over config" test to assert config overrides env for level, format, and enabled. Verify by running the config unit tests.
- [ ] 2.2 Add tests asserting config `logging.level` overrides `WOODLAND_LOG_LEVEL`, config `logging.format` overrides `WOODLAND_LOG_FORMAT`, and config `logging.enabled` overrides `WOODLAND_LOG_ENABLED`, plus that env vars still apply when config values are absent. Ensure env vars are cleaned up in `finally` blocks. Verify by running the config unit tests.

## 3. Verify

- [ ] 3.1 Run the config unit tests and confirm they pass. Verify `npm test` passes with 100% line coverage.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
