# Tasks

## 1. Refactor send()

- [ ] 1.1 Extract the pipeable-body path into a named helper (writeHead, stream error handler with destroy+end / res.error(500), pipe) and verify `npm test` passes
- [ ] 1.2 Extract the range-handling path for the plain-body path into a named helper (partialHeaders, buffer slice for valid req.range, res.error(416) for invalid) and verify `npm test` passes
- [ ] 1.3 Extract the plain-body path into a named helper (object-to-string conversion, non-range onDone) and verify `npm test` passes
- [ ] 1.4 Rewrite `send()` as a thin dispatcher that calls onReady, computes isPipeable, and delegates to the appropriate helper, and verify `npm test` passes

## 2. Tests

- [ ] 2.1 Add unit tests covering the pipeable path (stream piped) and verify they pass
- [ ] 2.2 Add unit tests covering the range path (valid and invalid range, 416 handling) and verify they pass
- [ ] 2.3 Add unit tests covering the plain-body path and stream-error mid-transfer (headers sent and not sent) and verify they pass
- [ ] 2.4 Add edge-case tests (empty body, HEAD request, invalid range) and verify they pass

## 3. Verification

- [ ] 3.1 Run `npm run lint` and verify it passes
- [ ] 3.2 Run `npm test` and verify 100% line coverage is maintained
- [ ] 3.3 Run `npm run build` and verify it succeeds

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
