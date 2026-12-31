# Changelog

All notable changes to `thornwall-telemetry` are documented in this file.
Versions follow bump-only semantic versioning with monotonically increasing counters.

## [0.1.0] - 2026-12-31

### Added

- Initial bootstrap skeleton for the public Apache-2.0 telemetry ingest, guided redaction and extension report service repository.
- Pinned Rust nightly `1.103.0-nightly (528ecff3e 2026-12-30)` toolchain
  configuration, workspace profiles and canonical Clippy baseline.
- Placeholder `thornwall-telemetry` binary with `--help` and `--version`
  behavior and unit and integration tests.
- Release manifest at `0.1.0`, Apache-2.0 licensing, brand assets, policy
  scripts and CI workflow.

### Benchmarks

No performance-sensitive paths exist in the bootstrap skeleton; benchmark
tables start when service paths are implemented.

[0.1.0]: https://github.com/cyberpath-hq/thornwall-telemetry/releases/tag/alpha-0.1.0
