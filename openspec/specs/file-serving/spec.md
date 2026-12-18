# file-serving Specification

## Purpose
Defines how Woodland serves static files from disk. The `files(root, folder)` method registers file-serving middleware, and the `serve`/`stream` methods serve files with path traversal protection, MIME type detection, ETag generation, range request support, and optional directory auto-indexing.

## Requirements

### Requirement: files registers file-serving middleware
The `files(root, folder)` method MUST register middleware that serves files from the given folder under the given root path.

#### Scenario: files registers a static file route
- **WHEN** `app.files("/static", "./public")` is called
- **THEN** file-serving middleware is registered for the `/static` root

#### Scenario: files defaults root to slash
- **WHEN** `app.files()` is called with no arguments
- **THEN** file-serving middleware is registered at the root `/`

### Requirement: path traversal is prevented
The file server MUST reject requests whose resolved path falls outside the served folder, returning a 403 status.

#### Scenario: a path outside the folder is rejected
- **WHEN** a request resolves to a path outside the served folder
- **THEN** a 403 Forbidden response is returned

#### Scenario: a sibling path is rejected
- **WHEN** a request resolves to a sibling directory of the served folder
- **THEN** a 403 Forbidden response is returned

#### Scenario: a path within the folder is served
- **WHEN** a request resolves to a path within the served folder
- **THEN** the file is served

### Requirement: files are streamed with MIME type and metadata
The `stream` method MUST set the content length, content type (from MIME detection), last-modified header, and optionally an ETag before streaming the file.

#### Scenario: content length is set
- **WHEN** a file is streamed
- **THEN** the `Content-Length` header is set to the file size

#### Scenario: content type is set from the extension
- **WHEN** a file is streamed
- **THEN** the `Content-Type` header reflects the file's MIME type

#### Scenario: last-modified is set
- **WHEN** a file is streamed
- **THEN** the `Last-Modified` header is set to the file's modification time

#### Scenario: etag is set when enabled
- **WHEN** a file is streamed and ETags are enabled
- **THEN** the `ETag` header is set

### Requirement: range requests are supported
The file server MUST support HTTP range requests, returning partial content with a 206 status when a valid range is requested.

#### Scenario: a valid range returns partial content
- **WHEN** a request includes a valid `Range` header
- **THEN** a 206 Partial Content response is returned with the requested byte range

#### Scenario: an invalid range returns 416
- **WHEN** a request includes an invalid `Range` header
- **THEN** a 416 Range Not Satisfiable response is returned

### Requirement: directory requests redirect to a trailing slash
When a request targets a directory without a trailing slash, the file server MUST redirect to the path with a trailing slash.

#### Scenario: a directory without a slash redirects
- **WHEN** a request targets a directory path without a trailing slash
- **THEN** a redirect to the path with a trailing slash is returned

### Requirement: index files are served for directories
When a request targets a directory, the file server MUST serve a configured index file if present.

#### Scenario: an index file is served
- **WHEN** a request targets a directory containing an index file
- **THEN** the index file is served

#### Scenario: a missing index file returns 404
- **WHEN** a request targets a directory with no index file and auto-indexing is off
- **THEN** a 404 Not Found response is returned

### Requirement: auto-indexing generates directory listings
When `autoIndex` is enabled and no index file is present, the file server MUST generate an HTML directory listing.

#### Scenario: auto-index generates an HTML listing
- **WHEN** `autoIndex` is enabled and a directory has no index file
- **THEN** an HTML directory listing is generated and served

#### Scenario: auto-index escapes file names
- **WHEN** an auto-index listing is generated
- **THEN** file names are HTML-escaped to prevent XSS

### Requirement: missing files return 404
When a requested file does not exist, the file server MUST return a 404 Not Found response.

#### Scenario: a missing file returns 404
- **WHEN** a requested file does not exist
- **THEN** a 404 Not Found response is returned
