# AGENTS.md

## Cursor Cloud specific instructions

### Project overview

This is a static single-page portfolio/landing site for Ali Eren Başar. The entire frontend is a single `index.html` file with inline CSS and JavaScript — no build system, no package manager, no framework.

Backend functionality (event tracking, appointment requests) uses a remote **Supabase** cloud instance loaded via CDN (`@supabase/supabase-js@2`). The Supabase URL and anon key are hardcoded in `index.html`.

### Running the dev server

Serve files with any static HTTP server. The simplest option:

```
cd /workspace && python3 -m http.server 8080
```

Then open `http://localhost:8080/index.html` in a browser.

**Do not** open `index.html` via `file://` — the Supabase SDK will fail due to CORS restrictions.

### Lint / Test / Build

There is no linting, automated testing, or build step in this project. The codebase is a single HTML file with inline styles and scripts.

### Supabase

The SQL migration files (`supabase_landing_events.sql`, `supabase_appointment_requests.sql`) define the required tables. These are meant to be run in the Supabase SQL Editor on the remote instance — they are not executed locally.

### Key files

| File | Purpose |
|------|---------|
| `index.html` | Full landing page (HTML + CSS + JS) |
| `supabase_landing_events.sql` | Table schema for event tracking |
| `supabase_appointment_requests.sql` | Table schema for appointment requests |
| `*.png` | Image assets (profile photos, app mockups) |
