# security Specification

## Purpose
Defines Woodland's security posture across the framework. Woodland is security-first, implementing OWASP Top 10 protections including default-deny CORS, path traversal protection, XSS prevention, IP validation, header injection prevention, error message containment, body size limiting, TRACE disabling, and prototype pollution protection.

## Requirements

### Requirement: CORS is default-deny
The framework MUST deny all cross-origin requests by default when no origins are configured.

#### Scenario: empty origins denies cross-origin requests
- **WHEN** a cross-origin request is made with no origins configured
- **THEN** it is denied

### Requirement: path traversal is prevented
The file server MUST prevent directory traversal by validating that resolved paths stay within the served folder.

#### Scenario: a traversal attempt is blocked
- **WHEN** a request attempts to traverse outside the served folder
- **THEN** a 403 response is returned

### Requirement: output is HTML-escaped to prevent XSS
The framework MUST escape HTML special characters in user-controlled output.

#### Scenario: HTML is escaped in auto-index listings
- **WHEN** an auto-index listing is generated
- **THEN** file names are HTML-escaped

#### Scenario: URL parameters are HTML-escaped
- **WHEN** string URL parameters are extracted
- **THEN** they are HTML-escaped

### Requirement: IP addresses are validated to prevent spoofing
The framework MUST validate IP addresses before trusting them from forwarded headers.

#### Scenario: an invalid forwarded IP is not trusted
- **WHEN** an `X-Forwarded-For` header contains an invalid IP
- **THEN** it is not used as the client IP

### Requirement: header injection is prevented
The framework MUST type-check header values, only setting string or number values.

#### Scenario: non-scalar header values are ignored
- **WHEN** a header value is not a string or number
- **THEN** it is not set

### Requirement: error messages are contained
The framework MUST send only HTTP status text in error responses by default, not internal messages or stack traces.

#### Scenario: internal error messages are not exposed
- **WHEN** an error occurs with default config
- **THEN** only the status text is sent

#### Scenario: error messages can be exposed when configured
- **WHEN** `exposeErrorMessages` is true
- **THEN** internal error messages are sent

### Requirement: body size is limited to prevent DoS
The framework MUST reject requests whose body exceeds the configured `bodyLimit` with a 413 status.

#### Scenario: an oversized body is rejected
- **WHEN** a request body exceeds `bodyLimit`
- **THEN** a 413 response is returned

### Requirement: TRACE is disabled to prevent XST
The framework MUST disable the TRACE method by default to prevent cross-site tracing attacks.

#### Scenario: TRACE is disabled by default
- **WHEN** a TRACE route is registered with default config
- **THEN** it is a no-op

#### Scenario: TRACE can be enabled
- **WHEN** `disableTrace` is false
- **THEN** TRACE routes can be registered

### Requirement: prototype pollution is prevented
The framework MUST use `Object.hasOwn()` when accessing object properties to prevent prototype pollution.

#### Scenario: prototype pollution is prevented in ETag generation
- **WHEN** ETags are generated
- **THEN** object properties are accessed safely

### Requirement: redirects are validated against open redirects
The framework MUST block protocol-relative and external redirect URIs to prevent open redirect attacks.

#### Scenario: an external redirect URI is blocked
- **WHEN** `res.redirect("http://evil.com")` is called
- **THEN** a 400 error is returned

#### Scenario: a relative redirect URI is allowed
- **WHEN** `res.redirect("/path")` is called
- **THEN** the redirect is sent

### Requirement: route patterns are validated against ReDoS
The framework MUST reject route patterns that could cause catastrophic backtracking.

#### Scenario: a vulnerable route pattern is rejected
- **WHEN** a route pattern with a dangerous quantifier is registered
- **THEN** a `TypeError` is thrown

### Requirement: 404 responses strip security headers
The framework MUST remove `Allow` and `Access-Control-Allow-Methods` headers from 404 responses to prevent information disclosure.

#### Scenario: 404 responses strip allow headers
- **WHEN** a 404 response is sent
- **THEN** the `Allow` and `Access-Control-Allow-Methods` headers are removed
