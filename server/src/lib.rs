// SPDX-License-Identifier: Apache-2.0
//! Bootstrap library for the Thornwall telemetry service.
//!
//! The crate exposes only the service identity and command-line parsing needed
//! by the placeholder binary. The Axum ingest service, anonymization
//! validation, guided redaction workflow, report handling and PostgreSQL
//! storage are implemented in the upcoming service milestone.

#![forbid(unsafe_code)]

/// Canonical service name used by the binary and diagnostics.
pub const SERVICE_NAME: &str = "thornwall-telemetry";

/// Crate version taken from the workspace package manifest.
pub const VERSION: &str = env!("CARGO_PKG_VERSION");

/// Command-line action understood by the placeholder binary.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Action {
    /// Print the help text and exit successfully.
    Help,
    /// Print the service name and version and exit successfully.
    Version,
    /// Report that the service runtime is not yet implemented.
    Serve,
}

/// Error returned when a command-line argument is not recognized.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ArgError {
    /// The unrecognized argument.
    pub argument: String,
}

/// Return the service name and version as a single display line.
#[must_use]
pub const fn version_line() -> &'static str {
    concat!("thornwall-telemetry ", env!("CARGO_PKG_VERSION"))
}

/// Return the service name and version followed by a newline.
#[must_use]
pub const fn version_output() -> &'static str {
    concat!("thornwall-telemetry ", env!("CARGO_PKG_VERSION"), "\n")
}

/// Return the placeholder help text.
#[must_use]
pub const fn help_text() -> &'static str {
    "thornwall-telemetry 0.1.0 (bootstrap skeleton)\n\nUsage:\n  thornwall-telemetry --help\n  thornwall-telemetry --version\n  thornwall-telemetry serve\n\nCommands:\n  serve    Start the telemetry service (not implemented in this skeleton)\n"
}

/// Parse the first command-line argument into an [`Action`].
///
/// # Errors
///
/// Returns [`ArgError`] when the argument is not one of the documented flags
/// or commands.
pub fn parse_action(argument: Option<&str>) -> Result<Action, ArgError> {
    match argument {
        None | Some("-h" | "--help" | "help") => Ok(Action::Help),
        Some("-V" | "--version" | "version") => Ok(Action::Version),
        Some("serve") => Ok(Action::Serve),
        Some(other) => Err(ArgError {
            argument: other.to_owned(),
        }),
    }
}

#[cfg(test)]
mod tests {
    use super::{Action, parse_action, version_line};

    #[test]
    fn parses_help_version_and_serve() {
        assert_eq!(parse_action(None), Ok(Action::Help));
        assert_eq!(parse_action(Some("--help")), Ok(Action::Help));
        assert_eq!(parse_action(Some("--version")), Ok(Action::Version));
        assert_eq!(parse_action(Some("serve")), Ok(Action::Serve));
    }

    #[test]
    fn rejects_unknown_argument() {
        let result = parse_action(Some("--unknown"));
        assert!(result.is_err());
        if let Err(error) = result {
            assert_eq!(error.argument, "--unknown");
        }
    }

    #[test]
    fn version_line_contains_name_and_version() {
        assert!(version_line().starts_with("thornwall-telemetry "));
        assert!(version_line().contains("0.1.0"));
    }
}
