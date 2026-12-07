# Security and privacy

## Current controls

- Tauri capability grants only `core:default` to the main window; no shell, arbitrary filesystem, or SQL plugin is exposed.
- The production WebView CSP restricts resources and limits network connections to Tauri IPC and the Ollama loopback endpoint.
- Rust owns the SQLite pool and validates the only writable setting (`theme`) against an allowlist.
- SQLite is stored in Tauri's per-user app data directory, not the repository.
- Ollama health check targets only `127.0.0.1:11434`, has a 1.5 second request timeout, and returns availability/model count only.
- No user content is currently sent to Ollama or any external service.

## Rules for future work

- Treat job descriptions, email, documents, browser pages, and model outputs as untrusted data.
- Keep permissions narrow and add them only for a concrete feature.
- Use Windows Credential Manager for OAuth tokens and passwords; never persist secrets in SQLite or logs.
- Use deterministic backend policy for eligibility and application automation. Unknown facts and ambiguous submission outcomes require manual review.
- Never bypass CAPTCHAs, MFA, anti-bot controls, or platform restrictions; never auto-accept legal terms.
- Do not automatically upload identity documents or sensitive personal records.
- Add safe parsing limits, redacted errors/logs, backup/deletion support, and adversarial-input tests before handling real candidate data.
