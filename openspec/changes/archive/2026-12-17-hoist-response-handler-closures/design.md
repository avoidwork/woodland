# Design

## Overview

The `#decorateResponseBase()` method currently allocates four closures on every request. These closures are created by the `create*Handler` factory functions in `src/response.js`, which return functions that only need `req`/`res` at call time — they do not capture request-specific state at creation.

## Approach

Hoist the handler creation so the closures are created once per app instance and reused. The `create*Handler` factories take `req`/`res` as arguments at call time, so the closures can be created once and bound to the current request/response at invocation.

The cleanest approach is to create the handler closures once per `Woodland` instance (in the constructor or a lazily-initialized field) and reuse them in `#decorateResponseBase()`, passing the current `req`/`res` when assigning to the response object.

## Trade-offs

- The handlers must be created per app instance (not module scope) because `createErrorHandler` captures the emitter (`this`) and `exposeErrorMessages` config, which are instance-specific.
- `res.locals = {}` must still be allocated per request since it is request-scoped state.

## Files

- `src/woodland.js` — `#decorateResponseBase()` and the new hoisted handler creation.
- `tests/unit/woodland.test.js` — tests for the response handlers.
