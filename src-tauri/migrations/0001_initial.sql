CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE jobs (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    company_name TEXT NOT NULL,
    source_platform TEXT NOT NULL,
    application_url TEXT,
    discovered_at TEXT NOT NULL
);

CREATE TABLE applications (
    id TEXT PRIMARY KEY NOT NULL,
    job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    state TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX idx_applications_job_id ON applications(job_id);
