# events Specification

## Purpose
Defines the lifecycle events emitted by the Woodland framework. The `Woodland` class extends `EventEmitter` and emits events for connection, finish, stream, and error, allowing applications to observe and react to the request lifecycle.

## Requirements

### Requirement: the framework extends EventEmitter
The `Woodland` class MUST extend `EventEmitter`, exposing standard event methods.

#### Scenario: the framework is an EventEmitter
- **WHEN** a `Woodland` instance is created
- **THEN** it supports `on`, `emit`, and `listenerCount`

### Requirement: a connect event is emitted on request
The framework MUST emit a `connect` event when a request is received, if listeners are registered.

#### Scenario: connect is emitted on request
- **WHEN** a request is routed and a connect listener exists
- **THEN** the connect event is emitted with the request and response

#### Scenario: connect is not emitted without listeners
- **WHEN** a request is routed with no connect listener
- **THEN** no connect event is emitted

### Requirement: a finish event is emitted on response completion
The framework MUST emit a `finish` event when a response finishes, if listeners are registered.

#### Scenario: finish is emitted on response completion
- **WHEN** a response finishes and a finish listener exists
- **THEN** the finish event is emitted with the request and response

#### Scenario: finish is not emitted without listeners
- **WHEN** a response finishes with no finish listener
- **THEN** no finish event is emitted

### Requirement: a stream event is emitted when a file is streamed
The framework MUST emit a `stream` event when a file is streamed to a response.

#### Scenario: stream is emitted on file streaming
- **WHEN** a file is streamed
- **THEN** the stream event is emitted with the request and response

### Requirement: an error event is emitted on errors
The framework MUST emit an `error` event when an error response is handled.

#### Scenario: error is emitted on error handling
- **WHEN** `res.error()` is called
- **THEN** an error event is emitted with the request, response, and error

### Requirement: a global error handler can be set
The framework MUST support setting a global error handler via the `error` property.

#### Scenario: a global error handler is invoked
- **WHEN** `app.error` is set and an error occurs
- **THEN** the global error handler is invoked with the error, request, and response

#### Scenario: setting a non-function clears the handler
- **WHEN** `app.error` is set to a non-function
- **THEN** the global error handler is cleared
