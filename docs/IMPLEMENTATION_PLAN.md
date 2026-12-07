# Implementation plan

## Phase 0 — Environment inspection

- [x] Inspect project directory and existing files.
- [x] Verify Rust/Cargo, Node/npm, Git, MSVC compiler, WebView2, GPU, and Ollama status.
- [ ] Verify RAM and CPU inventory; this session's Windows CIM access is restricted.
- [x] Check whether Tauri was already initialized; checkout was empty.

## Phase 1 — Application foundation

- [x] Initialize Tauri 2 with React and strict TypeScript.
- [x] Configure Vite and Tailwind CSS.
- [x] Add application navigation, responsive layout, theme support, and truthful empty states.
- [x] Establish Rust command boundary and SQLite initialization/migration.
- [x] Persist and validate the appearance setting.
- [x] Add database-derived counts and local Ollama status.
- [x] Add foundational project documentation and a restrictive Tauri capability/CSP.
- [x] Validate frontend build, typecheck, lint, and tests; Rust formatting, Clippy, tests, native startup, and database initialization.
- [ ] Review and accept Phase 1 before beginning Phase 2.

## Later phases

2. Resume ingestion and verified candidate profile.
3. Permitted job sources, normalized listings, and deduplication.
4. Deterministic eligibility and explainable matching.
5. Application preparation, verified screening answers, approval queue, and state machine.
6. Policy-gated permitted automation with dry-run default and reliable submission evidence.
7. Gmail and Calendar integrations.
8. Tray operation and persistent background scheduling.
9. Security, accessibility, backup/restore, performance, and Windows packaging review.
