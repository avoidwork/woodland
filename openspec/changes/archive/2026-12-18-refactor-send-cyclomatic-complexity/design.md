# Design

## Context

See proposal.md - Why. The `send()` function (src/response.js:414-481) is a single function with nested branches for pipeable bodies, range requests, error handling, and stream destruction. It computes `isPipeable` from `pipeable(method, body)` and branches accordingly. The refactor must preserve exact behavior while reducing nesting.

## Goals / Non-Goals

**Goals:**
- Decompose `send()` into named helper functions, one per distinct path.
- Reduce nesting and eliminate repeated `if (!res.headersSent)` re-checks.
- Make each path independently testable.
- Preserve existing behavior exactly (streaming, range, plain body, 416, stream-error).

**Non-Goals:**
- No public API changes or exported signature changes.
- No changes to other modules.
- No new dependencies.
- No behavior changes.

## Decisions

**Decision 1: Extract three named helpers, keep `send()` as a thin dispatcher.**
The pipeable path, the range path, and the plain-body path are distinct enough to warrant separate functions. `send()` will call `onReady`, compute `isPipeable`, and delegate.

- Alternative considered: keep a single function with early returns. Rejected because the goal is to reduce cyclomatic complexity and make each path independently testable.

**Decision 2: Helpers are module-private (not exported).**
The helpers are internal implementation details. Only `send()` needs to call them. Exporting them would expand the public surface unnecessarily. Existing tests exercise `send()` end-to-end, which covers the helpers.

- Alternative considered: export helpers for direct unit testing. Rejected because the project's existing tests already cover these paths through `send()`, and exporting internal helpers violates the "no unneeded refactoring" and minimal-surface principles.

**Decision 3: Preserve the exact stream-error and 416 semantics.**
The stream error handler must destroy the stream and end the response when headers are already sent, and call `res.error(500)` otherwise. The 416 path must call `res.error(416)` when headers are not sent, and destroy + end otherwise. These are preserved verbatim in the extracted helpers.

**Decision 4: Use existing constants only.**
All literals use constants from `src/constants.js` (`INT_416`, `INT_500`, `INT_1`, `ERROR`, `STRING`, `FUNCTION`, `TO_STRING`, `EMPTY`, etc.). No new magic values.

## Risks / Trade-offs

- [Behavior regression] → The extracted helpers preserve the exact control flow; existing tests plus new path-specific tests guard against regressions.
- [Coverage gap] → The project enforces 100% line coverage via `npm test`; new tests cover each extracted path.
- [Over-abstraction] → Only three helpers are extracted, matching the three distinct paths; no speculative abstractions.
