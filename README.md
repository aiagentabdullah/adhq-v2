# Abdullah HQ · Executive Command Center

The full institutional workspace is maintained in this repository and deployed through GitHub Pages.

## Main workspace
- Executive dashboard, 12-agent workforce, departments, tasks, approvals, meetings, security and analytics.
- Project portfolio registry: `projects/registry.json`.
- Built-in reference currency converter (Frankfurter public API, no API key).
- Project feasibility studies and saved research archive (`study.html`).
- Interactive 3D company campus (`world.html`).
- ArchiVision AI 2D architectural studio (`projects/archivision/`).
- Standalone Ratelyn FX project linked from the portfolio and projects menu.

## Add a new project
1. Add the project files under `projects/<project-id>/`.
2. Add one entry to `projects/registry.json` with `id`, `name`, `name_ar`, `description_ar`, `description_en`, `url`, `kind`, `status`, and `category`.
3. The portfolio cards and project submenu are driven by this registry. Keep external project URLs on HTTPS.
4. Run the repository quality checks and verify the published project link before announcing it.

## Safety and preservation
- Keep the production branch `main` as the approved release branch. Reorganization work is prepared on a separate branch and must pass checks before merging.
- Do not delete legacy pages, database records, migrations, or project folders during UI reorganization.
- Never put service-role keys, Gemini secrets, or private API keys in browser files.
- CEO approvals are human-controlled. The workspace does not execute payments, transfers, purchases, external messages, or deployments.
- Project studies may use external AI/search providers when explicitly launched; review the privacy and usage notice before submitting.
- ArchiVision AI is a preliminary concept-planning tool, not a licensed CAD/BIM system or permit-ready design. Final work requires a licensed engineering professional.

## Local checks
Serve the repository over HTTP, then run:
```bash
node scripts/quality-check.mjs
node tests/archivision-smoke.mjs
```
