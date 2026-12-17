# Design

## Context

See proposal.md - Why. `src/response.js` contains two low-severity quality findings: `getStatusText` lacks a JSDoc comment, and the `set-cookie` append block is duplicated between `createCookieHandler` and `createClearCookieHandler`. The change is confined to `src/response.js` and is a pure refactor with no behavior change.

## Goals / Non-Goals

**Goals:**
- Add a JSDoc comment to `getStatusText` consistent with sibling functions in the file.
- Extract the duplicated `set-cookie` append block into a single internal helper used by both cookie handlers.
- Preserve exact existing behavior (array and non-array `getHeader` handling) and maintain 100% line coverage.

**Non-Goals:**
- No change to the public API surface (the helper is non-exported).
- No broader refactor of the cookie serialization path (`serializeCookie` is untouched).
- No spec-level behavior change (hence `skip_specs: true`).

## Decisions

- **Internal helper `appendCookie(res, cookieValue)`:** Extract the 4-line duplicated block into a single non-exported function. This follows the file's existing internal-function pattern (`parseRangeHeader`, `isSafeRedirectUri`), which are non-exported with JSDoc. Alternatives considered: a shared exported utility (rejected — expands the public API unnecessarily, YAGNI) and a class-based approach (rejected — over-engineering for two call sites).
- **JSDoc on `getStatusText`:** Document the `status` parameter (number) and return value (string), matching the style of `getStatus` and `mime`.
- **Behavior preservation:** The helper is a pure extraction — identical logic, identical ordering, identical handling of array vs. string header values. No constants are introduced beyond what already exists in the file.

## Risks / Trade-offs

- [Regression in cookie header handling] → The helper is a verbatim extraction; the existing tests in `tests/unit/response.test.js` covering both handlers (including non-array `getHeader` cases) must pass unchanged.
- [Coverage drop] → No new branches are introduced; the helper's lines are exercised by the existing cookie-handler tests, so 100% line coverage is maintained.
