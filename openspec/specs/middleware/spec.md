# middleware Specification

## Purpose
Defines how Woodland registers, matches, and executes middleware. Middleware is stored per HTTP method in a registry, matched against request URIs via compiled regex patterns, and executed through an iterator-based chain with error handling. The registry supports route parameters, ignored middleware for visibility, and LRU caching of route computations.

## Requirements

### Requirement: middleware is registered per HTTP method
The middleware registry MUST store handlers grouped by HTTP method, with wildcard middleware stored under a wildcard key.

#### Scenario: registering a route stores it under its method
- **WHEN** a route is registered for GET
- **THEN** it is stored in the GET method map

#### Scenario: wildcard middleware is stored under the wildcard key
- **WHEN** wildcard middleware is registered
- **THEN** it is stored under the wildcard method key

### Requirement: route patterns are compiled to regex
The registry MUST compile each route path into an anchored regex (`^...$`) for matching, and convert `:param` segments into named capture groups.

#### Scenario: a path is compiled to an anchored regex
- **WHEN** a route path is registered
- **THEN** it is compiled to a regex anchored at start and end

#### Scenario: named parameters become capture groups
- **WHEN** a route path like `/users/:id` is registered
- **THEN** the compiled regex captures the `id` parameter

### Requirement: middleware chain executes in registration order
The `next()` function MUST execute middleware in order, passing a `next` callback to each handler.

#### Scenario: middleware executes sequentially
- **WHEN** multiple middleware handlers are registered for a route
- **THEN** they execute in registration order

#### Scenario: next can be called asynchronously
- **WHEN** a handler calls `next()` asynchronously
- **THEN** the chain continues on the next tick

### Requirement: error handling routes to error handlers
When an error is passed to `next(err)`, the chain MUST skip to the next handler with arity 4 (an error handler) or invoke the global error handler if set.

#### Scenario: error is passed to an error handler
- **WHEN** `next(err)` is called and a handler with arity 4 exists
- **THEN** that error handler is invoked with the error

#### Scenario: global error handler takes precedence
- **WHEN** `next(err)` is called and `app.error` is set
- **THEN** the global error handler is invoked

#### Scenario: no error handler results in an error response
- **WHEN** `next(err)` is called and no error handler exists
- **THEN** `res.error()` is called with the appropriate status

### Requirement: route matching supports parameters
The registry MUST detect routes containing `:param` segments and expose the compiled regex for parameter extraction.

#### Scenario: a route with params is flagged
- **WHEN** a route containing `:param` is registered
- **THEN** the route is marked as having parameters

#### Scenario: params are extracted from the pathname
- **WHEN** a request matches a parameterized route
- **THEN** the named parameters are extracted onto `req.params`

### Requirement: ignored middleware is excluded from visibility
The registry MUST track ignored middleware functions and exclude them from the visible route count.

#### Scenario: ignored middleware is not counted
- **WHEN** a handler is added to the ignored set
- **THEN** it is not counted toward visible routes

### Requirement: route computations are cached
The registry MUST cache route computation results keyed by method and URI, and bypass the cache when override is requested.

#### Scenario: route results are cached
- **WHEN** a route is computed for a method and URI
- **THEN** subsequent lookups return the cached result

#### Scenario: override bypasses the cache
- **WHEN** route computation is requested with override
- **THEN** the result is recomputed and the cache updated

### Requirement: invalid HTTP methods are rejected
The registry MUST reject registration of invalid HTTP methods and of HEAD routes (HEAD is handled via GET).

#### Scenario: registering an invalid method throws
- **WHEN** a route is registered with an invalid HTTP method
- **THEN** a `TypeError` is thrown

#### Scenario: registering a HEAD route throws
- **WHEN** a HEAD route is registered
- **THEN** a `TypeError` is thrown

### Requirement: route patterns are validated against ReDoS
The registry MUST reject route patterns that could cause catastrophic backtracking (ReDoS).

#### Scenario: a vulnerable quantifier pattern throws
- **WHEN** a route pattern containing a dangerous quantifier is registered
- **THEN** a `TypeError` is thrown

### Requirement: middleware chain terminates with an error response
When the middleware iterator is exhausted without a response, the chain MUST produce an error response with the appropriate status.

#### Scenario: exhausted chain produces an error
- **WHEN** the middleware iterator is exhausted
- **THEN** `res.error()` is called with the appropriate status
