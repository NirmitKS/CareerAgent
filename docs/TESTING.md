# Testing

## Current commands

From the repository root:

```powershell
npm run build
cargo fmt --manifest-path src-tauri/Cargo.toml --all -- --check
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
```

`npm run tauri dev` was launched successfully on Windows and created the local SQLite database plus WAL files. Do not test real employer submissions.

## Planned coverage

- Rust unit tests: setting validation, eligibility and scoring rules, state transitions, deduplication, and policy checks.
- Integration tests: migrations, platform adapters with fixtures, Ollama request handling with mocks, and scheduler cancellation/retry behavior.
- Current frontend tests cover the initial dashboard's honest empty state and navigation to settings. Future tests should cover form validation, loading/error states, job filtering, approval workflows, and persisted settings.
- Security tests: prompt injection, invalid state transitions, path access, duplicate submissions, malformed AI output, and sensitive-data redaction.
