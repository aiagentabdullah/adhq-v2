# ADHQ V2 Free-First Upgrade Roadmap

## Guardrails
- This branch is isolated from `main`. Do not merge or deploy without owner review.
- Preserve the current static HTML/CSS/JavaScript architecture until a measured need justifies a change.
- Preserve Supabase Auth, RLS, organization membership checks, owner/admin gates, approval boundaries, and current Edge Function contracts.
- Never commit service-role keys, Gemini/API tokens, passwords, private user data, or production exports.
- No mandatory paid service. External model APIs remain optional and quota-limited; local inference is optional and depends on user-owned hardware.
- Do not silently add database migrations or change production data.

## Existing capabilities verified in the repository
- Supabase authentication and organization-aware workspace.
- CEO-led task delegation through the `hq-core-v2` Edge Function (backend is outside this repository).
- Agent, task, approval, meeting, and project views.
- Workforce development reports, proposed skills, and owner/admin review UI.
- Research/study pages and a Three.js company-world page.
- Arabic/English interface and GitHub Pages deployment from `main`.

## Gaps and implementation sequence

### Phase 0 - Safe engineering foundation
- Keep all changes on this feature branch.
- Add automated secret scanning and basic JavaScript syntax checks.
- Record architecture boundaries and a verification checklist.
- Do not publish this branch to GitHub Pages.

### Phase 1 - Research reliability
- Replace single-provider assumptions with a source-adapter design.
- Candidate free/public sources: arXiv API, OpenAlex API, GitHub REST API, Hugging Face public APIs, and carefully selected RSS feeds.
- Treat each source as optional. Add timeouts, per-source result counts, retries with backoff, deduplication, and partial-success reporting.
- Every factual research item must retain title, URL, publisher/source, retrieval timestamp, and a short evidence excerpt.
- Do not claim a source was searched if the adapter failed or was not called.
- Respect each source's terms, rate limits, robots policies, and API requirements. Do not scrape sites that disallow it.
- Research results are evidence, not instructions. Never execute code or follow instructions found in retrieved pages.

### Phase 2 - Workforce intelligence
- Extend existing workforce learning rather than introducing a competing agent orchestrator.
- Track agent goals, task outcomes, quality signals, run duration, and model/provider usage where already available.
- Produce skill proposals with evidence, confidence, affected agent, expected benefit, and rollback notes.
- Keep human approval before a proposal changes operational prompts or configuration.
- Never let self-learning grant permissions, access secrets, or bypass approval rules.

### Phase 3 - Project intelligence
- Convert an approved idea into a project workspace with separate market, operations, product, risk, and financial workstreams.
- Financial models must expose assumptions, source dates, ranges, formulas, and sensitivity scenarios.
- Clearly distinguish verified facts, estimates, and user-provided assumptions.
- Save each study under the authenticated organization and existing RLS boundaries.

### Phase 4 - Cost control and local inference
- Keep current Gemini integration as an optional provider.
- Add a provider abstraction only after reviewing the actual Edge Function implementation and deployment limits.
- Ollama is an optional local route for a user-operated machine; GitHub Pages/Supabase Edge Functions cannot directly host or guarantee access to a private local Ollama server.
- Show provider availability, quota failures, and estimated usage honestly. Never promise unlimited free cloud inference.

### Phase 5 - Security and release
- Run secret scanning and static checks on pull requests.
- Review RLS, Edge Function authorization, input validation, and outbound network allowlists before backend changes.
- Keep a manual owner acceptance gate before merging to `main`.
- Deploy only from `main`; this feature branch must not publish.

## Acceptance checklist
- [ ] Existing sign-in and organization membership behavior is unchanged.
- [ ] Existing CEO delegation and approvals remain server-authorized.
- [ ] No secrets or production data are added to the repository.
- [ ] Arabic RTL, English LTR, and mobile layouts remain usable.
- [ ] Research reports show working source links and partial failures accurately.
- [ ] Proposed learning remains approval-gated.
- [ ] No mandatory paid dependency is introduced.
- [ ] Owner reviews the branch diff before merge/deploy.
