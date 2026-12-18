# Spec Delta

## MODIFIED Requirements

### Requirement: logging is configurable
The logger MUST support configuration of `enabled`, `format`, and `level`, with defaults of enabled, a default format, and the info level. When a value is provided both in the configuration and via an environment variable, the explicit configuration value MUST take precedence over the environment variable, which MUST take precedence over the default (config > env > default).

#### Scenario: logging is enabled by default
- **WHEN** a logger is created with no config
- **THEN** logging is enabled

#### Scenario: logging level defaults to info
- **WHEN** a logger is created with no config
- **THEN** the level defaults to info

#### Scenario: an invalid level falls back to info
- **WHEN** a logger is created with an invalid level
- **THEN** the level falls back to info

#### Scenario: config level overrides environment variable
- **WHEN** a logger is created with a config `level` and a `WOODLAND_LOG_LEVEL` environment variable is also set
- **THEN** the config `level` is used

#### Scenario: config format overrides environment variable
- **WHEN** a logger is created with a config `format` and a `WOODLAND_LOG_FORMAT` environment variable is also set
- **THEN** the config `format` is used

#### Scenario: config enabled overrides environment variable
- **WHEN** a logger is created with a config `enabled` and a `WOODLAND_LOG_ENABLED` environment variable is also set
- **THEN** the config `enabled` value is used

#### Scenario: environment variable applies when config is absent
- **WHEN** a logger is created without a config value and a corresponding environment variable is set
- **THEN** the environment variable value is used
