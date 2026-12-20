# ADHQ V2 - Ready Frontend

## What is included
- Supabase Auth sign-in / sign-out.
- Organization membership lookup (existing organization).
- Live reads for agents, tasks, approvals, projects and meetings.
- Task and meeting creation using the authenticated user's RLS permissions.
- Arabic/English interface and responsive layout.

## Run locally
Serve this folder over HTTP (not `file://`):
- VS Code Live Server, or
- `python -m http.server 8000`
Then open `http://localhost:8000`.

## Important
- This frontend uses the Supabase project's publishable key. It is designed for browser use; database security must remain enforced by RLS.
- No service-role key or Gemini secret is included.
- AI execution/dispatch, voice meetings, approval decisions and Edge Function processing are not implemented in this frontend package. They require a reviewed and deployed backend.
- Existing database schema is used without migrations.
- To publish, upload the contents of this folder to a static host. Do not upload `.env` or secrets.
