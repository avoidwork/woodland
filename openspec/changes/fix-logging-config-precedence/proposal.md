# Proposal

## Why

`validateLogging()` in `src/config.js` passes environment variables as the `configValue` argument to `resolveLoggingValue()`, inverting the documented priority so that environment variables silently override explicit config values. Per the documented contract of `resolveLoggingValue(configValue, envValue, defaultValue)`, priority is config > env > default, but the callers feed it the wrong arguments.

## What Changes

- Swap the argument order at both `resolveLoggingValue` call sites in `validateLogging()` so config wins over env: `resolveLoggingValue(logging.format, envLogFormat, LOG_FORMAT)` and `resolveLoggingValue(logging.level, envLogLevel, INFO)`.
- Simplify the convoluted nested `enabled` ternary into a clear, readable expression that preserves existing semantics (env `WOODLAND_LOG_ENABLED` string "false" disables; otherwise config `logging.enabled`; otherwise default true).
- Add unit tests in `tests/unit/config.test.js` asserting config overrides env for level, format, and enabled, and that env vars still apply when config values are absent.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `logging`: The "logging is configurable" requirement changes to specify that explicit config values take precedence over environment variables, which take precedence over defaults (config > env > default).

## Impact

- `src/config.js` — `validateLogging()` argument order and `enabled` simplification.
- `tests/unit/config.test.js` — new/updated tests for config-over-env precedence.
- No API, type, or dependency changes. No security surface affected.
