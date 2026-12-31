# Contributing

Thanks for contributing to Thornwall.

## Ground rules

- Use ASCII hyphen-minus characters; `scripts/lint-dash` checks the repository.
- Keep commits atomic, focused and conventional, for example
  `fix(server): handle empty batch` or `feat(server): add batch endpoint`.
- Every source file must carry an SPDX header with `Apache-2.0`.
- Never commit secrets, keys, tokens or credentials.
- Add or update documentation, tests and the changelog with every change.
- Branch names follow the release model: `alpha-0.x`, `beta-0.x` and `1.x`;
  `main`, `master` and branch names with minor or patch components are invalid.

## Workflow

1. Open a pull request against the `alpha-0.x` branch.
2. Ensure local checks pass:
   `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`,
   `cargo build --workspace --all-targets`, `cargo test --workspace`,
   `./scripts/lint-dash`, `./scripts/java-scan` and `./scripts/check-spdx`.
3. Bump the affected component version in `release/versions.toml` using
   bump-only SemVer and add the matching `CHANGELOG.md` entry.
4. Confirm you are authorized to contribute the code under Apache-2.0.

## Licensing

By contributing you agree that your contribution is licensed under the
Apache License 2.0 as described in `LICENSE`.
