# server

Rust workspace member that builds the `thornwall-telemetry` service binary.

## Purpose

Bootstrap placeholder for the self-hostable Apache-2.0 telemetry ingest and
extension/bug report service. The final service will
implement HTTPS telemetry batch and report endpoints, anonymization
validation, guided redaction workflow, retention configuration and the
optional admin UI.

## Usage

```bash
cargo run -p thornwall-telemetry -- --help
cargo run -p thornwall-telemetry -- --version
cargo test -p thornwall-telemetry
```

## Dependencies

No external crates at the bootstrap skeleton (offline build). Runtime
dependencies will be centralized in `[workspace.dependencies]` when the service
implementation lands.

## License

Apache-2.0. See the repository root `LICENSE` and `LICENSES/Apache-2.0.txt`.
