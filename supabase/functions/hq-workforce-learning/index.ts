import { createClient } from "npm:@supabase/supabase-js@2.57.0";
import { enforceMfaAal2IfEnrolled } from "../_shared/mfa.ts";
import { parseGoogleNewsRss } from "./rss.ts";

const SUPABASE_URL = "https://ujrfygzdgeavokyiruuy.supabase.co";
const PUBLISHABLE_KEY = Deno.env.get("HQ_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
const MODEL = "gemini-3.5-flash-lite";
const ALLOWED_ORIGINS = new Set(["https://aiagentabdullah.github.io"]);

function reply(body: unknown, status = 200, origin = "") {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-hq-cron-key",
    "Vary": "Origin"
  });
  if (origin && ALLOWED_ORIGINS.has(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

function parseJson(raw: string): any {
  const clean = raw.replace(/```(?:json)?/gi, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("INVALID_GEMINI_JSON");
  return JSON.parse(clean.slice(start, end + 1));
}

async function askGemini(prompt: string): Promise<any> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new Error("GEMINI_NOT_CONFIGURED");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 55000);
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "أنت مكتب تطوير القوى العاملة الذكية في شركة ADHQ. حلّل أدلة التشغيل الفعلية فقط. لا تدّع تعلّم مهارة لمجرد اقتراحها، ولا تخترع نتائج أو أرقاماً. المهارات الجديدة المقترحة يجب أن تكون مدعومة بأدلة من تشغيلات فعلية. أعد JSON صالحاً فقط." }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.15, maxOutputTokens: 5000, responseMimeType: "application/json" }
      }),
      signal: controller.signal
    });
    const rawResponse = await readLimitedResponseText(res, 1_500_000);
    let data: any = {};
    try { data = JSON.parse(rawResponse); } catch { throw new Error("GEMINI_INVALID_JSON"); }
    if (!res.ok) throw new Error("GEMINI_HTTP_" + res.status + ": " + String(data?.error?.message || "").slice(0, 220));
    const text = (data?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || "").join("").trim();
    if (!text) throw new Error("GEMINI_EMPTY_RESPONSE");
    return parseJson(text);
  } finally {
    clearTimeout(timer);
  }
}

const RESEARCH_SOURCES = [
  { title: "OpenAI: Evaluate agent workflows", url: "https://developers.openai.com/api/docs/guides/agent-evals" },
  { title: "AWS: GenAI continuous improvement lifecycle", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/gen-ai-lifecycle-operational-excellence/preprod-hardening.html" },
  { title: "LangChain: Agent evaluation readiness checklist", url: "https://www.langchain.com/blog/agent-evaluation-readiness-checklist" },
  { title: "AWS: Evolve prompts, tools and configurations", url: "https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentops02-bp01.html" }
];
async function fetchResearchSources() {
  return await Promise.all(RESEARCH_SOURCES.map(async (source) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(source.url, { headers: { "User-Agent": "ADHQ-Workforce-Learning/1.0" }, signal: controller.signal });
      if (!response.ok) return { ...source, available: false, excerpt: "" };
      const html = await readLimitedResponseText(response, 500_000);
      const excerpt = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ")
        .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
        .replace(/\s+/g, " ").trim().slice(0, 3000);
      return { ...source, available: true, excerpt };
    } catch { return { ...source, available: false, excerpt: "" }; }
    finally { clearTimeout(timer); }
  }));
}


async function readLimitedResponseText(response: Response, maxBytes = 1_000_000): Promise<string> {
  const declared = Number(response.headers.get("content-length") || 0);
  if (declared > maxBytes) throw new Error("UPSTREAM_RESPONSE_TOO_LARGE");
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("UPSTREAM_RESPONSE_TOO_LARGE");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

async function fetchAiTrendRss(query: string) {
  const url = "https://news.google.com/rss/search?q=" + encodeURIComponent(query) + "&hl=en-US&gl=US&ceid=US:en";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      headers: { "Accept": "application/rss+xml, application/xml, text/xml;q=0.9" },
      signal: controller.signal
    });
    if (!response.ok) throw new Error("TREND_RSS_HTTP_" + response.status);
    const xml = await readLimitedResponseText(response, 1_000_000);
    return parseGoogleNewsRss(xml, 15);
  } finally {
    clearTimeout(timer);
  }
}

async function discoverAiTrends(adminDb: any, organizationId: string, agents: any[], reportDate: string) {
  const sinceDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const since = sinceDate.toISOString().slice(0, 10);
  const searchQueries = [
    '"agentic AI" OR "AI agents" OR multi-agent after:' + since,
    'MCP OR "model context protocol" OR "AI agent security" after:' + since,
    '"voice agents" OR "multimodal AI" OR "agent evaluation" after:' + since
  ];
  const settled = await Promise.allSettled(searchQueries.map((query) => fetchAiTrendRss(query)));
  const rssSources = settled.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const unique = new Map<string, any>();
  for (const source of rssSources) {
    if (!source?.url || !source?.title) continue;
    const published = source.published_at ? new Date(source.published_at) : null;
    if (published && Number.isFinite(published.getTime()) && published < sinceDate) continue;
    if (!unique.has(source.url)) unique.set(source.url, source);
  }
  const sources = [...unique.values()].slice(0, 30);
  const queries = searchQueries;
  if (!sources.length) {
    const failures = settled.filter((result) => result.status === "rejected").length;
    return {
      trends: [], sources: [], queries,
      error: failures === searchQueries.length ? "FREE_RSS_SEARCH_UNAVAILABLE" : "FREE_RSS_SEARCH_EMPTY"
    };
  }

  const categories = [
    { key: "security", terms: ["security", "vulnerability", "prompt injection", "cyber", "privacy", "attack", "threat"], roles: ["Cybersecurity", "Legal & Compliance"], skill: "تقييم مخاطر أمن الوكلاء وحقن التعليمات", action: "إعداد اختبار تهديدات موثق والتحقق من ضوابط عزل الأدوات والبيانات." },
    { key: "mcp_tools", terms: ["mcp", "model context protocol", "tool use", "tool calling", "connector"], roles: ["CTO", "Product Manager", "COO"], skill: "تقييم تكاملات MCP واستخدام الأدوات بأمان", action: "إعداد نموذج تجريبي محدود الصلاحيات وقياس موثوقية استدعاء الأدوات." },
    { key: "voice_multimodal", terms: ["voice agent", "multimodal", "speech", "audio", "real-time", "realtime"], roles: ["CTO", "Product Manager", "CMO"], skill: "تقييم الوكلاء الصوتيين ومتعددي الوسائط", action: "اختبار جودة التفاعل وزمن الاستجابة والخصوصية قبل أي اعتماد." },
    { key: "evaluation", terms: ["evaluation", "evals", "observability", "benchmark", "monitoring", "tracing"], roles: ["Data & BI", "CTO", "CEO"], skill: "قياس جودة الوكلاء ومراقبة الأداء", action: "بناء مجموعة اختبارات مرجعية ومؤشرات دقة وزمن وتكلفة قابلة للتتبع." },
    { key: "automation", terms: ["workflow", "automation", "orchestration", "multi-agent", "agentic"], roles: ["COO", "CEO", "CHRO", "CFO"], skill: "تحسين تنسيق سير العمل متعدد الوكلاء", action: "رسم سير عمل تجريبي وتحديد نقاط تسليم ومراجعة بشرية ومؤشرات نجاح." },
    { key: "models", terms: ["model", "llm", "small language", "open source", "inference", "efficient"], roles: ["CTO", "CFO", "Ventures Manager"], skill: "مقارنة كفاءة نماذج الذكاء الاصطناعي", action: "مقارنة الجودة والموثوقية والحدود المجانية دون تفعيل خدمات مدفوعة." },
    { key: "general_ai", terms: ["artificial intelligence", "generative ai", "ai agent", "agents"], roles: ["CEO", "CTO", "Product Manager", "Ventures Manager"], skill: "تحليل تطبيقات الذكاء الاصطناعي المؤسسية", action: "تقييم صلة التطور بحالات استخدام الشركة وتوثيق تجربة صغيرة قابلة للقياس." }
  ];
  const rolePatterns: Record<string, RegExp> = {
    "CEO": /\bCEO\b|chief executive|مدير تنفيذي/i,
    "CFO": /\bCFO\b|finance|financial|مالية|مالي/i,
    "CHRO": /\bCHRO\b|human resources|hr |موارد بشرية/i,
    "CMO": /\bCMO\b|marketing|تسويق/i,
    "COO": /\bCOO\b|operations|عمليات/i,
    "CTO": /\bCTO\b|technology|engineering|تقنية|هندسة/i,
    "Cybersecurity": /cyber|security|أمن سيبراني|أمن المعلومات/i,
    "Data & BI": /data|analytics|business intelligence|بيانات|تحليل/i,
    "Legal & Compliance": /legal|compliance|قانون|امتثال/i,
    "Business Development": /business development|partnership|sales|تطوير الأعمال|شراكات/i,
    "Product Manager": /product|منتج/i,
    "Ventures Manager": /venture|investment|استثمار|مشاريع ناشئة/i
  };
  const saved: any[] = [];
  const seenTitles = new Set<string>();
  for (const source of sources) {
    const text = (source.title + " " + source.snippet).toLowerCase();
    const category = categories.find((candidate) => candidate.terms.some((term) => text.includes(term)));
    if (!category) continue;
    const title = safeText(source.title, 220).trim();
    const sourceUrl = safeText(source.url, 1200).trim();
    const normalizedTitle = title.toLowerCase();
    if (!title || !sourceUrl || seenTitles.has(normalizedTitle)) continue;
    seenTitles.add(normalizedTitle);
    const roles = category.roles;
    const matchingAgents = agents.filter((agent: any) => {
      const identity = safeText(agent.name, 120) + " " + safeText(agent.agent_role, 160);
      return roles.some((role) => rolePatterns[role]?.test(identity));
    });
    const row = {
      organization_id: organizationId,
      source_key: (sourceUrl + "|" + normalizedTitle).slice(0, 1800),
      title,
      summary: safeText(source.snippet || source.title, 1800),
      category: category.key,
      source_name: safeText(source.source_name || "Google News RSS", 180),
      source_url: sourceUrl,
      published_at: source.published_at || null,
      relevance_score: 0.68,
      affected_agent_roles: roles,
      suggested_skill: category.skill,
      recommended_action: category.action,
      evidence: {
        source_verified_from_rss: true,
        method: "deterministic_keyword_classification",
        checked_at: new Date().toISOString(),
        search_queries: queries,
        source_title: title
      },
      status: "proposed"
    };
    const { data: inserted, error } = await adminDb.from("ai_trend_signals")
      .upsert(row, { onConflict: "organization_id,source_key", ignoreDuplicates: true })
      .select("id,title,status");
    if (error) throw new Error("TREND_SAVE_FAILED: " + error.message);
    saved.push({ ...row, id: inserted?.[0]?.id || null });
    for (const agent of matchingAgents.slice(0, 3)) {
      const skillName = category.skill;
      const { data: existing, error: lookupError } = await adminDb.from("agent_learning").select("id")
        .eq("organization_id", organizationId).eq("agent_id", agent.id)
        .eq("skill_name", skillName).eq("status", "proposed").limit(1);
      if (lookupError) throw new Error("TREND_LEARNING_LOOKUP_FAILED: " + lookupError.message);
      if (!existing?.length) {
        const { error: learningError } = await adminDb.from("agent_learning").insert({
          organization_id: organizationId, agent_id: agent.id, report_date: reportDate,
          skill_name: skillName, skill_category: category.key,
          learning_type: "process_improvement",
          evidence: "اتجاه مرصود من مصدر RSS عام: " + title + "\n" + safeText(source.snippet, 700) + "\nSource: " + sourceUrl,
          recommended_action: category.action,
          confidence: 0.68, status: "proposed"
        });
        if (learningError) throw new Error("TREND_LEARNING_SAVE_FAILED: " + learningError.message);
      }
    }
  }
  return {
    trends: saved.slice(0, 8),
    sources: sources.map((source: any) => ({ title: source.title, url: source.url })).slice(0, 30),
    queries,
    error: null
  };
}
function ksaDate(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}
function safeText(v: unknown, max = 1400) { return String(v ?? "").slice(0, max); }

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  if (req.method === "OPTIONS") return reply({}, 204, origin);
  if (req.method !== "POST") return reply({ error: "METHOD_NOT_ALLOWED" }, 405, origin);
  if (origin && !ALLOWED_ORIGINS.has(origin)) return reply({ error: "ORIGIN_NOT_ALLOWED" }, 403, origin);

  try {
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!serviceKey) throw new Error("SERVICE_ROLE_NOT_CONFIGURED");
    const adminDb = createClient(SUPABASE_URL, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const cronKey = req.headers.get("x-hq-cron-key") || "";
    let organizationIds: string[] = [];
    let requestedBy: string | null = null;
    let isCron = false;

    if (cronKey) {
      const { data: orgs, error: orgError } = await adminDb.rpc("hq_workforce_cron_organizations", { p_key: cronKey });
      if (orgError) return reply({ error: "CRON_AUTH_FAILED" }, 401, origin);
      isCron = true;
      organizationIds = (orgs || []).map((row: any) => row.organization_id).filter(Boolean);
    } else {
      const authorization = req.headers.get("Authorization") || "";
      if (!authorization.startsWith("Bearer ")) return reply({ error: "AUTH_REQUIRED" }, 401, origin);
      const userDb = createClient(SUPABASE_URL, PUBLISHABLE_KEY, {
        global: { headers: { Authorization: authorization } },
        auth: { persistSession: false, autoRefreshToken: false }
      });
      const { data: userData, error: userError } = await userDb.auth.getUser();
      if (userError || !userData?.user) return reply({ error: "INVALID_SESSION" }, 401, origin);
      if (!await enforceMfaAal2IfEnrolled(SUPABASE_URL, PUBLISHABLE_KEY, authorization)) return reply({ error: "MFA_REQUIRED" }, 403, origin);
      requestedBy = userData.user.id;
      const { data: membership, error: memberError } = await userDb.from("organization_members")
        .select("organization_id,role").eq("user_id", requestedBy).maybeSingle();
      if (memberError || !membership) return reply({ error: "COMPANY_MEMBERSHIP_NOT_FOUND" }, 403, origin);
      if (!["owner", "admin"].includes(String(membership.role).toLowerCase())) return reply({ error: "ADMIN_REQUIRED" }, 403, origin);
      organizationIds = [membership.organization_id];
    }

    const now = new Date();
    const periodStart = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const reportDate = ksaDate(now);
    const results: any[] = [];

    for (const organizationId of organizationIds) {
      const { data: cachedReport, error: cacheError } = await adminDb.from("workforce_daily_reports")
        .select("content,metrics,created_at,status")
        .eq("organization_id", organizationId).eq("report_date", reportDate).maybeSingle();
      if (cacheError) throw new Error("REPORT_CACHE_READ_FAILED: " + cacheError.message);
      const cachedAt = cachedReport?.created_at ? new Date(cachedReport.created_at).getTime() : 0;
      const cachedContent = cachedReport?.content && typeof cachedReport.content === "object" ? cachedReport.content : {};
      const previousTrendFailure = Boolean((cachedContent as any).trend_radar_error);
      if (cachedReport?.status === "completed" && !previousTrendFailure && Number.isFinite(cachedAt) && cachedAt > now.getTime() - 6 * 60 * 60 * 1000) {
        results.push({
          organization_id: organizationId,
          report_date: reportDate,
          metrics: cachedReport.metrics || {},
          report: cachedReport.content || {},
          cached: true
        });
        continue;
      }

      const [{ data: agents, error: agentsError }, { data: runs, error: runsError }] = await Promise.all([
        adminDb.from("ai_agents").select("id,name,agent_role,enabled,authorized,capabilities,system_prompt")
          .eq("organization_id", organizationId).eq("enabled", true).eq("authorized", true),
        adminDb.from("agent_runs").select("id,agent_id,task_id,status,result,error,started_at,completed_at")
          .eq("organization_id", organizationId).gte("started_at", periodStart.toISOString())
          .order("started_at", { ascending: false }).limit(180)
      ]);
      if (agentsError) throw new Error("AGENT_READ_FAILED: " + agentsError.message);
      if (runsError) throw new Error("RUN_READ_FAILED: " + runsError.message);
      const agentRows = agents || [];
      const runRows = runs || [];
      const taskIds = [...new Set(runRows.map((r: any) => r.task_id).filter(Boolean))];
      let taskRows: any[] = [];
      if (taskIds.length) {
        const { data, error } = await adminDb.from("tasks")
          .select("id,title,status,priority,output_summary,completed_at")
          .eq("organization_id", organizationId).in("id", taskIds).limit(180);
        if (error) throw new Error("TASK_READ_FAILED: " + error.message);
        taskRows = data || [];
      }
      const taskMap = new Map(taskRows.map((t: any) => [t.id, t]));
      const ceo = agentRows.find((a: any) => /CEO|المدير التنفيذي/i.test(a.name + " " + a.agent_role)) || null;
      const evidence = agentRows.map((agent: any) => {
        const agentRuns = runRows.filter((r: any) => r.agent_id === agent.id);
        return {
          agent_id: agent.id,
          agent_name: agent.name,
          role: agent.agent_role,
          current_capabilities: Array.isArray(agent.capabilities) ? agent.capabilities : [],
          runs: agentRuns.slice(0, 14).map((r: any) => ({
            run_id: r.id,
            status: r.status,
            started_at: r.started_at,
            error: safeText(r.error, 350),
            result: safeText(typeof r.result === "string" ? r.result : JSON.stringify(r.result || {}), 1700),
            task: taskMap.get(r.task_id) ? {
              title: safeText(taskMap.get(r.task_id).title, 180),
              status: taskMap.get(r.task_id).status,
              outcome: safeText(taskMap.get(r.task_id).output_summary, 650)
            } : null
          }))
        };
      });

      const researchSources = await fetchResearchSources();
      let trendRadar: any = { trends: [], sources: [], queries: [], error: null };
      try {
        trendRadar = await discoverAiTrends(adminDb, organizationId, agentRows, reportDate);
      } catch (trendError) {
        trendRadar.error = safeText(trendError instanceof Error ? trendError.message : trendError, 500);
        console.error("hq-trend-radar", trendRadar.error);
      }
      const researchContext = researchSources.filter((s: any) => s.available)
        .map((s: any) => "SOURCE: " + s.title + "\nURL: " + s.url + "\nEXCERPT: " + s.excerpt)
        .join("\n\n").slice(0, 12000);
      const prompt = `تاريخ التقرير بتوقيت السعودية: ${reportDate}
الفترة: آخر 24 ساعة من ${periodStart.toISOString()} إلى ${now.toISOString()}
بيانات الوكلاء والتشغيل (مصدرها قاعدة ADHQ):
${JSON.stringify(evidence).slice(0, 26000)}

مصادر معرفة عامة موثوقة تم جلبها مباشرة من صفحاتها (استخدم المصادر المتاحة فقط):
${researchContext}

أعد JSON بالمفاتيح التالية حصراً:
{
 "executive_summary":"ملخص تنفيذي موجز",
 "achievements":[{"agent_id":"UUID","agent_name":"اسم الوكيل","achievement":"إنجاز مثبت","evidence":"الدليل"}],
 "new_skills":[{"agent_id":"UUID","agent_name":"اسم الوكيل","skill_name":"اسم مهارة محددة","category":"تصنيف","learning_type":"new_skill|improvement|knowledge_gap|process_improvement","evidence":"ما يثبت ظهورها في العمل","recommended_action":"دليل عملي قابل لإعادة الاستخدام يتضمن متى تستخدم المهارة، خطوات التنفيذ، طريقة التحقق، والحدود","confidence":0.0}],
 "improvements":[{"agent_id":"UUID","agent_name":"اسم الوكيل","area":"مجال التحسن","observation":"ملاحظة مدعومة"}],
 "risks":[{"title":"الخطر","impact":"الأثر","mitigation":"المعالجة"}],
 "recommendations":[{"title":"التوصية","priority":"high|normal|low","reason":"السبب"}],
 "research_proposals":[{"agent_id":"UUID","agent_name":"اسم الوكيل","title":"تحسين معرفي أو إجرائي قابل للاختبار","category":"process|evaluation|knowledge|quality|security","learning_type":"process_improvement|knowledge_gap|improvement","evidence":"ما يدعمه المصدر وربطه بدور الوكيل","recommended_action":"خطوة قابلة للقياس","source_titles":["عنوان مطابق لمصدر متاح"],"confidence":0.0}],
 "metrics":{"agents_reviewed":0,"runs_reviewed":0,"successful_runs":0,"failed_runs":0,"skills_proposed":0}
}
قواعد صارمة:
- لا تنسب مهارة أو إنجازاً لوكيل دون دليل واضح في سجل تشغيله.
- استخرج المهارات القابلة لإعادة الاستخدام من المهام المعقدة متعددة الخطوات التي لها نتيجة تشغيل موثقة؛ لا تصنع مهارات من مجرد وجود اتجاه عام أو خبر RSS.
- اكتب recommended_action كدليل مهارة عملي: متى تستخدمها، خطوات مرقمة، فحص جودة النتيجة، وحدود ما لا يجوز للوكيل فعله. اجعله واضحاً وقابلاً للتطبيق في تشغيلات لاحقة.
- إذا كانت النتيجة فاشلة، اقترح تحسيناً فقط عندما يوضح سجل التشغيل سبباً قابلاً للمعالجة؛ لا تعرض الفشل كخبرة ناجحة.
- لا تكرر capability موجودة كأنها مهارة جديدة.
- إذا لم توجد تشغيلات، اذكر بوضوح عدم وجود نشاط كافٍ، واجعل achievements وnew_skills وimprovements فارغة.
- confidence رقم بين 0 و1. لا تضع مهارات بثقة أقل من 0.65.
- لا تخترع أسماء UUID. استخدم agent_id المطابق حرفياً من البيانات.
- المقترحات لا تطبق تلقائياً. اكتب مهارات قابلة للتقييم والتدريب وليست ادعاءً بأن نموذج الذكاء نفسه تغير.
- research_proposals تحسينات مقترحة وليست مهارات مكتسبة؛ اربط كل اقتراح بمصدر متاح واحد على الأقل ولا تستخدم المصادر غير المتاحة.
- لا تقترح أكثر من تحسين واحد لكل وكيل، ولا تقترح تغييرات صلاحيات أو إجراءات خارجية.`;

      const report = await askGemini(prompt);
      const allowedIds = new Set(agentRows.map((a: any) => a.id));
      const researchProposals = (Array.isArray(report.research_proposals) ? report.research_proposals : [])
        .filter((p: any) => allowedIds.has(p.agent_id) && safeText(p.title, 180).trim() && Number(p.confidence) >= 0.65).slice(0, 12);
      const sourceByTitle = new Map(researchSources.filter((s: any) => s.available).map((s: any) => [s.title, s]));
      for (const proposal of researchProposals) {
        const cited = (Array.isArray(proposal.source_titles) ? proposal.source_titles : [])
          .map((title: string) => sourceByTitle.get(title)).filter(Boolean).slice(0, 3);
        if (!cited.length) continue;
        const proposalTitle = safeText(proposal.title, 180).trim();
        const evidenceText = safeText(proposal.evidence, 1000) + "\n\nالمصادر:\n" +
          cited.map((s: any) => s.title + " | " + s.url).join("\n");
        const { data: existing } = await adminDb.from("agent_learning").select("id")
          .eq("organization_id", organizationId).eq("agent_id", proposal.agent_id)
          .eq("skill_name", proposalTitle).eq("status", "proposed").limit(1);
        if (!existing?.length) {
          const { error } = await adminDb.from("agent_learning").insert({
            organization_id: organizationId, agent_id: proposal.agent_id, report_date: reportDate,
            skill_name: proposalTitle, skill_category: safeText(proposal.category || "process", 80),
            learning_type: ["process_improvement","knowledge_gap","improvement"].includes(proposal.learning_type) ? proposal.learning_type : "process_improvement",
            evidence: evidenceText, recommended_action: safeText(proposal.recommended_action, 1000),
            confidence: Math.min(1, Math.max(0, Number(proposal.confidence) || 0.65)), status: "proposed"
          });
          if (error) throw new Error("RESEARCH_PROPOSAL_SAVE_FAILED: " + error.message);
        }
      }
      report.research_sources = [
        ...researchSources.filter((s: any) => s.available).map((s: any) => ({ title: s.title, url: s.url })),
        ...trendRadar.sources.map((s: any) => ({ title: s.title, url: s.url }))
      ];
      report.ai_trends = trendRadar.trends;
      report.trend_search_queries = trendRadar.queries;
      report.trend_radar_error = trendRadar.error;
      report.metrics = { ...(report.metrics || {}), ai_trends_found: trendRadar.trends.length, trend_sources: trendRadar.sources.length };
      report.metrics = { ...(report.metrics || {}), research_sources_checked: researchSources.length, research_sources_available: researchSources.filter((s: any) => s.available).length };
      const skills = (Array.isArray(report.new_skills) ? report.new_skills : []).filter((s: any) =>
        allowedIds.has(s.agent_id) && safeText(s.skill_name, 180).trim() &&
        Number(s.confidence) >= 0.65
      ).slice(0, 50);
      for (const skill of skills) {
        const skillName = safeText(skill.skill_name, 180).trim();
        const { data: existing } = await adminDb.from("agent_learning").select("id")
          .eq("organization_id", organizationId).eq("agent_id", skill.agent_id)
          .eq("report_date", reportDate).ilike("skill_name", skillName).limit(1);
        if (!existing?.length) {
          const { error } = await adminDb.from("agent_learning").insert({
            organization_id: organizationId,
            agent_id: skill.agent_id,
            report_date: reportDate,
            skill_name: skillName,
            skill_category: safeText(skill.category || "general", 80),
            learning_type: ["new_skill","improvement","knowledge_gap","process_improvement"].includes(skill.learning_type) ? skill.learning_type : "new_skill",
            evidence: safeText(skill.evidence, 1600),
            recommended_action: safeText(skill.recommended_action, 1400),
            confidence: Math.min(1, Math.max(0, Number(skill.confidence) || 0.65)),
            status: "proposed"
          });
          if (error) throw new Error("LEARNING_SAVE_FAILED: " + error.message);
        }
      }

      report.metrics = {
        ...(report.metrics || {}),
        agents_reviewed: agentRows.length,
        runs_reviewed: runRows.length,
        successful_runs: runRows.filter((r: any) => r.status === "completed").length,
        failed_runs: runRows.filter((r: any) => r.status === "failed").length,
        skills_proposed: skills.length
      };
      const { error: saveError } = await adminDb.from("workforce_daily_reports").upsert({
        organization_id: organizationId,
        generated_by_agent_id: ceo?.id || null,
        report_date: reportDate,
        period_start: periodStart.toISOString(),
        period_end: now.toISOString(),
        title: "تقرير تطوير القوى العاملة الذكية · " + reportDate,
        content: report,
        metrics: report.metrics,
        status: "completed",
        error: null
      }, { onConflict: "organization_id,report_date" });
      if (saveError) throw new Error("REPORT_SAVE_FAILED: " + saveError.message);
      results.push({ organization_id: organizationId, report_date: reportDate, metrics: report.metrics, report });
    }

    return reply({ ok: true, mode: isCron ? "daily" : "manual", reports: results }, 200, origin);
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    console.error("hq-workforce-learning", message);
    return reply({ error: message }, message === "GEMINI_NOT_CONFIGURED" ? 503 : 500, origin);
  }
});
