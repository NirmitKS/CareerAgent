# Architecture

## Phase 1 shape

CareerAgent is a Tauri 2 desktop application. React and TypeScript render the UI in the system WebView2; Vite serves development assets. The frontend calls a small set of Rust commands through Tauri IPC. Rust owns SQLite access and the Ollama health request. There is no application localhost HTTP server.

```text
React UI ── Tauri IPC ── Rust command layer ── SQLx ── SQLite
                                           └── Reqwest ── Ollama (loopback only)
```

The app starts a SQLite pool in Tauri's per-user application data directory and applies embedded, versioned SQLx migrations. The initial schema holds settings, jobs, and applications. Rust emits JSON structured startup logs without profile or resume content. The current frontend is a shell with truthful empty states; feature workflows will be added in their roadmap phases.

## Module boundaries

- `src/`: navigation, presentation, frontend types, and Tauri command calls only.
- `src-tauri/src/lib.rs`: current command boundary and app initialization. Split into domain modules as responsibilities grow.
- `src-tauri/migrations/`: append-only SQLx migrations.
- `src-tauri/capabilities/`: narrow WebView permissions.

## Decisions

- Tauri 2 instead of Electron: native Windows shell and WebView2 with Rust as the application authority.
- SQLite instead of a server database: single-user local persistence and offline operation.
- SQLx dynamic queries instead of compile-time query macros for the initial schema: keeps the build independent of a developer database while migrations are still changing.
- Ollama is a separate local service. The current integration performs only a health/model-list query.
- Rustls-backed Reqwest avoids an OpenSSL runtime dependency for the local HTTP check.

See [DECISIONS.md](DECISIONS.md) for material changes.
