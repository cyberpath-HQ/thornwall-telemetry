// SPDX-License-Identifier: Apache-2.0
//! Placeholder executable for the Thornwall telemetry service.
//!
//! The binary validates its arguments and reports its role without starting
//! network listeners until the service implementation lands.

#![forbid(unsafe_code)]

use std::io::Write as _;
use std::process::ExitCode;

use thornwall_telemetry::{Action, help_text, parse_action, version_output};

/// Write a line to standard output.
fn print_line(text: &str) -> ExitCode {
    let stdout = std::io::stdout();
    let mut handle = stdout.lock();
    match handle
        .write_all(text.as_bytes())
        .and_then(|()| handle.flush())
    {
        Ok(()) => ExitCode::SUCCESS,
        Err(_) => ExitCode::from(1),
    }
}

/// Write an error line to standard error and return exit code 2.
fn print_error(text: &str) -> ExitCode {
    let stderr = std::io::stderr();
    let mut handle = stderr.lock();
    match handle
        .write_all(text.as_bytes())
        .and_then(|()| handle.flush())
    {
        Ok(()) | Err(_) => ExitCode::from(2),
    }
}

/// Run the placeholder command-line interface.
fn main() -> ExitCode {
    let arguments: Vec<String> = std::env::args().skip(1).collect();
    if arguments.len() > 1 {
        return print_error("error: too many arguments\nRun with --help for usage.\n");
    }
    match parse_action(arguments.first().map(String::as_str)) {
        Ok(Action::Help) => print_line(help_text()),
        Ok(Action::Version) => print_line(version_output()),
        Ok(Action::Serve) => print_line(
            "thornwall-telemetry: service runtime is a bootstrap skeleton; service implementation is pending\n",
        ),
        Err(_) => print_error("error: unrecognized argument\nRun with --help for usage.\n"),
    }
}
