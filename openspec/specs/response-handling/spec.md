# response-handling Specification

## Purpose
Defines how Woodland decorates and produces HTTP responses. The framework decorates the response with `send`, `json`, `redirect`, `error`, `set`, `status`, `header`, `cookie`, `clearCookie`, and `locals`. It handles body serialization, status codes, headers, streaming, and range requests. (Cookie serialization and writeHead header merging are covered by the `cookie-handling` and `response-writing` specs.)

## Requirements

### Requirement: responses are decorated with framework methods
The framework MUST decorate each response with `send`, `json`, `redirect`, `error`, `set`, `status`, `header`, `cookie`, `clearCookie`, and `locals`.

#### Scenario: response is decorated with send
- **WHEN** a request is routed
- **THEN** `res.send` is available

#### Scenario: response is decorated with json
- **WHEN** a request is routed
- **THEN** `res.json` is available

#### Scenario: response is decorated with status
- **WHEN** a request is routed
- **THEN** `res.status` is available

#### Scenario: response is decorated with locals
- **WHEN** a request is routed
- **THEN** `res.locals` is an empty object

### Requirement: send writes a response body
The `send(body, status, headers)` method MUST write the response body with the given status and headers, setting content length and ending the response.

#### Scenario: send writes a string body
- **WHEN** `res.send("hello")` is called
- **THEN** the response body is written and the response is ended

#### Scenario: send sets the content length
- **WHEN** `res.send("hello")` is called
- **THEN** the `Content-Length` header is set to the body byte length

#### Scenario: send respects the status code
- **WHEN** `res.send("body", 201)` is called
- **THEN** the response status code is 201

### Requirement: json serializes and sends JSON
The `json(body, status, headers)` method MUST serialize the body to JSON and send it with a JSON content type.

#### Scenario: json sends serialized JSON
- **WHEN** `res.json({ a: 1 })` is called
- **THEN** the response body is `{"a":1}` with a JSON content type

#### Scenario: json defaults to the current status
- **WHEN** `res.json({ a: 1 })` is called
- **THEN** the response uses the current status code

### Requirement: status sets the response status code
The `status(code)` method MUST set the response status code and return the response for chaining.

#### Scenario: status sets the code
- **WHEN** `res.status(404)` is called
- **THEN** the response status code is 404

#### Scenario: status returns the response for chaining
- **WHEN** `res.status(201).json({})` is called
- **THEN** chaining is supported

### Requirement: set sets response headers
The `set(headers)` method MUST set the given headers on the response, accepting an object, Map, or Headers.

#### Scenario: set applies headers from an object
- **WHEN** `res.set({ "x-test": "1" })` is called
- **THEN** the `x-test` header is set

#### Scenario: set ignores non-string/number values
- **WHEN** `res.set({ "x-test": { nested: true } })` is called
- **THEN** the non-scalar header value is ignored

### Requirement: redirect sends a redirect response
The `redirect(uri, perm)` method MUST send a redirect response with a `Location` header, using 308 for permanent and 307 for temporary redirects.

#### Scenario: redirect sends a permanent redirect
- **WHEN** `res.redirect("/new")` is called
- **THEN** a 308 redirect is sent with a `Location` header

#### Scenario: redirect sends a temporary redirect
- **WHEN** `res.redirect("/new", false)` is called
- **THEN** a 307 redirect is sent with a `Location` header

#### Scenario: an unsafe redirect URI is rejected
- **WHEN** `res.redirect("http://evil.com")` is called
- **THEN** a 400 error is returned (protocol-relative/external URIs are blocked)

### Requirement: error sends an error response
The `error(status, body)` method MUST send an error response with the given status, emitting an error event and containing the error message.

#### Scenario: error sends the status text
- **WHEN** `res.error(404)` is called
- **THEN** a 404 response is sent with the status text

#### Scenario: error coerces sub-400 statuses to 500
- **WHEN** `res.error(200)` is called
- **THEN** the status is coerced to 500

#### Scenario: error emits an error event
- **WHEN** `res.error(500)` is called
- **THEN** an error event is emitted

### Requirement: error messages are contained by default
When `exposeErrorMessages` is false (default), error responses MUST send only the HTTP status text, not internal messages.

#### Scenario: error messages are contained by default
- **WHEN** `res.error(500, new Error("secret"))` is called with default config
- **THEN** the response body is the status text, not "secret"

#### Scenario: error messages are exposed when configured
- **WHEN** `res.error(500, new Error("secret"))` is called with `exposeErrorMessages: true`
- **THEN** the response body is "secret"

### Requirement: streamable bodies are piped
When a body is a stream (pipeable object), `send` MUST pipe it to the response.

#### Scenario: a stream body is piped
- **WHEN** `res.send(stream)` is called
- **THEN** the stream is piped to the response

#### Scenario: a stream error is handled
- **WHEN** a piped stream emits an error
- **THEN** a 500 error is sent if headers are not yet sent

### Requirement: range requests on buffered bodies are supported
When a `Range` header is present on a non-stream body, `send` MUST return partial content with a 206 status.

#### Scenario: a valid range returns partial content
- **WHEN** `res.send(body)` is called with a valid `Range` header
- **THEN** a 206 response is sent with the requested byte range

#### Scenario: an invalid range returns 416
- **WHEN** `res.send(body)` is called with an invalid `Range` header
- **THEN** a 416 response is sent

### Requirement: MIME types are resolved from file extensions
The `mime(path)` function MUST return the MIME type for a file extension, defaulting to `application/octet-stream`.

#### Scenario: a known extension returns its MIME type
- **WHEN** `mime("file.html")` is called
- **THEN** it returns the HTML MIME type

#### Scenario: an unknown extension returns octet-stream
- **WHEN** `mime("file.unknown")` is called
- **THEN** it returns `application/octet-stream`

### Requirement: HTML is escaped to prevent XSS
The `escapeHtml(str)` function MUST escape HTML special characters.

#### Scenario: HTML special characters are escaped
- **WHEN** `escapeHtml("<script>")` is called
- **THEN** it returns `&lt;script&gt;`
