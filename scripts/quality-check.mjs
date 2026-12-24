import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const ignored = new Set([".git", "node_modules", ".deno"]);
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (ignored.has(name)) continue;
    const full = path.join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full);
    else files.push(full);
  }
}
walk(root);

const fail = [];
const check = (label, source, module = true) => {
  const args = ["--check", ...(module ? ["--input-type=module"] : [])];
  const result = spawnSync(process.execPath, args, { input: source, encoding: "utf8" });
  if (result.status !== 0) fail.push(label + ": " + (result.stderr || result.stdout).trim());
};

const jsFiles = files.filter(file => /\.(?:js|mjs|cjs)$/i.test(file));
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) fail.push(path.relative(root, file) + ": " + (result.stderr || result.stdout).trim());
}

const htmlFiles = files.filter(file => /\.html?$/i.test(file));
let inlineScriptCount = 0;
let localReferenceCount = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const relFile = path.relative(root, file);
  const scripts = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  for (const match of html.matchAll(scripts)) {
    if (/\bsrc\s*=/.test(match[1]) || !match[2].trim()) continue;
    if (/application\/ld\+json/i.test(match[1])) continue;
    check(relFile + " inline script " + (++inlineScriptCount), match[2], true);
  }

  const refs = /<(?:script|link|img|source|a)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["'][^>]*>/gi;
  for (const match of html.matchAll(refs)) {
    const value = match[1].trim();
    if (!value || value.startsWith("#") || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(value)) continue;
    const clean = decodeURIComponent(value.split(/[?#]/, 1)[0]);
    const target = path.resolve(path.dirname(file), clean || ".");
    const resolved = existsSync(target) && statSync(target).isDirectory() ? path.join(target, "index.html") : target;
    localReferenceCount++;
    if (!existsSync(resolved)) fail.push(relFile + ": missing local asset " + value);
  }
}

const htmlText = htmlFiles.map(file => readFileSync(file, "utf8")).join("\n");
if (/@supabase\/supabase-js@(?:2|latest)(?:\/|["'])/i.test(htmlText)) {
  fail.push("Unpinned Supabase browser SDK detected. Pin an exact version.");
}
if (!/safeHttpUrl\(c\.source_url\)/.test(readFileSync(path.join(root, "study.html"), "utf8")) ||
    !/safeHttpUrl\(s\.url\)/.test(readFileSync(path.join(root, "study.html"), "utf8"))) {
  fail.push("Project study external links must be validated as HTTPS before rendering.");
}

const coreSource = readFileSync(path.join(root, "supabase/functions/hq-core-v2/index.ts"), "utf8");
const workforceSource = readFileSync(path.join(root, "supabase/functions/hq-workforce-learning/index.ts"), "utf8");
const voiceSource = readFileSync(path.join(root, "supabase/functions/hq-voice-token/index.ts"), "utf8");
const studySource = readFileSync(path.join(root, "supabase/functions/hq-project-study/index.ts"), "utf8");
const appSource = readFileSync(path.join(root, "assets/app.js"), "utf8");
const staticHtml = htmlFiles.map(file => readFileSync(file, "utf8")).join("\n");
const staticIds = new Set([...staticHtml.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
const staticSelectors = [...appSource.matchAll(/\$\(["']([^"']+)["']\)/g)].map(match => match[1]);
const missingSelectors = [...new Set(staticSelectors.filter(id => !staticIds.has(id)))];
if (missingSelectors.length) fail.push("App references missing HTML ids: " + missingSelectors.join(", "));
const pageNames = [...staticHtml.matchAll(/\bdata-page=["']([^"']+)["']/g)].map(match => match[1]);
for (const page of new Set(pageNames)) {
  if (!staticIds.has("page-" + page)) fail.push("Navigation target is missing: page-" + page);
}
const brandHtml = readFileSync(path.join(root, "index.html"), "utf8");
const brandCss = readFileSync(path.join(root, "assets/design-system.css"), "utf8");
const brandSvg = readFileSync(path.join(root, "assets/adhq-mark.svg"), "utf8");
if (!brandHtml.includes("./assets/adhq-mark.svg") || !brandSvg.includes("#d8b56d") ||
    !brandCss.includes("--brand-gold:#d8b56d") || !brandCss.includes("--brand-platinum:#c7b27f")) {
  fail.push("ADHQ executive logo or midnight/gold/platinum identity tokens are missing.");
}

if (!coreSource.includes(String.raw`/Data\s*&\s*BI`) || !coreSource.includes(String.raw`/Business\s*Development`)) {
  fail.push("CEO agent role matching expressions must preserve regex whitespace tokens.");
}
if (!coreSource.includes("readJsonBody(req)") || !coreSource.includes("readGeminiResponse(res)")) {
  fail.push("CEO endpoint must enforce request and model-response size limits.");
}
if (!appSource.includes("function safeHttpUrl(value)") || !voiceSource.includes("bidiGenerateContentSetup")) {
  fail.push("Browser links must be HTTPS-validated and voice tokens must lock their setup.");
}
if (!workforceSource.includes("cachedReport") || !workforceSource.includes("6 * 60 * 60 * 1000")) {
  fail.push("Workforce report generation must use the six-hour cache to limit repeat model calls.");
}
if (!workforceSource.includes("دليل مهارة عملي") || !workforceSource.includes("المهام المعقدة متعددة الخطوات") || !coreSource.includes("مكتبة مهارات ADHQ المعتمدة")) {
  fail.push("Approved skill learning must create reusable playbooks and keep them bounded by human approval and safety rules.");
}
if (!workforceSource.includes("fetchAiTrendRss(query)") || !workforceSource.includes("Promise.allSettled(searchQueries.map") || workforceSource.includes("tools: [{ google_search: {} }]")) {
  fail.push("Workforce trend discovery must use resilient public RSS searches, not paid Google Search grounding.");
}
if (!voiceSource.includes('const MODEL = "models/gemini-4-live"') || voiceSource.includes('const MODEL = "models/gemini-live-1"') || !appSource.includes('const voiceModel=data.model||"models/gemini-4-live"')) {
  fail.push("Voice model must be selected by the server using the free-tier-compatible model.");
}
if (!studySource.includes("REQUEST_TOO_LARGE") || !studySource.includes("readLimitedText(response")) {
  fail.push("Project study endpoint must enforce request and upstream response size limits.");
}
if (!studySource.includes("mapWithConcurrency(teams, 2") || !studySource.includes("attempt < maxAttempts") ||
    !studySource.includes("AI_PROVIDER_TEMPORARILY_UNAVAILABLE") || !studySource.includes("synthesis_fallback")) {
  fail.push("Project study endpoint must throttle concurrent model calls, retry transient failures, and preserve partial work.");
}
if (!readFileSync(path.join(root, "study.html"), "utf8").includes("./assets/adhq-mark.svg")) {
  fail.push("Project study page must use the shared ADHQ brand mark.");
}
if (!readFileSync(path.join(root, "study.html"), "utf8").includes("Number(v.low)>0 || Number(v.high)>0")) {
  fail.push("Partial studies must not present unavailable financial estimates as zero-cost values.");
}

if (!readFileSync(path.join(root, "index.html"), "utf8").includes('id="studyProjectId"') ||
    !appSource.includes('project_id:$("studyProjectId").value||null') ||
    !studySource.includes('project_id: projectId || null')) {
  fail.push("Project studies must support an explicit, organization-scoped link to an existing project.");
}
if (!studySource.includes('status: "study_in_progress"') ||
    !studySource.includes('status: status === "completed" ? "under_review" : "study_partial"') ||
    !appSource.includes('data-project-status=') ||
    !appSource.includes('approved_for_execution') ||
    !appSource.includes('newStatus==="completed"')) {
  fail.push("Project lifecycle must distinguish research, review, approval, execution, and actual completion.");
}

const browserSources = files.filter(file => /\.(?:html|js|mjs|cjs)$/i.test(file) && !file.includes(path.sep + "supabase" + path.sep));
const browserText = browserSources.map(file => readFileSync(file, "utf8")).join("\n");
if (/\bAIza[0-9A-Za-z_-]{20,}\b/.test(browserText) || /\bsb_secret_[A-Za-z0-9_-]+\b/.test(browserText)) {
  fail.push("A private API key pattern was found in browser-facing source.");
}


const mainHtml = readFileSync(path.join(root, "index.html"), "utf8");
const bootSource = readFileSync(path.join(root, "assets/boot.js"), "utf8");
const cspMatch = mainHtml.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/i);
if (!cspMatch) fail.push("Main application page is missing its Content Security Policy.");
else {
  const policy = cspMatch[1];
  for (const directive of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "https://ujrfygzdgeavokyiruuy.supabase.co", "https://api.frankfurter.dev", "wss://generativelanguage.googleapis.com"]) {
    if (!policy.includes(directive)) fail.push("CSP is missing required directive/source: " + directive);
  }
  if (/script-src[^;]*unsafe-inline/i.test(policy)) fail.push("CSP must not allow inline scripts.");
}
if (/<script\b(?![^>]*\bsrc=)[^>]*>[\s\S]*?\S[\s\S]*?<\/script\s*>/i.test(mainHtml)) {
  fail.push("Main application page must not contain inline JavaScript.");
}
if (/\sonerror\s*=/i.test(mainHtml)) fail.push("Inline event-handler attributes are not allowed in the main application page.");
if (!bootSource.includes("addEventListener(\"error\"") || !bootSource.includes("unhandledrejection") || !bootSource.includes("__ADHQ_APP_READY__")) {
  fail.push("External startup diagnostics must preserve script-load and startup error reporting.");
}
if (!mainHtml.includes('name="referrer" content="strict-origin-when-cross-origin"') ||
    !mainHtml.includes('http-equiv="Permissions-Policy"')) {
  fail.push("Referrer and Permissions policies are missing.");
}


const mfaApp = readFileSync(path.join(root, "assets/app.js"), "utf8");
const mfaHtml = readFileSync(path.join(root, "index.html"), "utf8");
const mfaMigration = readFileSync(path.join(root, "supabase/migrations/20261223000000_enforce_mfa_for_enrolled_users.sql"), "utf8");
for (const required of ["signInWithPassword", "getAuthenticatorAssuranceLevel", "mfa.listFactors", "mfa.challenge", "mfa.verify", "mfa.enroll"]) {
  if (!mfaApp.includes(required)) fail.push("MFA implementation is missing: " + required);
}
if (!mfaHtml.includes('id="page-security"') || !mfaHtml.includes('id="loginMfaForm"')) {
  fail.push("MFA security settings and login challenge UI are required.");
}
if (!mfaMigration.includes("as restrictive for all to authenticated") ||
    !mfaMigration.includes("auth.mfa_factors") ||
    !mfaMigration.includes("aal2")) {
  fail.push("MFA RLS enforcement migration must restrict enrolled users to AAL2.");
}

console.log("Checked " + jsFiles.length + " JavaScript files, " + inlineScriptCount + " inline scripts, and " + localReferenceCount + " local HTML references.");

const visualSmokePath = path.join(root, "assets/visual-smoke-test.js");
if (!existsSync(visualSmokePath)) {
  fail.push("Authenticated visual smoke-test harness is missing.");
} else {
  const visualSmoke = readFileSync(visualSmokePath, "utf8");
  for (const required of [
    'params.get("adhq-visual-qa") !== "1"',
    'waitForAuthenticatedApp',
    'sign-in and MFA completion',
    'Read-only section navigation',
    'Arabic / English direction toggle',
    'window.__ADHQ_VISUAL_QA__',
    'No business data was created'
  ]) if (!visualSmoke.includes(required)) fail.push("Authenticated visual QA coverage missing: " + required);
  if (!mainHtml.includes("./assets/visual-smoke-test.js")) {
    fail.push("Authenticated visual QA harness is not loaded by the main app.");
  }
}

const liveThemePath = path.join(root, "assets/adhq-stitch-live-ui.css");
if (!existsSync(liveThemePath)) {
  fail.push("Live Stitch redesign stylesheet is missing.");
} else {
  const liveTheme = readFileSync(liveThemePath, "utf8");
  for (const required of [
    "--navy:#10213D", "--teal:#008B80", "--bg:#F7F6F1",
    "#app .sidebar", "#app .welcome", "#app .stats", "#app .agent-grid",
    "#app .table-panel", "#login .login-card", "@media(max-width:900px)",
    "@media(max-width:620px)", "prefers-reduced-motion"
  ]) if (!liveTheme.includes(required)) fail.push("Live Stitch redesign coverage missing: " + required);
  let liveDepth = 0;
  for (const char of liveTheme) { if (char === "{") liveDepth++; if (char === "}") liveDepth--; if (liveDepth < 0) break; }
  if (liveDepth !== 0) fail.push("Live Stitch redesign stylesheet has unbalanced CSS braces.");
  if (!mainHtml.includes("./assets/adhq-stitch-live-ui.css") ||
      mainHtml.indexOf("./assets/adhq-stitch-live-ui.css") < mainHtml.indexOf("./assets/adhq-stitch-enterprise-identity.css")) {
    fail.push("Live Stitch redesign must load after all existing visual theme layers.");
  }
}

const stitchThemePath = path.join(root, "assets/adhq-stitch-enterprise-identity.css");
if (!existsSync(stitchThemePath)) {
  fail.push("Stitch enterprise identity stylesheet is missing.");
} else {
  const stitchTheme = readFileSync(stitchThemePath, "utf8");
  const requiredTokens = [
    "--brand-navy:#0F1E3A", "--brand-turquoise:#00867B", "--bg:#FAF9F5",
    "--brand-graphite:#3A485B", "--brand-silver:#C5C6CE"
  ];
  for (const token of requiredTokens) if (!stitchTheme.includes(token)) fail.push("Stitch identity token missing: " + token);
  for (const required of [
    "Afacad+Flux", "Instrument+Sans", "Spline+Sans+Mono", "IBM+Plex+Sans+Arabic",
    ".sidebar", ".welcome", ".stat", ".agent-card", ".data-table", ".dialog-card",
    "html[dir=rtl]", "html[dir=ltr]", "@media(max-width:850px)",
    "@media(max-width:580px)", "prefers-reduced-motion"
  ]) if (!stitchTheme.includes(required)) fail.push("Stitch identity coverage missing: " + required);
  if (!mainHtml.includes("./assets/adhq-stitch-enterprise-identity.css") ||
      mainHtml.indexOf("./assets/adhq-stitch-enterprise-identity.css") < mainHtml.indexOf("./assets/adhq-v5-interface-refinement.css")) {
    fail.push("Stitch identity must load after the existing V5 component refinement layer.");
  }
  let depth = 0;
  for (const char of stitchTheme) { if (char === "{") depth++; if (char === "}") depth--; if (depth < 0) break; }
  if (depth !== 0) fail.push("Stitch identity stylesheet has unbalanced CSS braces.");
  if (/cdn\.tailwindcss\.com|@tailwind/i.test(stitchTheme + mainHtml)) {
    fail.push("Standalone Stitch Tailwind prototype dependencies must not be introduced into the production app shell.");
  }
  if (/Aiden Vance|\$48\.6M|sample revenue|demo data/i.test(stitchTheme)) {
    fail.push("Stitch prototype sample identities or metrics must not enter the live workspace.");
  }
}

if (fail.length) {
  console.error(fail.map((item, index) => (index + 1) + ". " + item).join("\n"));
  process.exit(1);
}
console.log("Static quality checks passed.");

const currencyHtml = readFileSync(path.join(root, "index.html"), "utf8");
const currencyApp = readFileSync(path.join(root, "assets/app.js"), "utf8");
const currencyCss = readFileSync(path.join(root, "assets/design-system.css"), "utf8");
if (!currencyHtml.includes('id="page-currency"') || !currencyHtml.includes('id="projectsSubnav"') ||
    !currencyApp.includes('https://api.frankfurter.dev/v2') || !currencyApp.includes('function updateCurrencyRate') ||
    !currencyApp.includes('data.rate') || !currencyCss.includes(".nav-submenu") || !currencyCss.includes(".currency-result")) {
  fail.push("Projects currency converter must include its nested navigation, live reference-rate retrieval, and responsive UI.");
}
if (currencyApp.includes("openexchangerates.org/api") || currencyApp.includes("app_id=")) {
  fail.push("Currency converter must not depend on an API key or paid exchange-rate service.");
}


// Executive workflow regression guards: keep analysis-only work separate from task execution.
const hqCore = readFileSync(path.join(root, "supabase/functions/hq-core-v2/index.ts"), "utf8");
const hqApp = readFileSync(path.join(root, "assets/app.js"), "utf8");
const approvalHelper = readFileSync(path.join(root, "supabase/functions/_shared/approval.ts"), "utf8");
const approvalTests = readFileSync(path.join(root, "supabase/functions/_shared/approval_test.ts"), "utf8");
const summaryStart = hqCore.indexOf('if (body.mode === "meeting_summary")');
const summaryEnd = hqCore.indexOf('const { data: agents', summaryStart);
if (summaryStart < 0 || summaryEnd <= summaryStart) {
  fail.push("Meeting summary must have a dedicated analysis-only backend mode.");
} else {
  const summaryBranch = hqCore.slice(summaryStart, summaryEnd);
  if (summaryBranch.includes('.from("tasks")') || summaryBranch.includes('.from("agent_runs")') || summaryBranch.includes('.from("approvals")')) {
    fail.push("Meeting summary mode must not create tasks, agent runs, or approval records.");
  }
}
if (!hqApp.includes('body:{mode:"meeting_summary",task}') || !hqCore.includes("requiresHumanApproval(taskText)")) {
  fail.push("Frontend summary routing and shared approval policy must stay connected.");
}
if (!approvalHelper.includes("export function requiresHumanApproval") ||
    !approvalTests.includes("ordinary English wording") ||
    !approvalTests.includes("ordinary Arabic conversion language") ||
    !approvalTests.includes("explicit sensitive actions")) {
  fail.push("Approval matching must retain its shared helper and regression tests.");
}
if (!hqApp.includes("activePlaybackSources") || !hqApp.includes("if(c.interrupted){stopVoicePlayback()") ||
    !hqApp.includes("lastTranscriptSpeaker")) {
  fail.push("Live CEO voice must retain interruption cancellation and transcript grouping.");
}
if (!hqApp.includes("voiceStart:") || !hqApp.includes("voiceConnected:") || !hqApp.includes("voiceNote:") ||
    !staticHtml.includes('data-i18n="voiceStart"') || !staticHtml.includes('data-i18n="voiceNote"')) {
  fail.push("Live CEO meeting controls and status messages must remain localized in Arabic and English.");
}
const v3Theme = readFileSync(path.join(root, "assets/figma-inspired-theme.css"), "utf8");
if (!v3Theme.includes("#app.shell{") || !v3Theme.includes("@media(max-width:850px)") ||
    !v3Theme.includes("@media(max-width:580px)") || !v3Theme.includes("prefers-reduced-motion")) {
  fail.push("V3 responsive layout and reduced-motion safeguards are required.");
}

const translationStart = hqApp.indexOf("const T={");
const translationEnd = hqApp.indexOf("};\nfunction tr", translationStart);
const translationTable = translationStart >= 0 && translationEnd > translationStart
  ? hqApp.slice(translationStart, translationEnd)
  : "";
for (const key of [
  "skipContent", "ceoAnalyticsTitle", "ceoAnalyticsSub", "ceoKpiCompletedLabel",
  "ceoKpiBlockedLabel", "ceoKpiProjectsLabel", "ceoKpiMeetingsLabel",
  "quickActionsTitle", "homeVoiceTitle", "homeTaskTitle", "homeAgentsTitle",
  "createProject", "launchProjectStudy", "studyPrivacyNote", "startResearch",
  "taskSearchPlaceholder", "allStatuses", "in_progress", "blocked"
]) {
  const count = [...translationTable.matchAll(new RegExp("\\b" + key + ":", "g"))].length;
  const localizedElement = staticHtml.includes('data-i18n="' + key + '"') ||
    staticHtml.includes('data-i18n-placeholder="' + key + '"');
  if (count < 2 || !localizedElement) {
    fail.push("Arabic and English translations are required for UI key: " + key);
  }
}

const executiveDashboard = readFileSync(path.join(root, "assets/executive-dashboard.js"), "utf8");
if (!executiveDashboard.includes("instance.dispose();charts.delete(id)") ||
    !executiveDashboard.includes('new ResizeObserver') ||
    !executiveDashboard.includes('language==="ar"?"ar":"en"') ||
    !executiveDashboard.includes("latest 100 loaded records")) {
  fail.push("Executive charts must dispose stale instances, resize with their containers, follow the selected language, and disclose the loaded-record window.");
}

if (!hqApp.includes('tr("studyStarting")') || !hqApp.includes('tr("studyStartedMessage")') ||
    !hqApp.includes('tr("studyMissingId")') || !hqApp.includes('tr("studyFailed")') ||
    !hqApp.includes('tr("unknownError")') || !hqApp.includes('lang==="ar"?"الرياض":"Riyadh"')) {
  fail.push("Project study workflow messages and city defaults must follow the selected interface language.");
}
if (!staticHtml.includes('data-i18n-placeholder="studyExample"')) {
  fail.push("Project study example placeholders must be localized.");
}
if (!hqApp.includes("function renderTasksList()") || !hqApp.includes('$("taskStatusFilter").addEventListener') ||
    !hqApp.includes("const taskTable=table(") || !hqApp.includes("taskTable+'</div>'") ||
    !staticHtml.includes('id="taskSearch"') || !staticHtml.includes('id="taskStatusFilter"')) {
  fail.push("Task search and status filters must remain wired to the live task list.");
}
if (!hqApp.includes('class="task-details"><summary>') || !hqApp.includes('tr("noTaskDescription")')) {
  fail.push("Task records must expose their saved descriptions in expandable details.");
}

for (const key of ["studyInProgress", "underReview", "studyPartial", "approvedForExecution", "projectInProgress", "projectExecuted", "projectColumn", "projectDetails", "currentStatus", "updateStatus", "viewDetails", "noProjectDescription", "projectNumber", "readOnly", "changeProjectStatus", "projectUnknownStatus",
  "confirmProjectCompleted", "confirmProjectApproved", "confirmProjectStatus", "projectUpdateError",
  "approveRequest", "rejectRequest", "approvalConfirm", "decisionNotesPrompt", "approvalSaveError", "approvalSaved",
  "cancelled", "voiceMeetingType", "generalMeetingType", "sensitiveActionReview", "noTaskDescription"]) {
  const count = [...translationTable.matchAll(new RegExp("\\b" + key + ":", "g"))].length;
  if (count < 2) fail.push("Project lifecycle label must be translated in Arabic and English: " + key);
}
if (!hqApp.includes("const PROJECT_STATUS_KEYS=Object.freeze") || !hqApp.includes("function projectStatusLabel(status)") || !hqApp.includes("projectStatusLabel(p.status)") || !hqApp.includes("projectStatusLabel(newStatus)")) {
  fail.push("Project lifecycle controls must render translated status labels.");
}
if (!hqApp.includes("tr(a.action_type)||a.action_type") || !hqApp.includes("tr(a.status)||a.status") || !hqApp.includes("voiceMeetingType")) {
  fail.push("Approval and meeting records must render translated type and status labels.");
}





const v4Theme = readFileSync(path.join(root, "assets/adhq-v4-visual-system.css"), "utf8");
if (!mainHtml.includes("./assets/adhq-v4-visual-system.css") || !v4Theme.includes("--bg:#f5f3ef") || !v4Theme.includes("@media(max-width:850px)") || !v4Theme.includes("prefers-reduced-motion")) {
  fail.push("ADHQ V4 visual system must be loaded with responsive and reduced-motion safeguards.");
}
const v5ThemePath = path.join(root, "assets/adhq-v5-interface-refinement.css");
if (!existsSync(v5ThemePath)) {
  fail.push("ADHQ V5 interface refinement stylesheet is missing.");
} else {
  const v5Theme = readFileSync(v5ThemePath, "utf8");
  if (!mainHtml.includes("./assets/adhq-v5-interface-refinement.css") ||
      !v5Theme.includes(".skill-lab-panel") ||
      !v5Theme.includes(".task-toolbar") ||
      !v5Theme.includes(".mfa-enroll-box") ||
      !v5Theme.includes(".currency-fields") ||
      !v5Theme.includes("@media(max-width:560px)") ||
      !v5Theme.includes("prefers-reduced-motion")) {
    fail.push("ADHQ V5 must style the real workforce, task, security and currency interfaces responsively.");
  }
  const sourceText = htmlText + "\n" + jsFiles.map(file => readFileSync(file, "utf8")).join("\n");
  const sourceClasses = new Set([...sourceText.matchAll(/\bclass(?:Name)?\s*=\s*["\x27`]([^"\x27`]+)["\x27`]/g)].flatMap(match => match[1].split(/\s+/)));
  const v5Classes = [...new Set([...v5Theme.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map(match => match[1]))];
  const orphanClasses = v5Classes.filter(name => !sourceClasses.has(name));
  if (orphanClasses.length) fail.push("ADHQ V5 contains selectors that do not match application markup: " + orphanClasses.join(", "));
}

if (fail.length) {
  console.error(fail.map((item, index) => (index + 1) + ". " + item).join("\n"));
  process.exit(1);
}
