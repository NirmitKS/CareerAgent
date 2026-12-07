use std::{fs, path::PathBuf, time::Duration};

use reqwest::Client;
use serde::Serialize;
use sqlx::{SqlitePool, migrate::Migrator, sqlite::SqliteConnectOptions};
use tauri::{Manager, State};

static MIGRATOR: Migrator = sqlx::migrate!("./migrations");

struct AppState {
    db: SqlitePool,
    db_path: PathBuf,
    http: Client,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct HealthReport {
    database_ready: bool,
    database_path: String,
    ollama_reachable: bool,
    ollama_model_count: usize,
    jobs_discovered: i64,
    applications_tracked: i64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DashboardMetrics {
    jobs_discovered: i64,
    applications_tracked: i64,
    settings_saved: i64,
}

async fn open_database(app: &tauri::AppHandle) -> Result<(SqlitePool, PathBuf), String> {
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?;
    fs::create_dir_all(&app_data_dir).map_err(|error| {
        format!(
            "Could not create app data directory {}: {error}",
            app_data_dir.display()
        )
    })?;
    let db_path = app_data_dir.join("careeragent.sqlite3");
    let options = SqliteConnectOptions::new()
        .filename(&db_path)
        .create_if_missing(true)
        .foreign_keys(true)
        .journal_mode(sqlx::sqlite::SqliteJournalMode::Wal);
    let pool = SqlitePool::connect_with(options).await.map_err(|error| {
        format!(
            "Could not open SQLite database {}: {error}",
            db_path.display()
        )
    })?;
    MIGRATOR
        .run(&pool)
        .await
        .map_err(|error| format!("Could not apply database migrations: {error}"))?;
    Ok((pool, db_path))
}

#[tauri::command]
async fn get_health(state: State<'_, AppState>) -> Result<HealthReport, String> {
    let jobs_discovered = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM jobs")
        .fetch_one(&state.db)
        .await
        .map_err(|error| error.to_string())?;
    let applications_tracked = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM applications")
        .fetch_one(&state.db)
        .await
        .map_err(|error| error.to_string())?;

    let ollama = state
        .http
        .get("http://127.0.0.1:11434/api/tags")
        .timeout(Duration::from_millis(1500))
        .send()
        .await;
    let (ollama_reachable, ollama_model_count) = match ollama {
        Ok(response) if response.status().is_success() => {
            let count = response
                .json::<serde_json::Value>()
                .await
                .ok()
                .and_then(|value| value.get("models")?.as_array().map(Vec::len))
                .unwrap_or(0);
            (true, count)
        }
        _ => (false, 0),
    };

    Ok(HealthReport {
        database_ready: true,
        database_path: state.db_path.display().to_string(),
        ollama_reachable,
        ollama_model_count,
        jobs_discovered,
        applications_tracked,
    })
}

#[tauri::command]
async fn get_dashboard_metrics(state: State<'_, AppState>) -> Result<DashboardMetrics, String> {
    let jobs_discovered = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM jobs")
        .fetch_one(&state.db)
        .await
        .map_err(|error| error.to_string())?;
    let applications_tracked = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM applications")
        .fetch_one(&state.db)
        .await
        .map_err(|error| error.to_string())?;
    let settings_saved = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM settings")
        .fetch_one(&state.db)
        .await
        .map_err(|error| error.to_string())?;

    Ok(DashboardMetrics {
        jobs_discovered,
        applications_tracked,
        settings_saved,
    })
}

#[tauri::command]
async fn get_setting(key: String, state: State<'_, AppState>) -> Result<Option<String>, String> {
    sqlx::query_scalar::<_, String>("SELECT value FROM settings WHERE key = ?")
        .bind(key)
        .fetch_optional(&state.db)
        .await
        .map_err(|error| error.to_string())
}

#[tauri::command]
async fn set_setting(key: String, value: String, state: State<'_, AppState>) -> Result<(), String> {
    save_setting(&state.db, &key, &value).await
}

async fn save_setting(db: &SqlitePool, key: &str, value: &str) -> Result<(), String> {
    if !is_supported_setting(key, value) {
        return Err("Unsupported setting or value".to_owned());
    }

    sqlx::query(
        "INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now')) \
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
    )
    .bind(key)
    .bind(value)
    .execute(db)
    .await
    .map_err(|error| error.to_string())?;
    Ok(())
}

fn is_supported_setting(key: &str, value: &str) -> bool {
    key == "theme" && matches!(value, "light" | "dark" | "system")
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let subscriber = tracing_subscriber::fmt()
        .json()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| tracing_subscriber::EnvFilter::new("info")),
        )
        .finish();
    let _ = tracing::subscriber::set_global_default(subscriber);
    tracing::info!(
        event = "application_start",
        version = env!("CARGO_PKG_VERSION")
    );

    tauri::Builder::default()
        .setup(|app| {
            let (db, db_path) = tauri::async_runtime::block_on(open_database(app.handle()))
                .map_err(std::io::Error::other)?;
            let http = Client::builder()
                .connect_timeout(Duration::from_millis(500))
                .build()
                .map_err(std::io::Error::other)?;
            app.manage(AppState { db, db_path, http });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_health,
            get_dashboard_metrics,
            get_setting,
            set_setting
        ])
        .run(tauri::generate_context!())
        .expect("failed to run CareerAgent");
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::sqlite::SqlitePoolOptions;

    #[test]
    fn theme_setting_accepts_only_allowlisted_values() {
        assert!(is_supported_setting("theme", "system"));
        assert!(is_supported_setting("theme", "light"));
        assert!(is_supported_setting("theme", "dark"));
        assert!(!is_supported_setting("theme", "neon"));
        assert!(!is_supported_setting("auto_apply", "true"));
    }

    #[tokio::test]
    async fn initial_migration_creates_local_tables() {
        let db = SqlitePoolOptions::new()
            .max_connections(1)
            .connect("sqlite::memory:")
            .await
            .expect("in-memory database should open");
        MIGRATOR
            .run(&db)
            .await
            .expect("initial migration should apply");

        for table in ["settings", "jobs", "applications"] {
            let exists = sqlx::query_scalar::<_, i64>(
                "SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = ?",
            )
            .bind(table)
            .fetch_one(&db)
            .await
            .expect("table query should succeed");
            assert_eq!(exists, 1, "expected table {table} to exist");
        }
    }

    #[tokio::test]
    async fn validated_theme_setting_is_persisted() {
        let db = SqlitePoolOptions::new()
            .max_connections(1)
            .connect("sqlite::memory:")
            .await
            .expect("in-memory database should open");
        MIGRATOR
            .run(&db)
            .await
            .expect("initial migration should apply");

        save_setting(&db, "theme", "dark")
            .await
            .expect("valid theme should save");
        let saved = sqlx::query_scalar::<_, String>("SELECT value FROM settings WHERE key = ?")
            .bind("theme")
            .fetch_one(&db)
            .await
            .expect("saved theme should be readable");
        assert_eq!(saved, "dark");
        assert!(save_setting(&db, "theme", "neon").await.is_err());
    }
}
