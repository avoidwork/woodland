# logging Specification

## Purpose
Defines how Woodland logs requests and events. The framework provides a configurable logger with level filtering, Common Log Format (CLF) generation, and structured log messages for routing, middleware registration, decoration, errors, and file serving.

## Requirements

### Requirement: logging is configurable
The logger MUST support configuration of `enabled`, `format`, and `level`, with defaults of enabled, a default format, and the info level.

#### Scenario: logging is enabled by default
- **WHEN** a logger is created with no config
- **THEN** logging is enabled

#### Scenario: logging level defaults to info
- **WHEN** a logger is created with no config
- **THEN** the level defaults to info

#### Scenario: an invalid level falls back to info
- **WHEN** a logger is created with an invalid level
- **THEN** the level falls back to info

### Requirement: log messages are filtered by level
The logger MUST only output messages at or above the configured level.

#### Scenario: messages below the level are suppressed
- **WHEN** a log message is below the configured level
- **THEN** it is not output

#### Scenario: messages at or above the level are output
- **WHEN** a log message is at or above the configured level
- **THEN** it is output

### Requirement: log messages are emitted on the next tick
The logger MUST emit log messages asynchronously via `process.nextTick`.

#### Scenario: log output is deferred
- **WHEN** a log message is logged
- **THEN** it is emitted on the next tick

### Requirement: Common Log Format entries are generated
The `clf(req, res)` function MUST generate a Common Log Format entry from the request and response.

#### Scenario: clf generates a CLF entry
- **WHEN** `clf(req, res)` is called
- **THEN** it returns a CLF-formatted string with host, IP, request line, status, and content length

#### Scenario: clf returns empty when logging is disabled
- **WHEN** `clf(req, res)` is called with logging disabled
- **THEN** it returns an empty string

### Requirement: structured log messages are generated
The logger MUST generate structured log messages for routing, middleware registration, decoration, errors, and file serving.

#### Scenario: route logs are generated
- **WHEN** a request is routed
- **THEN** a route log message is generated

#### Scenario: middleware registration is logged
- **WHEN** middleware is registered
- **THEN** a middleware log message is generated

#### Scenario: errors are logged
- **WHEN** an error response is handled
- **THEN** an error log message is generated

#### Scenario: file serving is logged
- **WHEN** a file is served
- **THEN** a serve log message is generated

### Requirement: time values are formatted
The `ms(arg, digits)` function MUST format a time value in milliseconds with the given precision.

#### Scenario: ms formats a time value
- **WHEN** `ms(1500000)` is called
- **THEN** it returns a formatted millisecond string

### Requirement: time offsets are formatted
The `timeOffset(arg)` function MUST format a timezone offset as a signed HHMM string.

#### Scenario: timeOffset formats a positive offset
- **WHEN** `timeOffset(300)` is called
- **THEN** it returns a formatted offset string
