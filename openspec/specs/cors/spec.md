# cors Specification

## Purpose
Defines Woodland's CORS (Cross-Origin Resource Sharing) handling. CORS is default-deny: an empty `origins` array rejects all cross-origin requests. When origins are configured, Woodland validates the request origin against the allowlist, sets the appropriate CORS response headers, and registers a global OPTIONS preflight handler.

## Requirements

### Requirement: CORS is default-deny
When no origins are configured, the framework MUST deny all cross-origin requests.

#### Scenario: empty origins denies CORS
- **WHEN** a request has an origin and `origins` is empty
- **THEN** CORS is not allowed for the request

#### Scenario: cross-origin request without CORS is rejected
- **WHEN** a request's origin host differs from the request host and CORS is not allowed
- **THEN** the request is rejected with a 403 status

### Requirement: origins are validated against an allowlist
The framework MUST allow a request only when its origin is in the configured allowlist or the allowlist contains a wildcard.

#### Scenario: an allowed origin is permitted
- **WHEN** a request origin is in the configured origins
- **THEN** CORS headers are set for the request

#### Scenario: a wildcard origin permits all
- **WHEN** the origins allowlist contains `*`
- **THEN** any origin is permitted

#### Scenario: a disallowed origin is rejected
- **WHEN** a request origin is not in the allowlist and no wildcard is present
- **THEN** CORS is not allowed for the request

### Requirement: safe origins are validated
The framework MUST validate that an origin header is safe before accepting it, rejecting origins with control characters, excessive length, or a non-http(s) scheme.

#### Scenario: an origin with control characters is rejected
- **WHEN** an origin header contains control characters
- **THEN** it is not considered a safe origin

#### Scenario: an origin over 255 characters is rejected
- **WHEN** an origin header exceeds 255 characters
- **THEN** it is not considered a safe origin

#### Scenario: an origin without an http(s) scheme is rejected
- **WHEN** an origin header does not start with `http://` or `https://`
- **THEN** it is not considered a safe origin

### Requirement: CORS headers are set for allowed origins
When a request origin is allowed, the framework MUST set `Access-Control-Allow-Origin`, `Timing-Allow-Origin`, `Access-Control-Allow-Credentials`, and `Access-Control-Allow-Methods` headers.

#### Scenario: allowed origin sets CORS headers
- **WHEN** an allowed origin request is processed
- **THEN** the `Access-Control-Allow-Origin` header is set to the request origin

#### Scenario: credentials are allowed for valid origins
- **WHEN** an allowed origin request is processed
- **THEN** `Access-Control-Allow-Credentials` is set to `true`

#### Scenario: allowed methods reflect registered routes
- **WHEN** an allowed origin request is processed
- **THEN** `Access-Control-Allow-Methods` reflects the allowed methods for the URI

### Requirement: preflight requests are handled
When origins are configured, the framework MUST register a global OPTIONS handler that responds with a 204 No Content status for preflight requests.

#### Scenario: preflight returns 204
- **WHEN** an OPTIONS preflight request is made with origins configured
- **THEN** a 204 No Content response is sent

### Requirement: CORS expose and allow headers are set
The framework MUST set `Access-Control-Expose-Headers` for non-OPTIONS requests and `Access-Control-Allow-Headers` for OPTIONS requests, based on `corsExpose` or the request's `Access-Control-Request-Headers`.

#### Scenario: expose headers are set for regular requests
- **WHEN** a non-OPTIONS request is processed with CORS allowed
- **THEN** `Access-Control-Expose-Headers` is set from `corsExpose`

#### Scenario: allow headers are set for preflight
- **WHEN** an OPTIONS request is processed with CORS allowed
- **THEN** `Access-Control-Allow-Headers` is set from the request's `Access-Control-Request-Headers`
