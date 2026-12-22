import { createClient } from "npm:@supabase/supabase-js@2.57.0";
import { enforceMfaAal2IfEnrolled } from "../_shared/mfa.ts";

const SUPABASE_URL = "https://ujrfygzdgeavokyiruuy.supabase.co";
const PUBLISHABLE_KEY = Deno.env.get("HQ_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
const MODEL = "gemini-3.5-flash-lite";
const ALLOWED_ORIGINS = new Set(["https://aiagentabdullah.github.io", "http://localhost:8000", "http://127.0.0.1:8000"]);

function reply(body: unknown, status = 200, origin = "") {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
    "Vary": "Origin"
  });
  if (origin && ALLOWED_ORIGINS.has(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}
function parseJson(raw: string): any {
  const clean = raw.replace(/```(?:json)?/gi, "").trim();
  const start = clean.indexOf("{"), end = clean.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("INVALID_MODEL_JSON");
  return JSON.parse(clean.slice(start, end + 1));
}
function safeText(value: unknown, max = 1400) { return String(value ?? "").slice(0, max); }

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  const workerCount = Math.max(1, Math.min(Math.floor(concurrency) || 1, items.length));
  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (true) {
      const index = cursor++;
      if (index >= items.length) return;
      results[index] = await mapper(items[index], index);
    }
  }));
  return results;
}

async function readStreamLimited(stream: ReadableStream<Uint8Array> | null, maxBytes: number, label: string): Promise<string> {
  if (!stream) return "";
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error(label + "_RESPONSE_TOO_LARGE");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const output = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(output);
}

async function readLimitedText(response: Response, maxBytes: number, label: string): Promise<string> {
  const declared = Number(response.headers.get("content-length") || 0);
  if (declared > maxBytes) throw new Error(label + "_RESPONSE_TOO_LARGE");
  return await readStreamLimited(response.body, maxBytes, label);
}

async function readJsonBody(req: Request, maxBytes = 16_384): Promise<Record<string, unknown>> {
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > maxBytes) throw new Error("REQUEST_TOO_LARGE");
  const raw = await readStreamLimited(req.body, maxBytes, "REQUEST");
  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("INVALID_JSON");
    return parsed as Record<string, unknown>;
  } catch {
    throw new Error("INVALID_JSON");
  }
}
function asArray(value: unknown) { return Array.isArray(value) ? value : []; }
function number(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}
function sumRange(rows: any[], lowKey: string, highKey: string) {
  return rows.reduce((out, row) => ({
    low: out.low + number(row?.[lowKey]),
    high: out.high + Math.max(number(row?.[lowKey]), number(row?.[highKey], number(row?.[lowKey])))
  }), { low: 0, high: 0 });
}
function decodeSearchEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_m, n) => {
      const codePoint = Number(n);
      return codePoint >= 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, n) => {
      const codePoint = parseInt(n, 16);
      return codePoint >= 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : "";
    })
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
}
function stripSearchMarkup(value: string): string {
  return decodeSearchEntities(value.replace(/<!\[CDATA\[/g, "").replace(/\]\]>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ")).trim();
}
function extractSearchAnchors(html: string) {
  const anchors = [...html.matchAll(/<a\b([^>]*class=["'][^"']*result__a[^"']*["'][^>]*)>([\s\S]*?)<\/a>/gi)];
  const snippets = [...html.matchAll(/<a\b([^>]*class=["'][^"']*result__snippet[^"']*["'][^>]*)>([\s\S]*?)<\/a>/gi)];
  return anchors.slice(0, 10).map((match: any, index: number) => {
    const href = match[1].match(/\bhref=["']([^"']+)["']/i)?.[1] || "";
    let finalUrl = "";
    try {
      const parsed = new URL(decodeSearchEntities(href), "https://html.duckduckgo.com");
      finalUrl = parsed.searchParams.get("uddg") || parsed.href;
      finalUrl = new URL(finalUrl).href;
    } catch { finalUrl = ""; }
    const title = stripSearchMarkup(match[2]);
    const snippet = stripSearchMarkup(snippets[index]?.[2] || "");
    if (!title || !finalUrl.startsWith("https://")) return null;
    const host = new URL(finalUrl).hostname.toLowerCase();
    if (host.endsWith("duckduckgo.com")) return null;
    return {
      title: title.slice(0, 240),
      url: finalUrl.slice(0, 1200),
      snippet: (snippet || "نتيجة بحث عامة؛ افتح الرابط للتحقق من التفاصيل.").slice(0, 900),
      published_at: null
    };
  }).filter(Boolean);
}
function parseRssFeed(xml: string, provider: string) {
  const items = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].slice(0, 12);
  return items.map((match: any) => {
    const block = match[1];
    const field = (tag: string) => {
      const lower = block.toLowerCase();
      const pos = lower.indexOf("<" + tag.toLowerCase());
      if (pos < 0) return "";
      const contentStart = block.indexOf(">", pos) + 1;
      const close = lower.indexOf("</" + tag.toLowerCase() + ">", contentStart);
      return close >= contentStart ? block.slice(contentStart, close) : "";
    };
    const title = stripSearchMarkup(field("title"));
    const snippet = stripSearchMarkup(field("description") || field("content:encoded"));
    const rawUrl = decodeSearchEntities(field("link").trim());
    let finalUrl = "";
    try { finalUrl = new URL(rawUrl).href; } catch { finalUrl = ""; }
    if (!title || !finalUrl.startsWith("https://")) return null;
    return {
      title: title.slice(0, 240),
      url: finalUrl.slice(0, 1200),
      snippet: (snippet || "نتيجة من موجز RSS؛ افتح الرابط للتحقق من التفاصيل.").slice(0, 900),
      published_at: stripSearchMarkup(field("pubDate")) || null,
      provider
    };
  }).filter(Boolean);
}

async function runSearchProvider(name: string, url: string, accept: string, parser: (body: string) => any[]) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {
      headers: { "Accept": accept, "User-Agent": "Mozilla/5.0 (compatible; ADHQResearch/1.1)" },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(name.toUpperCase() + "_HTTP_" + response.status);
    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (!/(text\/html|application\/(?:rss\+xml|xml)|text\/xml)/i.test(contentType)) throw new Error(name.toUpperCase() + "_UNEXPECTED_CONTENT_TYPE");
    const body = await readLimitedText(response, 1_500_000, name.toUpperCase());
    const sources = parser(body);
    if (!sources.length) throw new Error(name.toUpperCase() + "_EMPTY_RESULTS");
    return { name, ok: true, sources };
  } finally { clearTimeout(timer); }
}

async function searchPublicWeb(query: string): Promise<{ sources: any[]; query: string; providers: any[]; failures: string[] }> {
  const encoded = encodeURIComponent(query);
  const tasks = [
    runSearchProvider(
      "duckduckgo",
      "https://html.duckduckgo.com/html/?kl=sa-ar&q=" + encoded,
      "text/html,application/xhtml+xml",
      extractSearchAnchors
    ),
    runSearchProvider(
      "bing_rss",
      "https://www.bing.com/search?format=rss&mkt=ar-SA&setlang=ar-SA&q=" + encoded,
      "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      (body) => parseRssFeed(body, "bing_rss")
    ),
    runSearchProvider(
      "google_news_rss",
      "https://news.google.com/rss/search?q=" + encoded + "&hl=ar&gl=SA&ceid=SA:ar",
      "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      (body) => parseRssFeed(body, "google_news_rss")
    )
  ];

  const settled = await Promise.allSettled(tasks);
  const sources: any[] = [];
  const diagnostics: any[] = [];
  const failures: string[] = [];
  for (let i = 0; i < settled.length; i++) {
    const result = settled[i];
    if (result.status === "fulfilled") {
      diagnostics.push({ provider: result.value.name, status: "success", results: result.value.sources.length });
      sources.push(...result.value.sources);
    } else {
      const detail = safeText(result.reason instanceof Error ? result.reason.message : result.reason, 180);
      const provider = ["duckduckgo", "bing_rss", "google_news_rss"][i];
      diagnostics.push({ provider, status: "unavailable", error: detail });
      failures.push(provider + "=" + detail);
      console.warn("hq-project-study-search-provider-failed", provider, detail);
    }
  }

  const unique = new Map<string, any>();
  for (const item of sources) {
    try {
      const url = new URL(String(item.url || ""));
      if (url.protocol !== "https:" || !url.hostname || url.hostname.endsWith("duckduckgo.com")) continue;
      const key = url.href.split("#")[0];
      if (!unique.has(key)) unique.set(key, item);
    } catch { /* Ignore malformed search results. */ }
  }
  const merged = [...unique.values()].slice(0, 24);
  console.info("hq-project-study-search-complete", {
    provider_count: diagnostics.length,
    successful_providers: diagnostics.filter((x: any) => x.status === "success").length,
    result_count: merged.length
  });
  return { sources: merged, query, providers: diagnostics, failures };
}

async function gemini(prompt: string, system: string, grounded = false, maxTokens = 3500): Promise<{ text: string; sources: any[]; queries: string[] }> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new Error("GEMINI_NOT_CONFIGURED");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), grounded ? 55000 : 40000);
  try {
    const payload: Record<string, unknown> = {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.18, maxOutputTokens: maxTokens, responseMimeType: "application/json" }
    };
    if (grounded) payload.tools = [{ google_search: {} }];
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const raw = await readLimitedText(res, 1_500_000, "GEMINI");
    let data: any = {};
    try { data = JSON.parse(raw); } catch { throw new Error("GEMINI_INVALID_JSON"); }
    if (!res.ok) throw new Error("GEMINI_HTTP_" + res.status + ": " + safeText(data?.error?.message, 260));
    const text = (data?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || "").join("").trim();
    if (!text) throw new Error("GEMINI_EMPTY_RESPONSE");
    const meta = data?.candidates?.[0]?.groundingMetadata || {};
    const sources = asArray(meta.groundingChunks).map((chunk: any) => chunk?.web).filter((web: any) => web?.uri)
      .map((web: any) => ({ title: safeText(web.title || web.uri, 240), url: safeText(web.uri, 1200) }));
    const queries = asArray(meta.webSearchQueries).map((q: any) => safeText(q, 300)).filter(Boolean);
    return { text, sources, queries };
  } finally { clearTimeout(timer); }
}
async function geminiWithRetry(prompt: string, system: string, grounded = false, maxTokens = 3500) {
  let lastError: unknown = null;
  const maxAttempts = 3;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try { return await gemini(prompt, system, grounded, maxTokens); }
    catch (error) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      const transient = /GEMINI_HTTP_(408|429|500|502|503|504)|AbortError|aborted|timed out|network/i.test(message);
      if (!transient || attempt >= maxAttempts - 1) throw error;
      const backoffMs = Math.min(8000, 1500 * (2 ** attempt));
      const jitterMs = Math.floor(Math.random() * 500);
      console.warn("hq-project-study Gemini transient failure; backing off", {
        attempt: attempt + 1,
        next_delay_ms: backoffMs + jitterMs,
        message: safeText(message, 220)
      });
      await new Promise(resolve => setTimeout(resolve, backoffMs + jitterMs));
    }
  }
  throw lastError || new Error("GEMINI_RETRY_FAILED");
}
function buildFinancialModel(finance: any) {
  const capex = asArray(finance?.startup_capex).map((x: any) => ({
    item: safeText(x.item, 180), low_sar: number(x.low_sar), high_sar: Math.max(number(x.low_sar), number(x.high_sar)),
    notes: safeText(x.notes, 500)
  }));
  const opex = asArray(finance?.monthly_opex).map((x: any) => ({
    item: safeText(x.item, 180), low_sar: number(x.low_sar), high_sar: Math.max(number(x.low_sar), number(x.high_sar)),
    notes: safeText(x.notes, 500)
  }));
  const capexTotal = sumRange(capex, "low_sar", "high_sar");
  const opexTotal = sumRange(opex, "low_sar", "high_sar");
  const assumptions = finance?.assumptions || {};
  const averageOrder = number(assumptions.average_order_value_sar);
  const variableCostPct = Math.min(0.95, number(assumptions.variable_cost_pct, 0.35));
  const scenarios = asArray(finance?.scenarios).map((s: any) => {
    const orders = number(s.monthly_orders);
    const ticket = number(s.average_order_value_sar, averageOrder);
    const variablePct = Math.min(0.95, number(s.variable_cost_pct, variableCostPct));
    const revenue = orders * ticket;
    const variableCost = revenue * variablePct;
    const contribution = revenue - variableCost;
    const fixedOpexMid = (opexTotal.low + opexTotal.high) / 2;
    const operatingProfit = contribution - fixedOpexMid;
    const breakEvenOrders = ticket > 0 ? Math.ceil(fixedOpexMid / (ticket * (1 - variablePct))) : null;
    return {
      name: safeText(s.name, 100), monthly_orders: orders, average_order_value_sar: ticket,
      monthly_revenue_sar: Math.round(revenue), variable_cost_pct: Math.round(variablePct * 100),
      estimated_monthly_operating_profit_sar: Math.round(operatingProfit),
      break_even_orders_per_month: breakEvenOrders,
      payback_months: operatingProfit > 0 ? Math.ceil(((capexTotal.low + capexTotal.high) / 2) / operatingProfit) : null
    };
  });
  return {
    startup_capex: capex, monthly_opex: opex, startup_capex_total_sar: capexTotal,
    monthly_opex_total_sar: opexTotal,
    assumptions: {
      average_order_value_sar: averageOrder,
      variable_cost_pct: Math.round(variableCostPct * 100),
      note: "الحسابات تقديرية قبل التمويل والضرائب والزكاة والإهلاك، وتعتمد على الافتراضات المدخلة."
    },
    scenarios,
    calculation_basis: "الإيراد = عدد الطلبات × متوسط قيمة الطلب. الربح التشغيلي التقديري = الإيراد بعد التكلفة المتغيرة − متوسط المصروفات الثابتة."
  };
}
function normalizeSources(sources: any[]) {
  const seen = new Set<string>();
  return sources.filter((s: any) => /^https:\/\//i.test(String(s.url || "")) && !seen.has(s.url) && seen.add(s.url))
    .slice(0, 45).map((s: any, i: number) => ({ id: i + 1, title: safeText(s.title || s.url, 240), url: safeText(s.url, 1200) }));
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  if (req.method === "OPTIONS") return reply({}, 204, origin);
  if (req.method !== "POST") return reply({ error: "METHOD_NOT_ALLOWED" }, 405, origin);
  if (origin && !ALLOWED_ORIGINS.has(origin)) return reply({ error: "ORIGIN_NOT_ALLOWED" }, 403, origin);

  try {
    const authorization = req.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return reply({ error: "AUTH_REQUIRED" }, 401, origin);
    const userDb = createClient(SUPABASE_URL, PUBLISHABLE_KEY, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: userData, error: userError } = await userDb.auth.getUser();
    if (userError || !userData?.user) return reply({ error: "INVALID_SESSION" }, 401, origin);
    if (!await enforceMfaAal2IfEnrolled(SUPABASE_URL, PUBLISHABLE_KEY, authorization)) return reply({ error: "MFA_REQUIRED" }, 403, origin);
    const { data: membership, error: memberError } = await userDb.from("organization_members")
      .select("organization_id,role").eq("user_id", userData.user.id).maybeSingle();
    if (memberError || !membership) return reply({ error: "COMPANY_MEMBERSHIP_NOT_FOUND" }, 403, origin);
    if (!["owner", "admin"].includes(String(membership.role).toLowerCase())) return reply({ error: "ADMIN_REQUIRED" }, 403, origin);

    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!serviceKey) throw new Error("SERVICE_ROLE_NOT_CONFIGURED");
    const adminDb = createClient(SUPABASE_URL, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    let body: Record<string, unknown>;
    try { body = await readJsonBody(req); }
    catch (error) {
      const code = error instanceof Error ? error.message : "INVALID_JSON";
      return reply({ error: code }, code === "REQUEST_TOO_LARGE" ? 413 : 400, origin);
    }
    const action = safeText(body.action || "list", 30);
    const organizationId = membership.organization_id;

    if (action === "list") {
      const { data, error } = await adminDb.from("project_studies")
        .select("id,project_id,title,business_type,city,status,progress,executive_summary,created_at,completed_at")
        .eq("organization_id", organizationId).order("created_at", { ascending: false }).limit(100);
      if (error) throw new Error("STUDY_LIST_FAILED: " + error.message);
      return reply({ ok: true, studies: data || [] }, 200, origin);
    }
    if (action === "get") {
      const id = safeText(body.id, 80);
      if (!id) return reply({ error: "STUDY_ID_REQUIRED" }, 400, origin);
      const { data, error } = await adminDb.from("project_studies").select("*")
        .eq("id", id).eq("organization_id", organizationId).maybeSingle();
      if (error) throw new Error("STUDY_READ_FAILED: " + error.message);
      if (!data) return reply({ error: "STUDY_NOT_FOUND" }, 404, origin);
      return reply({ ok: true, study: data }, 200, origin);
    }
    if (action !== "create") return reply({ error: "INVALID_ACTION" }, 400, origin);

    const title = safeText(body.title, 180).trim();
    const businessType = safeText(body.business_type || title, 120).trim();
    const city = safeText(body.city || "الرياض", 100).trim();
    const initialBudget = body.initial_budget_sar == null || body.initial_budget_sar === "" ? null : number(body.initial_budget_sar);
    const projectId = safeText(body.project_id, 80).trim();
    if (!title || title.length < 3) return reply({ error: "PROJECT_TITLE_REQUIRED" }, 400, origin);
    if (projectId && !/^[0-9a-f-]{36}$/i.test(projectId)) return reply({ error: "INVALID_PROJECT_ID" }, 400, origin);
    if (projectId) {
      const { data: linkedProject, error: projectLookupError } = await adminDb.from("projects")
        .select("id,status").eq("id", projectId).eq("organization_id", organizationId).maybeSingle();
      if (projectLookupError || !linkedProject) return reply({ error: "PROJECT_NOT_FOUND" }, 404, origin);
    }
    const requestContext = {
      target_customer: safeText(body.target_customer, 500),
      business_model: safeText(body.business_model, 500),
      initial_budget_sar: initialBudget,
      constraints: safeText(body.constraints, 1200),
      requested_language: "ar"
    };
    const { data: study, error: createError } = await adminDb.from("project_studies").insert({
      organization_id: organizationId, requested_by: userData.user.id, project_id: projectId || null, title, business_type: businessType,
      city, initial_budget_sar: initialBudget, request_context: requestContext, status: "researching", progress: 5, model: MODEL
    }).select("id").single();
    if (createError || !study) throw new Error("STUDY_CREATE_FAILED: " + (createError?.message || "no id"));
    const studyId = study.id;
    if (projectId) {
      const { error: projectStatusError } = await adminDb.from("projects").update({ status: "study_in_progress" })
        .eq("id", projectId).eq("organization_id", organizationId)
        .not("status", "in", '("completed","approved_for_execution","in_progress")');
      if (projectStatusError) console.warn("hq-project-study-project-status-update-failed", safeText(projectStatusError.message, 240));
    }

    try {
      const { data: agents, error: agentsError } = await adminDb.from("ai_agents")
        .select("id,name,agent_role,system_prompt,capabilities")
        .eq("organization_id", organizationId).eq("enabled", true).eq("authorized", true);
      if (agentsError) throw new Error("AGENT_LOOKUP_FAILED: " + agentsError.message);
      const agentRows = agents || [];
      const findAgent = (pattern: RegExp) => agentRows.find((a: any) => pattern.test(a.name + " " + a.agent_role));
      const teams = [
        { key: "market", title: "السوق والتسويق والمنافسة", agents: [findAgent(/CMO|التسويق/i), findAgent(/Business Development|تطوير الأعمال/i), findAgent(/Data|BI|البيانات/i)].filter(Boolean), focus: "market demand, local customer segments, current competitors operating in the named city, published prices, business positioning, digital channels, market gaps, realistic demand indicators and source dates" },
        { key: "operations", title: "التشغيل والتقنية والأنظمة", agents: [findAgent(/COO|العمليات/i), findAgent(/CTO|التقنية/i), findAgent(/Legal|Compliance|قانون|امتثال/i)].filter(Boolean), focus: "operating model, location and capacity assumptions, equipment and suppliers, staffing, service levels, permits and Saudi regulatory requirements, launch timeline, operational risks" },
        { key: "finance", title: "المالية والاستثمار", agents: [findAgent(/CFO|المالية/i), findAgent(/Ventures|استثمارات/i)].filter(Boolean), focus: "Saudi Riyal startup CAPEX, monthly OPEX, pricing and unit economics, scenarios, working capital, break-even, sensitivity, funding needs and assumptions" }
      ];
      const teamView = teams.map(t => ({ name: t.title, agents: t.agents.map((a: any) => a.name + " · " + a.agent_role) }));
      await adminDb.from("project_studies").update({ progress: 12, updated_at: new Date().toISOString() })
        .eq("id", studyId).eq("organization_id", organizationId);

      const baseContext = [
        "Business concept: " + businessType + " / " + title,
        "City and country: " + city + ", Saudi Arabia",
        "User constraints: " + JSON.stringify(requestContext),
        "Research date: " + new Date().toISOString(),
        "Currency: SAR. Units: metric. Timezone: Asia/Riyadh.",
        "Research only public information. Search the web for the exact city and Saudi Arabia. Prefer official Saudi government sources, company official pages and current published price lists. Include direct URLs and distinguish facts from estimates.",
        "Do not fabricate TAM/SAM/SOM, market shares, company counts, competitor prices, regulations, rent, salaries, equipment prices or customer volumes. If a reliable figure is not found, state that it is unavailable and provide a clearly labelled planning assumption.",
        "Use only the attached public web-search results as evidence. Cite exact source URLs, and distinguish verified local branches from national providers. Search results are leads, not proof of a branch or a price if the snippet does not establish it.",
        "Return valid JSON only."
      ].join("\n");
      const specialistResults = await mapWithConcurrency(teams, 2, async (team) => {
        let webResult: { sources: any[]; query: string; providers: any[]; failures: string[] } | null = null;
        let attemptedQuery = "";
        try {
          const agentContext = team.agents.map((a: any) => "Agent: " + a.name + " / " + a.agent_role + "\nCapabilities: " + JSON.stringify(a.capabilities || []) + "\nGuidance: " + safeText(a.system_prompt, 1100)).join("\n\n");
          const prompt = baseContext + "\n\nYour specialist remit: " + team.focus +
            "\n\nBuild a rigorous evidence-led specialist analysis. Include structured data, ranges, caveats, source names and URLs. " +
            (team.key === "market"
              ? "JSON keys: market_overview, demand_drivers, customer_segments[], competitors[{name,coverage,positioning,price_examples,advantages,weaknesses,source_url}], price_benchmarks[], opportunities[], market_gaps[], confidence_notes."
              : team.key === "operations"
              ? "JSON keys: recommended_model, location_criteria[], equipment_and_setup[], staffing_plan[], permits_and_compliance[], operating_workflow[], launch_timeline[{phase,duration_weeks,deliverables}], operational_risks[]."
              : "JSON keys: startup_capex[{item,low_sar,high_sar,notes}], monthly_opex[{item,low_sar,high_sar,notes}], assumptions{average_order_value_sar,variable_cost_pct}, scenarios[{name,monthly_orders,average_order_value_sar,variable_cost_pct}], working_capital_sar, funding_notes, financial_caveats.") +
            "\n\nAssigned ADHQ specialists:\n" + (agentContext || team.title);
          const searchQuery = team.key === "market"
            ? businessType + " " + city + " السعودية منافسين أسعار خدمات السوق"
            : team.key === "operations"
            ? businessType + " السعودية اشتراطات ترخيص بلدي معدات تشغيل"
            : businessType + " " + city + " السعودية تكلفة تأسيس معدات إيجار رواتب أسعار";
          attemptedQuery = searchQuery;
          const web = await searchPublicWeb(searchQuery);
          webResult = web;
          const evidence = web.sources.map((item: any, index: number) =>
            "[" + (index + 1) + "] " + item.title + "\nURL: " + item.url + "\nSnippet: " + item.snippet + "\nDate: " + (item.published_at || "not provided")
          ).join("\n\n");
          const researchedPrompt = prompt + (evidence
            ? "\n\nLIVE WEB SEARCH RESULTS (fetched now; cite only exact URLs below):\n" + evidence
            : "\n\nLIVE WEB SEARCH UNAVAILABLE for this team. Do not claim current web research was performed. Produce a preliminary analysis using clearly labelled planning assumptions, list all facts needing verification, and do not invent competitors, sources, local branches, prices or regulations.") +
            "\n\nIf results do not prove a fact, mark it as unverified or a planning assumption.";
          const result = await geminiWithRetry(researchedPrompt, "أنت فريق استشاري سعودي متعدد التخصصات. حلل نتائج البحث المرفقة إن وجدت، واستخدم خبرتك دون اختلاق وقائع أو مصادر. إذا لم تتوفر نتائج، قدم تحليلاً أولياً معلناً بوضوح أنه غير موثق ببحث حي. " + team.title, false, 4200);
          return { key: team.key, title: team.title, agents: team.agents.map((a: any) => a.name), data: parseJson(result.text), sources: web.sources, queries: [searchQuery], search_providers: web.providers, search_failures: web.failures, ok: true };
        } catch (error) {
          const detail = safeText(error instanceof Error ? error.message : error, 500);
          console.error("hq-project-study-team-failed", team.key, detail);
          return {
            key: team.key, title: team.title, agents: team.agents.map((a: any) => a.name),
            data: {}, sources: webResult?.sources || [], queries: attemptedQuery ? [attemptedQuery] : [],
            search_providers: webResult?.providers || [], search_failures: webResult?.failures || [],
            ok: false, error: detail
          };
        }
      });
      const successful = specialistResults.filter((r: any) => r.ok);
      const sources = normalizeSources(specialistResults.flatMap((r: any) => r.sources || []));
      const raw = Object.fromEntries(successful.map((r: any) => [r.key, r.data]));
      const teamStatus = specialistResults.map((r: any) => ({
        team: r.title, agents: r.agents, status: r.ok ? "completed" : "failed", error: r.error || null
      }));
      if (!successful.length) {
        const summary = "تم حفظ الدراسة كمسودة أولية، لكن خدمة الذكاء الاصطناعي غير متاحة مؤقتاً. لم يتم اختلاق تحليل أو أرقام مالية. أعد المحاولة لاحقاً لإكمال الدراسة.";
        const fallbackData = {
          executive_summary: summary,
          recommendation: {
            decision: "لا تتخذ قراراً استثمارياً قبل اكتمال التحليل والتحقق من البيانات.",
            confidence: "غير متاحة",
            why: "تعذر توليد تحليلات الفرق بسبب تعطل مؤقت في مزود الذكاء الاصطناعي."
          },
          market: { overview: "لم تتوفر نتائج تحليل موثوقة بعد.", demand_drivers: [], customer_segments: [], competitors: [], price_benchmarks: [], market_gaps: [], opportunities: [] },
          operations: { model: "لم يكتمل التحليل التشغيلي.", location_criteria: [], equipment: [], staffing: [], workflow: [], timeline: [] },
          finance: { calculated: buildFinancialModel({}) },
          regulations: [],
          risks: [{ risk: "تعطل مؤقت في مزود الذكاء الاصطناعي.", impact: "تأخر اكتمال الدراسة.", mitigation: "إعادة المحاولة بعد عودة الخدمة، والتحقق من البيانات قبل الاستثمار." }],
          implementation_roadmap: [],
          assumptions: ["لم يتم إنشاء افتراضات رقمية لعدم توفر تحليل الذكاء الاصطناعي."],
          data_gaps: ["تحليل السوق والمنافسين والأسعار.", "التكاليف التأسيسية والتشغيلية.", "التراخيص والاشتراطات المحلية."],
          next_steps: ["إعادة تشغيل الدراسة بعد استقرار مزود الذكاء الاصطناعي.", "التحقق من عروض الأسعار والاشتراطات من مصادرها الرسمية."],
          research: {
            model: MODEL, researched_at: new Date().toISOString(), grounded_search: sources.length > 0,
            search_diagnostics: specialistResults.map((r: any) => ({ team: r.title, providers: r.search_providers || [], failures: r.search_failures || [] })),
            teams: teamStatus, queries: [...new Set(specialistResults.flatMap((r: any) => r.queries || []))].slice(0, 30),
            sources, failed_teams: specialistResults.map((r: any) => ({ team: r.title, error: r.error || "AI_PROVIDER_UNAVAILABLE" }))
          },
          caveats: ["هذه مسودة غير مكتملة وليست دراسة جدوى نهائية.", "لا توجد توصية استثمارية أو أرقام مالية موثقة في هذه النسخة."]
        };
        const { error: partialSaveError } = await adminDb.from("project_studies").update({
          study_data: fallbackData, sources, executive_summary: summary, status: "partial",
          progress: 100, completed_at: new Date().toISOString(), updated_at: new Date().toISOString(),
          error: "AI_PROVIDER_TEMPORARILY_UNAVAILABLE"
        }).eq("id", studyId).eq("organization_id", organizationId);
        if (partialSaveError) throw new Error("STUDY_SAVE_FAILED: " + partialSaveError.message);
        if (projectId) await adminDb.from("projects").update({ status: "study_partial" })
          .eq("id", projectId).eq("organization_id", organizationId).eq("status", "study_in_progress");
        return reply({ ok: true, study_id: studyId, status: "partial", progress: 100, summary, study_data: fallbackData, warning: "AI_PROVIDER_TEMPORARILY_UNAVAILABLE" }, 200, origin);
      }
      await adminDb.from("project_studies").update({ progress: 72, updated_at: new Date().toISOString() })
        .eq("id", studyId).eq("organization_id", organizationId);
      const synthesisPrompt = [
        "أنشئ دراسة جدوى تنفيذية متكاملة باللغة العربية اعتماداً حصراً على تحليلات الفرق ومصادر البحث المرفقة.",
        "اسم الدراسة: " + title + " | النشاط: " + businessType + " | المدينة: " + city + "، السعودية.",
        "البيانات الأولية: " + JSON.stringify(requestContext),
        "نتائج فرق التخصص: " + JSON.stringify(raw).slice(0, 27000),
        "المصادر ونتائج البحث العامة التي جُمعت مباشرة لهذه الدراسة: " + JSON.stringify(sources).slice(0, 12000),
        "أعد JSON صالحاً بالمفاتيح: executive_summary, recommendation{decision,confidence,why}, market{overview,demand_drivers[],customer_segments[],competitors[],price_benchmarks[],market_gaps[],opportunities[]}, business_model, operations{model,location_criteria[],equipment[],staffing[],workflow[],timeline[]}, finance{startup_capex[],monthly_opex[],assumptions,scenarios[],working_capital_sar,notes}, regulations[], risks[{risk,impact,mitigation}], implementation_roadmap[{phase,duration,deliverables}], assumptions[], data_gaps[], next_steps[].",
        "أعد competitor objects بهذه المفاتيح: name,coverage,positioning,price_examples,advantages,weaknesses,source_url. لا تستخدم source_url إلا إذا كان مطابقاً تماماً لأحد URLs في قائمة المصادر. لا تضع رقماً سوقياً بلا مصدر أو تصفه كتقدير.",
        "finance startup_capex/monthly_opex elements: item,low_sar,high_sar,notes. scenarios elements: name,monthly_orders,average_order_value_sar,variable_cost_pct. نسب التكلفة المتغيرة decimals بين 0 و1.",
        "لا تخلط تكلفة تأسيس لمرة واحدة بالمصروفات الشهرية. اذكر إن كانت الأسعار من صفحات منافسين أو تقديرات تخطيطية. لا تدّع دقة أو يقيناً غير متاح. إذا نقصت البيانات، اذكر ذلك صراحة.",
        "لا تضع أي أرقام نهائية لحجم السوق أو الحصة السوقية ما لم يوجد مصدر موثوق واضح."
      ].join("\n\n");
      let report: any;
      let synthesisError = "";
      try {
        const finalResult = await geminiWithRetry(synthesisPrompt, "أنت CEO ومستشار استثمار في السعودية. ادمج تقارير CFO وCOO وCMO وData & BI وBusiness Development وLegal في دراسة واحدة، واحفظ الدقة والشفافية. أعد JSON فقط.", false, 6500);
        report = parseJson(finalResult.text);
      } catch (error) {
        synthesisError = safeText(error instanceof Error ? error.message : error, 320);
        console.warn("hq-project-study-synthesis-fallback", synthesisError);
        report = {
          executive_summary: "اكتملت مخرجات بعض الفرق التخصصية، لكن تعذر الدمج التنفيذي بسبب تعطل مؤقت في مزود الذكاء الاصطناعي. عُرضت المخرجات المتاحة دون اختلاق استنتاجات إضافية.",
          recommendation: { decision: "مراجعة المخرجات التخصصية والتحقق منها قبل أي قرار استثماري.", confidence: "محدودة", why: "لم تكتمل مرحلة الدمج التنفيذي." },
          market: raw.market || {},
          operations: raw.operations || {},
          finance: raw.finance || {},
          regulations: asArray(raw.operations?.permits_and_compliance),
          risks: asArray(raw.operations?.operational_risks),
          implementation_roadmap: asArray(raw.operations?.launch_timeline),
          assumptions: ["هذه نسخة جزئية لأن الدمج التنفيذي لم يكتمل."],
          data_gaps: ["مراجعة الاتساق بين مخرجات الفرق.", "التحقق من الأسعار والاشتراطات والمصادر."],
          next_steps: ["إعادة تشغيل الدمج التنفيذي عند استقرار مزود الذكاء الاصطناعي.", "التحقق من الأرقام والمصادر قبل الاستثمار."]
        };
      }
      const finance = buildFinancialModel(report.finance || raw.finance || {});
      const allSources = normalizeSources([...sources, ...asArray(report.sources)]);
      const studyData = {
        ...report,
        finance: { ...(report.finance || {}), calculated: finance },
        research: {
          model: MODEL, researched_at: new Date().toISOString(), grounded_search: specialistResults.some((r: any) => (r.sources || []).length > 0),
          search_diagnostics: specialistResults.map((r: any) => ({ team: r.title, providers: r.search_providers || [], failures: r.search_failures || [] })),
          teams: teamStatus, queries: [...new Set(specialistResults.flatMap((r: any) => r.queries || []))].slice(0, 30),
          sources: allSources, synthesis_fallback: !!synthesisError, synthesis_error: synthesisError || null,
          failed_teams: specialistResults.filter((r: any) => !r.ok).map((r: any) => ({ team: r.title, error: r.error }))
        },
        caveats: [
          "هذه دراسة أولية مبنية على المصادر العامة المتاحة وقت البحث وليست عرض سعر أو ضماناً للنتائج.",
          "الأرقام التقديرية تحتاج عروض أسعار محلية وتحققاً ميدانياً قبل الاستثمار.",
          "الأرباح المحسوبة تشغيلية تقريبية قبل التمويل والضرائب والزكاة والإهلاك."
        ]
      };
      const summary = safeText(report.executive_summary || report.recommendation?.decision || "اكتملت الدراسة مع إرفاق التحفظات ومصادر البحث.", 5000);
      const status = specialistResults.every((r: any) => r.ok) && !synthesisError ? "completed" : "partial";
      const { error: saveError } = await adminDb.from("project_studies").update({
        study_data: studyData, sources: allSources, executive_summary: summary, status,
        progress: 100, completed_at: new Date().toISOString(), updated_at: new Date().toISOString(), error: synthesisError ? "SYNTHESIS_FALLBACK" : null
      }).eq("id", studyId).eq("organization_id", organizationId);
      if (saveError) throw new Error("STUDY_SAVE_FAILED: " + saveError.message);
      if (projectId) await adminDb.from("projects").update({ status: status === "completed" ? "under_review" : "study_partial" })
        .eq("id", projectId).eq("organization_id", organizationId).eq("status", "study_in_progress");
      return reply({ ok: true, study_id: studyId, status, progress: 100, summary, study_data: studyData }, 200, origin);
    } catch (error) {
      const message = safeText(error instanceof Error ? error.message : error, 1000);
      await adminDb.from("project_studies").update({
        status: "failed", progress: 100, error: message, updated_at: new Date().toISOString()
      }).eq("id", studyId).eq("organization_id", organizationId);
      if (projectId) await adminDb.from("projects").update({ status: "active" })
        .eq("id", projectId).eq("organization_id", organizationId).eq("status", "study_in_progress");
      throw error;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    console.error("hq-project-study", message);
    const status = message === "INVALID_SESSION" || message === "AUTH_REQUIRED" ? 401 :
      message === "ADMIN_REQUIRED" ? 403 : message === "GEMINI_NOT_CONFIGURED" ? 503 : 500;
    return reply({ error: message }, status, origin);
  }
});
