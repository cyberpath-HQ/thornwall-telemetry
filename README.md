<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-dark.svg"><img src="assets/brand/logo-light.svg" alt="Thornwall" width="320"></picture></p>

<p align="center">
  <img alt="License: Apache-2.0" src="https://img.shields.io/badge/License-Apache_2.0-blue?style=for-the-badge">
  <a href="https://github.com/cyberpath-hq/thornwall-telemetry/actions/workflows/ci.yml?branch=alpha-0.x"><img alt="CI status" src="https://github.com/cyberpath-hq/thornwall-telemetry/actions/workflows/ci.yml/badge.svg?branch=alpha-0.x"></a>
  <img alt="Release: alpha-0.1.0" src="https://img.shields.io/badge/release-alpha--0.1.0-orange?style=for-the-badge">
  <img alt="Rust: 1.103.0-nightly" src="https://img.shields.io/badge/rust-1.103.0--nightly-dea584?style=for-the-badge">
</p>

> [!NOTE]
> **Artificial intelligence.** Thornwall is built with artificial intelligence and encourages its conscious and responsible use. AI-assisted development is accepted and encouraged as long as it is done with understanding: contributors must be able to explain, test and maintain everything they submit, and must follow the project contributing guidelines (CONTRIBUTING.md) and secure development guidelines (SECURITY.md). AI tools support engineering judgment, they do not replace it: every contribution remains the responsibility of its author for correctness, security and license compliance, and must include design, review, testing and documentation. Contributors who have not yet learned software and AI engineering fundamentals are asked to learn them before contributing; submissions that skip these practices do not meet the bar for this project.

# thornwall-telemetry

Self-hostable Apache-2.0 telemetry ingest, guided redaction and extension/bug
report service for Thornwall. The service accepts anonymized telemetry batches
and extension reports, validates anonymization, supports guided redaction with
Copilot assistance before public sample creation, and applies configurable
retention and deletion. The CyberPath public instance is the default endpoint
for Open Core and Enterprise, while the service can be self-hosted offline.

## Status

- Bootstrap skeleton, Alpha internal line, version `0.1.0`, branch `alpha-0.x`,
  first pre-release tag `alpha-0.1.0`.
- The repository currently contains the Rust workspace, pinned toolchain,
  canonical Clippy baseline, policy scripts and a placeholder service binary.
- The Axum service, PostgreSQL schema and migrations, OpenAPI 3.1 contract,
  redaction workflow, deployment manifests and optional admin UI are planned for
  the upcoming service implementation.
- The workspace has zero external crate dependencies at bootstrap so builds
  work offline.

## Repository layout

```text
server/                 Rust workspace member (thornwall-telemetry binary)
redaction/              Guided redaction workflow (planned)
reports/                Extension and bug report ingestion (planned)
deploy/                 Self-host deployment manifests (planned)
tests/                  Integration, security and stress tests (planned)
scripts/                Branch, dash, Java and SPDX policy checks
release/versions.toml   Bump-only SemVer release manifest
docs/lints/             Canonical Clippy lint baseline
Cargo.toml              Rust workspace root
deny.toml               cargo-deny policy
rust-toolchain.toml     Pinned Rust nightly 2026-12-30
.github/workflows/      CI workflow
assets/brand/           Thornwall light and dark logos
```

## Getting started

Prerequisites: `rustup` (the pinned `nightly-2026-12-31` toolchain is installed
automatically), `git`, `python3` for repository policy scripts and `bash`.

```bash
cargo build --workspace --all-targets
cargo test --workspace
cargo run -p thornwall-telemetry -- --version
cargo run -p thornwall-telemetry -- --help
```

## Checks

```bash
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo build --workspace --all-targets
cargo test --workspace
./scripts/lint-dash
./scripts/validate-branches alpha-0.x
./scripts/java-scan
./scripts/check-spdx
```

CI runs these checks in `.github/workflows/ci.yml`. Runners use the repository
variable `CI_RUNNER` when configured for self-hosted infrastructure and fall
back to GitHub-hosted `ubuntu-latest` otherwise.

## Documentation

- Public documentation site repository:
  [thornwall-docs](https://github.com/cyberpath-hq/thornwall-docs)
- Repository changes are recorded in [CHANGELOG.md](CHANGELOG.md).
- Service scope and roadmap are described in the repository READMEs.

## License

Apache-2.0. See [LICENSE](LICENSE) and [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt).

## Contributing and security

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
- Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
