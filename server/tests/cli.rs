// SPDX-License-Identifier: Apache-2.0
//! Integration tests for the placeholder community hub binary.

#![forbid(unsafe_code)]

const BINARY: &str = env!("CARGO_BIN_EXE_thornwall-telemetry");

#[cfg(test)]
mod tests {
    use super::BINARY;
    use std::process::Command;

    #[test]
    fn version_flag_prints_name_and_version() {
        let output = Command::new(BINARY).arg("--version").output();
        assert!(output.is_ok());
        if let Ok(output) = output {
            assert!(output.status.success());
            let text = String::from_utf8_lossy(&output.stdout);
            assert!(text.contains("thornwall-telemetry"));
            assert!(text.contains("0.1.0"));
        }
    }

    #[test]
    fn help_flag_prints_usage() {
        let output = Command::new(BINARY).arg("--help").output();
        assert!(output.is_ok());
        if let Ok(output) = output {
            assert!(output.status.success());
            let text = String::from_utf8_lossy(&output.stdout);
            assert!(text.contains("Usage:"));
            assert!(text.contains("serve"));
        }
    }

    #[test]
    fn unknown_flag_fails_cleanly() {
        let output = Command::new(BINARY).arg("--nope").output();
        assert!(output.is_ok());
        if let Ok(output) = output {
            assert!(!output.status.success());
            let text = String::from_utf8_lossy(&output.stderr);
            assert!(text.contains("unrecognized argument"));
        }
    }
}
