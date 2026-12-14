# Security policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 0.1.x   | Yes       |

## Reporting a vulnerability

Please do **not** open a public issue for a security vulnerability. Report it privately through
[GitHub Security Advisories](https://github.com/MariusDAMIEN/unas-ui/security/advisories/new) for this
repository. Include the affected version, a description of the issue, and a minimal reproduction if possible.

We aim to acknowledge reports within 72 hours and to publish a coordinated fix and advisory once a fix is
available.

## Scope

Unas UI is a client-side presentation library. It does not manage authentication, authorization, storage of
sensitive data, or network requests on behalf of applications. Reports about how applications wire the library
are out of scope unless they are caused by a default in this package.

Please never include real secrets, credentials, or personal data in issues, pull requests, or test fixtures.
