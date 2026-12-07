# Architecture decisions

## D-001: Tauri 2 with React and TypeScript

Use the Tauri-maintained React/TypeScript template as the Windows desktop foundation. It matches the requested Rust, React, and native WebView architecture and avoids a separate localhost application server.

## D-002: Rust owns SQLite

Use SQLx from Rust and expose narrow commands for metrics, health, and theme settings. The frontend does not receive direct SQL or arbitrary filesystem access.

## D-003: SQLite WAL with foreign keys

Enable foreign key enforcement and WAL mode on the local database. Keep migrations embedded in the application for first-run initialization.

## D-004: No AI model download in Phase 1

The Ollama server was unavailable and hardware RAM could not be verified. The foundation only checks whether Ollama is reachable and how many models it reports; it does not download a model or send user data.

## D-005: System theme is the default

Use the operating system theme by default and store explicit choices in SQLite. This is a harmless foundation setting and validates persistence across launches.
