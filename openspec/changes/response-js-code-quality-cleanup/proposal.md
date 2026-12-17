# Proposal

## Why

An audit of `src/response.js` surfaced two low-severity code-quality findings that violate the project's DRY and JSDoc conventions (AGENTS.md §1.4, §3.2): the public `getStatusText` function is missing a doc comment, and the `set-cookie` append logic is duplicated between `createCookieHandler` and `createClearCookieHandler`. Neither is a functional defect, but both should be cleaned up to keep the codebase maintainable.

## What Changes

- Add a JSDoc comment to the public `getStatusText` function in `src/response.js`.
- Extract the repeated `set-cookie` append logic shared by `createCookieHandler` and `createClearCookieHandler` into a single internal helper, per the DRY rule (no copy-paste blocks greater than three lines).

No behavior changes. This is a pure refactor and documentation cleanup.

## Capabilities

### New Capabilities

None. This is a pure refactor with no spec-level behavior change, so `skip_specs: true` is set in `.openspec.yaml`.

### Modified Capabilities

None. No requirement changes.

## Impact

- `src/response.js` — the only file modified. Adds JSDoc to `getStatusText` and introduces an internal `appendCookie` helper used by both cookie handlers.
- No public API changes; the helper is non-exported.
- Existing tests in `tests/unit/response.test.js` already cover both cookie handlers and `getStatusText`; 100% line coverage must be maintained.
