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
- CEO-led AI task execution is connected to the Supabase Edge Function `hq-core-v2`. It authenticates the user, checks owner/admin membership, delegates to up to two authorized specialists, and records runs/messages/results in the database.
- Add `GEMINI_API_KEY` as a Supabase Edge Function secret before running agents. Never put this key in GitHub or the browser.
- Sensitive requests are blocked and routed to pending human approval. The function does not send messages, publish, deploy, purchase, pay, transfer funds, or change permissions.
- Voice meetings and approval-decision UI are not implemented yet.
- Existing database schema is used without migrations.
- To publish, upload the contents of this folder to a static host. Do not upload `.env` or secrets.
