# Platform integrations

## Current status

No job platform is integrated. The Integrations view reports local SQLite and Ollama health only. Job discovery and application permissions are deliberately separate future capabilities.

## Planned order

1. Documented public feeds and APIs: Greenhouse, Lever, Ashby, Remotive, Remote OK, Arbeitnow. Company-specific boards need a configurable company registry.
2. User-controlled manual URL import and email alert ingestion where supported.
3. Other platforms only through documented APIs, permitted feeds, or supported manual assistance.

Before implementing an adapter, verify the platform's official current API documentation, terms, rate limits, and capabilities. Do not implement unauthorized scraping, account automation, or prohibited application submission. Record source, discovery, detail, and submission permissions separately.

## Local service

Ollama is queried at `http://127.0.0.1:11434/api/tags` for health only. The request is optional and bounded by a short timeout.
