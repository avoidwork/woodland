# Design

## Context

See proposal.md - Why. The response lifecycle in `src/woodland.js` is split across `#onReady()`, `#onSend()`, and `#onDone()`. `#onReady()` (woodland.js:591) calls `#onSend()` (woodland.js:611), which returns a `[body, status, headers]` array destructured in `send()` (response.js:424). `#onSend` only performs 404 header cleanup. The `#onReady`/`#onDone` callbacks are bound in the constructor at woodland.js:160 via `createSendHandler(this.#onReady.bind(this), this.#onDone.bind(this))`.

## Goals / Non-Goals

**Goals:**
- Remove the `#onSend` private method and inline its 404 header cleanup into `#onReady`, producing a single linear response path.
- Preserve the `[body, status, headers]` return contract so `send()` in `src/response.js` is unchanged.
- Preserve the 404 header-omission behavior exactly (no `Allow` / `Access-Control-Allow-Methods` on 404).
- Maintain 100% line coverage.

**Non-Goals:**
- Changing the `send()` signature or the `onReady`/`onDone` callback contract.
- Modifying `#onDone()` or its no-content (204/304) `Content-Length` logic.
- Any public API, configuration, or security behavior change.

## Decisions

**Decision: Merge `#onSend` into `#onReady` rather than passing the 404 cleanup as a separate callback.**

Rationale: The issue offers two options — merge `#onSend` into `#onReady`, or pass the 404 cleanup as a single callback. Merging is preferred because it removes a method and a call hop entirely, keeping the response flow linear and readable. Passing a callback would add a parameter to `#onReady`'s signature and still leave an extra indirection. Since `#onSend`'s only logic is the 404 cleanup, inlining it directly into `#onReady` is the simplest, most direct flattening.

Alternative considered: Keep `#onSend` but have `#onReady` call it without returning an array (mutating in place). Rejected because it leaves the extra method and call hop, which is the indirection the issue targets.

**Decision: Preserve the `[body, status, headers]` return contract.**

Rationale: `send()` in `src/response.js` destructures the array returned by `onReady`. Changing this contract would require modifying `send()` and its callers, expanding the blast radius. The flattening is achieved purely within `woodland.js` by inlining the cleanup before the return, so `send()` needs no change.

**Decision: Use existing constants (`ALLOW`, `ACCESS_CONTROL_ALLOW_METHODS`, `INT_404`) from `src/constants.js`.**

Rationale: The project forbids magic values (AGENTS.md §1.4). The cleanup already uses these constants; inlining preserves them.

## Risks / Trade-offs

- [Order of operations] → The 404 cleanup must still run before the array is returned to `send()`. Inlining preserves this ordering.
- [Timing header regression] → The `#time` / `X_RESPONSE_TIME` logic in `#onReady` must be retained. It is unaffected by the merge.
- [Coverage gap] → Removing `#onSend` removes its coverage requirement, but `#onReady` must remain fully covered. Tests must exercise the 404 path through `#onReady` to maintain 100% line coverage.

## Migration Plan

No migration. This is an internal refactor with no public API or config change. Rollback is a revert of the single commit.

## Open Questions

None.
