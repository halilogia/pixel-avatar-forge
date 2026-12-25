# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| 2.1.x | Yes |
| < 2.1 | No |

## Reporting a Vulnerability

Please **do not open a public issue** for security vulnerabilities.

Report privately through GitHub Security Advisories:

<https://github.com/halilogia/pixel-avatar-forge/security/advisories/new>

Include the affected version or commit, steps to reproduce, impact, and any suggested fix. You can expect an initial acknowledgment within a few days; please allow time for a fix and coordinated disclosure before publishing details.

## Scope

Pixel Avatar Forge is a zero-dependency JavaScript library, CLI, and browser studio. Relevant reports include:

- path traversal or arbitrary file write in the local `paf serve` static server or CLI export commands,
- unsafe handling of user-supplied seeds, DNA strings, or output paths,
- cross-site scripting in the browser studio or exported HTML/PNG metadata,
- accidental secret exposure in repository files or workflows.

General bugs and feature requests belong in the public issue tracker.
