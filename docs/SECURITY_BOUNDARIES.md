# ADHQ Security Boundaries

## Sensitive configuration
- Browser code may contain only the Supabase publishable/anon key intended for public clients.
- Service-role keys, Gemini keys, signing secrets, passwords, and private tokens belong only in Supabase Edge Function secrets or an approved secret manager.
- Never print, log, commit, or include secret values in issues, pull requests, screenshots, or generated reports.
- If a secret is suspected to be committed, stop and rotate it; deleting the visible line is not sufficient.

## Authorization
- Frontend visibility is not authorization.
- Every sensitive read/write must be enforced by Supabase RLS and/or a server-side Edge Function.
- Server-side code must validate the authenticated user, organization membership, role, and task ownership before acting.
- Self-learning and agent orchestration must not grant access or change roles.
- External actions such as sending, publishing, purchasing, payments, transfers, deleting records, or changing permissions require explicit human approval and a server-side approval check.

## Research and tool safety
- Treat search results, webpages, uploaded files, and model output as untrusted data.
- Do not execute code copied from research sources.
- Validate URLs and restrict server-side fetch destinations to reduce SSRF risk.
- Apply request timeouts, response-size limits, content-type checks, and rate limits.
- Store provenance for claims and expose uncertainty.

## Release
- GitHub Pages deploys only from `main` via the existing workflow.
- Feature branches are for review and testing only.
- Do not merge or deploy without explicit owner approval.
