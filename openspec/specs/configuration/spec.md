# configuration Specification

## Purpose
Defines how Woodland validates and applies configuration. The `woodland(config)` factory accepts a configuration object that is validated against a JSON schema, with defaults applied for omitted fields. Configuration controls routing, CORS, file serving, logging, caching, security, and timing.

## Requirements

### Requirement: configuration is validated against a schema
The framework MUST validate the configuration object against a JSON schema, rejecting unknown fields and invalid types.

#### Scenario: an unknown config field is rejected
- **WHEN** a config object contains an unknown field
- **THEN** validation fails

#### Scenario: an invalid type is rejected
- **WHEN** a config field has an invalid type
- **THEN** validation fails

#### Scenario: a valid config is accepted
- **WHEN** a valid config object is provided
- **THEN** validation succeeds

### Requirement: default values are applied
The framework MUST apply default values for omitted configuration fields.

#### Scenario: autoIndex defaults to false
- **WHEN** `autoIndex` is omitted
- **THEN** it defaults to false

#### Scenario: bodyLimit defaults to 10MB
- **WHEN** `bodyLimit` is omitted
- **THEN** it defaults to 10000000 bytes

#### Scenario: cacheSize defaults to 1000
- **WHEN** `cacheSize` is omitted
- **THEN** it defaults to 1000

#### Scenario: cacheTTL defaults to 10000ms
- **WHEN** `cacheTTL` is omitted
- **THEN** it defaults to 10000

#### Scenario: origins defaults to an empty array
- **WHEN** `origins` is omitted
- **THEN** it defaults to an empty array (default-deny CORS)

#### Scenario: disableTrace defaults to true
- **WHEN** `disableTrace` is omitted
- **THEN** it defaults to true

#### Scenario: etags defaults to true
- **WHEN** `etags` is omitted
- **THEN** it defaults to true

#### Scenario: exposeErrorMessages defaults to false
- **WHEN** `exposeErrorMessages` is omitted
- **THEN** it defaults to false

### Requirement: numeric bounds are enforced
The framework MUST enforce numeric bounds on configuration fields such as `bodyLimit`, `cacheSize`, `cacheTTL`, and `digit`.

#### Scenario: bodyLimit must be at least 1
- **WHEN** `bodyLimit` is set below 1
- **THEN** validation fails

#### Scenario: digit must be between 1 and 10
- **WHEN** `digit` is set outside 1-10
- **THEN** validation fails

### Requirement: logging configuration is validated and normalized
The framework MUST validate logging configuration, resolving values from config, environment variables, or defaults.

#### Scenario: logging enabled is resolved from config
- **WHEN** `logging.enabled` is set
- **THEN** it is used

#### Scenario: logging level is resolved from environment
- **WHEN** `WOODLAND_LOG_LEVEL` is set
- **THEN** it takes precedence over the default

#### Scenario: an invalid logging level falls back to info
- **WHEN** an invalid logging level is provided
- **THEN** it falls back to info

### Requirement: CORS origins are validated
The framework MUST validate and filter the origins array, keeping only valid origins or a wildcard.

#### Scenario: a valid origin is kept
- **WHEN** `origins` contains a valid origin
- **THEN** it is kept

#### Scenario: a wildcard origin is kept
- **WHEN** `origins` contains `*`
- **THEN** it is kept

#### Scenario: an invalid origin is filtered out
- **WHEN** `origins` contains an invalid origin
- **THEN** it is removed

### Requirement: default headers are built
The framework MUST build the final default headers, adding `Server` and `X-Powered-By` headers unless `silent` is true.

#### Scenario: server and powered-by headers are added by default
- **WHEN** a config is applied with `silent` false
- **THEN** `Server` and `X-Powered-By` headers are added

#### Scenario: silent mode omits default headers
- **WHEN** `silent` is true
- **THEN** the `Server` and `X-Powered-By` headers are not added

### Requirement: body size limiting is enforced
The framework MUST enforce the `bodyLimit` by rejecting requests exceeding the limit with a 413 status.

#### Scenario: an oversized body is rejected
- **WHEN** a request body exceeds `bodyLimit`
- **THEN** a 413 Payload Too Large response is returned
