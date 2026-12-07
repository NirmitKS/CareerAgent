# CareerAgent

CareerAgent is a local-first desktop workspace for discovering technical roles, evaluating fit, preparing applications, and tracking recruiting progress. The project is in Phase 1: the Windows desktop shell, Rust command boundary, local SQLite store, persistent appearance preference, and service health view are implemented. Resume, job, matching, and application workflows are future phases and are not represented as working features yet.

## Prerequisites

- Windows 11 (primary target).
- Rust stable with the `x86_64-pc-windows-msvc` target.
- Visual Studio 2022 C++ build tools with the Desktop development with C++ workload.
- WebView2 Runtime.
- Node.js LTS and npm.
- Ollama is optional; the app reports when the local service is unavailable.

If PowerShell cannot find `cargo`, the current shell may not include the installed Rust tools. For the current session, run `$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"`. Native Windows builds also require the Visual Studio C++ tools environment.

## Development

```powershell
npm install
npm run tauri dev
```

Useful checks:

```powershell
npm run build
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
```

Rust commands must be run from `src-tauri`, or use `--manifest-path src-tauri/Cargo.toml` from the project root. `npm run tauri dev` launches the actual desktop application. `npm run dev` is a browser preview; native commands are unavailable there.

## Data and privacy

The SQLite database is created in Tauri's per-user application data directory. The current schema contains only settings, jobs, and applications. The UI does not seed demo records. No resume or personal profile data is collected in this phase. Ollama health checks go only to `127.0.0.1:11434`; the application does not use a cloud AI provider.

## Current scope

- Sidebar navigation and responsive dashboard shell.
- Light, dark, and system themes, persisted in SQLite.
- SQLite initialization and versioned migration.
- Database-backed counts for jobs, applications, and settings.
- Local Ollama reachability and installed model count.
- Clear empty states for workflows not implemented yet.

See [docs/PROGRESS.md](docs/PROGRESS.md) and [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) for current status and next steps.
