# routing Specification

## Purpose
Defines how Woodland registers HTTP routes and resolves incoming requests to middleware handlers. Routing is the core dispatch mechanism: the `woodland()` factory returns a `Woodland` instance, and HTTP methods are registered via chainable methods (`get`, `post`, `put`, etc.) that ultimately call `use()`. The `route(req, res)` method is the HTTP request handler that decorates the request, validates CORS and method allowance, and executes the matching middleware chain.

## Requirements

### Requirement: woodland factory creates a bound route handler
The `woodland(config)` factory function MUST return a `Woodland` instance whose `route` method is bound to the instance, so it can be passed directly to `http.createServer()`.

#### Scenario: Factory returns a Woodland instance
- **WHEN** `woodland()` is called
- **THEN** it returns an instance of `Woodland` extending `EventEmitter`

#### Scenario: route is bound to the instance
- **WHEN** `woodland()` is called
- **THEN** the returned `app.route` is bound to `app`, so calling `app.route(req, res)` works without a receiver

### Requirement: HTTP method registration methods return the instance for chaining
The `get`, `post`, `put`, `delete`, `patch`, `options`, `connect`, and `trace` methods MUST register middleware for their respective HTTP method and return the `Woodland` instance for chaining.

#### Scenario: get registers a GET route
- **WHEN** `app.get("/users", handler)` is called
- **THEN** a GET route for `/users` is registered with `handler`

#### Scenario: registration methods return the instance
- **WHEN** `app.get("/a", h1).post("/b", h2)` is called
- **THEN** both routes are registered and chaining is supported

#### Scenario: registering a route without a handler throws
- **WHEN** `app.get("/users")` is called with only a path string and no handler
- **THEN** a `TypeError` is thrown indicating a middleware function is required

### Requirement: always registers wildcard middleware for all methods
The `always(...args)` method MUST register middleware that applies to all HTTP methods (wildcard), and MUST ignore the middleware for route-visibility counting.

#### Scenario: always registers a wildcard route
- **WHEN** `app.always(handler)` is called
- **THEN** `handler` is registered as wildcard middleware applying to all methods

#### Scenario: always middleware is ignored for visibility
- **WHEN** `app.always(handler)` is called
- **THEN** `handler` is added to the ignored set so it does not count toward visible routes

### Requirement: use registers middleware with an optional method
The `use(rpath, ...fn)` method MUST register middleware for a route path, where the last argument may be an HTTP method string (defaulting to GET).

#### Scenario: use with a path and handler defaults to GET
- **WHEN** `app.use("/path", handler)` is called
- **THEN** `handler` is registered for GET on `/path`

#### Scenario: use with an explicit method string
- **WHEN** `app.use("/path", handler, "POST")` is called
- **THEN** `handler` is registered for POST on `/path`

### Requirement: route resolves the matching middleware chain
The `route(req, res)` method MUST decorate the request, determine allowed methods, validate CORS, and dispatch to the matching middleware chain for the request method.

#### Scenario: HEAD requests are handled as GET
- **WHEN** a request with method `HEAD` is routed
- **THEN** it is dispatched using the GET route handlers

#### Scenario: allowed method dispatches to handlers
- **WHEN** a GET request matches a registered GET route
- **THEN** the matching middleware chain is executed

#### Scenario: disallowed method returns an error status
- **WHEN** a request method is not in the allowed list for the URI
- **THEN** `res.error()` is called with the appropriate status (404 or 405)

#### Scenario: cross-origin request without CORS is rejected
- **WHEN** a request has an origin host differing from the request host and CORS is not allowed
- **THEN** `res.error(403)` is called

### Requirement: routes returns route information for a URI
The `routes(uri, method, override)` method MUST return route information including the matched middleware array, exit index, and parameter extraction regex.

#### Scenario: routes returns middleware for a matching URI
- **WHEN** `app.routes("/users", "GET")` is called for a registered route
- **THEN** it returns an object with the matched middleware array

#### Scenario: routes supports cache override
- **WHEN** `app.routes("/users", "GET", true)` is called
- **THEN** the route is recomputed bypassing the cache

### Requirement: list returns registered routes for a method
The `list(method, type)` method MUST return the registered routes for a given HTTP method, as an array of paths or an object keyed by path.

#### Scenario: list returns array of route paths
- **WHEN** `app.list("get", "array")` is called
- **THEN** it returns an array of registered GET route paths

#### Scenario: list returns object of route paths
- **WHEN** `app.list("get", "object")` is called
- **THEN** it returns an object keyed by route path

### Requirement: trace is disabled by default
The `trace(...args)` method MUST be a no-op when `disableTrace` is true (the default), to prevent XST attacks.

#### Scenario: trace is a no-op when disabled
- **WHEN** `app.trace("/path", handler)` is called with default config
- **THEN** no TRACE route is registered and the instance is returned

#### Scenario: trace registers when enabled
- **WHEN** `app.trace("/path", handler)` is called with `disableTrace: false`
- **THEN** a TRACE route is registered
