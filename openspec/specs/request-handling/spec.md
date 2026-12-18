# request-handling Specification

## Purpose
Defines how Woodland decorates and parses incoming HTTP requests. The `route` method decorates the request with utilities (`ip`, `parsed`, `allow`, `cors`, `params`, `app`), extracts the client IP, parses the URL, and extracts URL parameters from matched routes.

## Requirements

### Requirement: requests are decorated with framework utilities
The framework MUST decorate each request with `ip`, `parsed`, `allow`, `cors`, `params`, `host`, `body`, `valid`, and `app` properties.

#### Scenario: request is decorated with parsed URL
- **WHEN** a request is routed
- **THEN** `req.parsed` is a parsed URL object

#### Scenario: request is decorated with client IP
- **WHEN** a request is routed
- **THEN** `req.ip` is the extracted client IP address

#### Scenario: request is decorated with allowed methods
- **WHEN** a request is routed
- **THEN** `req.allow` is the comma-separated list of allowed methods for the URI

#### Scenario: request is decorated with the app instance
- **WHEN** a request is routed
- **THEN** `req.app` is the Woodland instance

### Requirement: client IP is extracted from the connection or forwarded header
The framework MUST extract the client IP from the socket/connection remote address, falling back to the first valid IP in the `X-Forwarded-For` header, and finally to localhost.

#### Scenario: IP is extracted from the connection
- **WHEN** a request has no forwarded header
- **THEN** the IP is extracted from the connection remote address

#### Scenario: IP is extracted from a valid forwarded header
- **WHEN** a request has a valid `X-Forwarded-For` header
- **THEN** the first valid IP in the header is used

#### Scenario: invalid forwarded IPs fall back to the connection
- **WHEN** a request has an `X-Forwarded-For` header with no valid IPs
- **THEN** the connection remote address is used

### Requirement: URL parameters are extracted and escaped
The framework MUST extract named URL parameters from matched routes, URL-decode them, coerce their types, and HTML-escape string values.

#### Scenario: named parameters are extracted
- **WHEN** a request matches a parameterized route
- **THEN** the named parameters are set on `req.params`

#### Scenario: string parameters are HTML-escaped
- **WHEN** a string parameter is extracted
- **THEN** it is HTML-escaped to prevent XSS

#### Scenario: percent-encoded parameters are decoded
- **WHEN** a parameter value is percent-encoded
- **THEN** it is URL-decoded before being set

### Requirement: IP addresses are validated
The `isValidIP` function MUST validate IPv4, IPv6, IPv4-mapped IPv6, and compressed IPv6 addresses.

#### Scenario: a valid IPv4 address is accepted
- **WHEN** `isValidIP("192.168.1.1")` is called
- **THEN** it returns true

#### Scenario: an invalid IPv4 address is rejected
- **WHEN** `isValidIP("999.1.1.1")` is called
- **THEN** it returns false

#### Scenario: a valid IPv6 address is accepted
- **WHEN** `isValidIP("::1")` is called
- **THEN** it returns true

#### Scenario: an invalid IP is rejected
- **WHEN** `isValidIP("not-an-ip")` is called
- **THEN** it returns false

### Requirement: request URLs are parsed safely
The `parse` function MUST parse a URL string or request object into a URL object, falling back to a localhost URL on parse failure.

#### Scenario: a URL string is parsed
- **WHEN** `parse("http://example.com/path")` is called
- **THEN** it returns a URL object

#### Scenario: a request object is parsed
- **WHEN** `parse(req)` is called
- **THEN** it returns a URL object built from the request host and URL

#### Scenario: a malformed URL falls back to localhost
- **WHEN** `parse` encounters a malformed URL
- **THEN** it returns a localhost URL

### Requirement: request bodies are initialized
The framework MUST initialize `req.body` to an empty string on each request.

#### Scenario: request body is initialized empty
- **WHEN** a request is routed
- **THEN** `req.body` is an empty string
