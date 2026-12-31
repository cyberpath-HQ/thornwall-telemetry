# Security Policy

## Reporting a vulnerability

Do not open a public issue for suspected vulnerabilities. Report them through
GitHub private vulnerability reporting on the
`cyberpath-hq/thornwall-telemetry` repository (Security tab, Advisories,
Report a vulnerability). Include the affected version, a minimal reproduction,
the impact and any suggested fix.

We acknowledge reports as quickly as possible and coordinate disclosure with
the reporter. Please allow time for a fix and release before public disclosure.

## Scope and expectations

- Cryptographic signature verification uses the mandatory hybrid pair
  `Ed25519 + ML-DSA-87`; a missing or invalid half always rejects the artifact.
- Never submit secrets, private keys or customer data in a report.
- Test with disposable local data only. Do not test against systems you do not
  own or have permission to test.
- Security-critical changes require tests, adversarial review and edge case
  coverage before merge.
