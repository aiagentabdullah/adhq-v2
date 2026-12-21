# ADHQ project guidance

For every UI/UX change, follow `docs/UI_UX_DESIGN_SYSTEM.md` and use the design-system-first workflow informed by UI UX Pro Max:
- Inspect existing structure, semantic tokens, responsive rules, and current behavior before editing.
- Preserve the static HTML/CSS/JS architecture and existing business logic.
- Reuse the existing IBM Plex Sans Arabic + Inter font pairing and evergreen enterprise palette.
- Verify Arabic RTL, English LTR, mobile, keyboard focus, contrast, and interaction states.
- Never fabricate live data or claim tests/deployment that were not run.
- Do not alter Supabase auth, RLS, role permissions, approval flow, secrets, or backend behavior as part of a visual-only task.
