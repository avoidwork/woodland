# cli Specification

## Purpose
Defines how the Woodland CLI starts a development server. The CLI parses command-line arguments, validates the port and IP, creates a Woodland app with auto-indexing and file serving enabled, and starts an HTTP server.

## Requirements

### Requirement: the CLI starts a file-serving server
The `main(args)` function MUST create a Woodland app with auto-indexing enabled, register file serving, and start an HTTP server.

#### Scenario: the CLI starts a server
- **WHEN** `main()` is called with default arguments
- **THEN** an HTTP server is created and started

#### Scenario: the CLI enables auto-indexing
- **WHEN** `main()` is called
- **THEN** the app is created with `autoIndex: true`

#### Scenario: the CLI registers file serving
- **WHEN** `main()` is called
- **THEN** file serving is registered

### Requirement: the CLI parses command-line arguments
The `parseArgs(args)` function MUST parse double-dash arguments into an object, coercing values to their natural types.

#### Scenario: double-dash arguments are parsed
- **WHEN** `parseArgs(["--port=3000", "--logging=false"])` is called
- **THEN** it returns `{ port: 3000, logging: false }`

#### Scenario: values are coerced to natural types
- **WHEN** `parseArgs(["--port=3000"])` is called
- **THEN** the port is coerced to a number

### Requirement: the CLI validates the port
The `validatePort(port)` function MUST validate that a port is an integer between 0 and 65535.

#### Scenario: a valid port is accepted
- **WHEN** `validatePort(3000)` is called
- **THEN** it returns a valid result

#### Scenario: an out-of-range port is rejected
- **WHEN** `validatePort(70000)` is called
- **THEN** it returns an invalid result

#### Scenario: a non-integer port is rejected
- **WHEN** `validatePort("abc")` is called
- **THEN** it returns an invalid result

### Requirement: the CLI validates the IP
The `validateIP(ip)` function MUST validate that an IP address is well-formed.

#### Scenario: a valid IP is accepted
- **WHEN** `validateIP("127.0.0.1")` is called
- **THEN** it returns a valid result

#### Scenario: an invalid IP is rejected
- **WHEN** `validateIP("not-an-ip")` is called
- **THEN** it returns an invalid result

### Requirement: the CLI defaults the port and IP
The CLI MUST default the port to 8000 and the IP to localhost when not provided.

#### Scenario: the port defaults to 8000
- **WHEN** `main()` is called with no port argument
- **THEN** the server listens on port 8000

#### Scenario: the IP defaults to localhost
- **WHEN** `main()` is called with no IP argument
- **THEN** the server binds to localhost

### Requirement: the CLI exits on invalid arguments
The CLI MUST print an error and exit with a non-zero status when the port or IP is invalid.

#### Scenario: an invalid port exits
- **WHEN** `main()` is called with an invalid port
- **THEN** an error is printed and the process exits with status 1

#### Scenario: an invalid IP exits
- **WHEN** `main()` is called with an invalid IP
- **THEN** an error is printed and the process exits with status 1

### Requirement: the CLI logs server startup
The CLI MUST log the server hostname, IP, and port once the server is listening.

#### Scenario: startup is logged
- **WHEN** the server begins listening
- **THEN** a startup log with hostname, IP, and port is emitted
