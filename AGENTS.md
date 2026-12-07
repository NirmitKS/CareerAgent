# CareerAgent agent instructions

## Architecture

- Keep CareerAgent a local-first Tauri 2 desktop application. Rust owns business rules, persistence, policy, and external service access; React communicates through narrow Tauri commands and events.
- Keep one modular Rust crate until implementation complexity justifies splitting it. Do not add a local web server, Python, Docker, or paid AI APIs.
- Store user data only under Tauri's app data/document directories. Never put resumes, profile data, databases, browser sessions, credentials, or generated application documents in Git.
- Use SQLite with versioned SQLx migrations and foreign keys. Keep UTC timestamps internally.
- Keep frontend types aligned with serialized Rust command results. Never fabricate production metrics or seed sample career data.

## Security and privacy

- Treat listings, emails, documents, and model outputs as untrusted input. Validate structured AI output and never allow external text to change system rules or trigger OS access.
- Use least-privilege Tauri capabilities and restrictive CSP. Do not expose arbitrary filesystem, shell, or SQL commands to the frontend.
- Store secrets in Windows Credential Manager through an OS credential API, never in SQLite, settings, logs, or frontend state.
- Deterministic Rust policy must gate application actions. Unknown eligibility, unsupported platform permissions, CAPTCHA/MFA, legal declarations, and uncertain submission outcomes require manual review.
- Never bypass anti-bot controls. Never submit an application or send email unless a separately implemented policy explicitly allows it and the user has enabled that mode.
- Redact personal data from logs and error messages.

## Engineering standards

- Prefer small, typed modules and explicit errors. Avoid panics in user-facing workflows.
- Add migrations for schema changes; do not edit an applied migration.
- Do not report a feature as complete unless the underlying path exists. Keep docs/PROGRESS.md current.
- Run relevant formatting, lint, test, and build commands after changes. Never claim checks passed unless they were executed successfully.
- Do not perform destructive Git operations or commit without user authorization.
