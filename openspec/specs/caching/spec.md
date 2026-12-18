# caching Specification

## Purpose
Defines how Woodland caches expensive operations. The framework uses an LRU cache for route computations and allowed-method lookups, and generates ETags for cacheable responses.

## Requirements

### Requirement: route computations are cached
The framework MUST cache route computation results keyed by method and URI, using an LRU cache.

#### Scenario: route results are cached
- **WHEN** a route is computed for a method and URI
- **THEN** subsequent lookups return the cached result

#### Scenario: cache eviction follows LRU
- **WHEN** the cache exceeds its size
- **THEN** the least recently used entries are evicted

#### Scenario: cache entries expire after the TTL
- **WHEN** a cache entry exceeds its TTL
- **THEN** it is no longer returned

### Requirement: allowed-method lookups are cached
The framework MUST cache the allowed-methods list per URI.

#### Scenario: allowed methods are cached per URI
- **WHEN** allowed methods are determined for a URI
- **THEN** subsequent lookups return the cached list

#### Scenario: override bypasses the allowed-method cache
- **WHEN** allowed methods are requested with override
- **THEN** the list is recomputed

### Requirement: ETags are generated for cacheable methods
The framework MUST generate ETags for GET, HEAD, and OPTIONS requests when ETags are enabled.

#### Scenario: an ETag is generated for GET
- **WHEN** `etag("GET", ...values)` is called with ETags enabled
- **THEN** an ETag string is returned

#### Scenario: no ETag is generated for non-cacheable methods
- **WHEN** `etag("POST", ...values)` is called
- **THEN** an empty string is returned

#### Scenario: no ETag is generated when ETags are disabled
- **WHEN** `etag("GET", ...values)` is called with ETags disabled
- **THEN** an empty string is returned

### Requirement: cache size and TTL are configurable
The framework MUST honor the configured `cacheSize` and `cacheTTL` for the LRU cache.

#### Scenario: cache size is configurable
- **WHEN** `cacheSize` is configured
- **THEN** the LRU cache uses that size

#### Scenario: cache TTL is configurable
- **WHEN** `cacheTTL` is configured
- **THEN** the LRU cache uses that TTL
