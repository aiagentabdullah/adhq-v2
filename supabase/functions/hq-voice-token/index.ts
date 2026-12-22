import { createClient } from "npm:@supabase/supabase-js@2.57.0";
import { enforceMfaAal2IfEnrolled } from "../_shared/mfa.ts";

const SUPABASE_URL = "https://ujrfygzdgeavokyiruuy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = Deno.env.get("HQ_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
const MODEL = "models/gemini-4-live";
const ALLOWED_ORIGINS = new Set([
  "https://aiagentabdullah.github.io",
  "http://localhost:8000",
  "http://127.0.0.1:8000"
]);

async function readLimitedResponse(response: Response, maxBytes = 128_000): Promise<any> {
  const declared = Number(response.headers.get("content-length") || 0);
  if (declared > maxBytes) throw new Error("GEMINI_TOKEN_RESPONSE_TOO_LARGE");
  const reader = response.body?.getReader();
  if (!reader) return {};
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("GEMINI_TOKEN_RESPONSE_TOO_LARGE");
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
  try { return JSON.parse(new TextDecoder().decode(bytes)); }
  catch { throw new Error("GEMINI_TOKEN_INVALID_JSON"); }
}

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

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  if (req.method === "OPTIONS") return reply({}, 204, origin);
  if (req.method !== "POST") return reply({ error: "METHOD_NOT_ALLOWED" }, 405, origin);
  if (origin && !ALLOWED_ORIGINS.has(origin)) return reply({ error: "ORIGIN_NOT_ALLOWED" }, 403, origin);

  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return reply({ error: "AUTH_REQUIRED" }, 401, origin);

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) return reply({ error: "GEMINI_NOT_CONFIGURED" }, 503, origin);

  try {
    const db = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: authData, error: authError } = await db.auth.getUser();
    if (authError || !authData.user) return reply({ error: "INVALID_SESSION" }, 401, origin);
    if (!await enforceMfaAal2IfEnrolled(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, authorization)) return reply({ error: "MFA_REQUIRED" }, 403, origin);

    const { data: member, error: memberError } = await db.from("organization_members")
      .select("organization_id, role, organizations(name)")
      .eq("user_id", authData.user.id).maybeSingle();
    if (memberError || !member) return reply({ error: "COMPANY_MEMBERSHIP_NOT_FOUND" }, 403, origin);
    if (!["owner", "admin"].includes(String(member.role).toLowerCase())) {
      return reply({ error: "ADMIN_REQUIRED" }, 403, origin);
    }

    const { data: agents, error: agentsError } = await db.from("ai_agents")
      .select("name, agent_role")
      .eq("organization_id", member.organization_id)
      .eq("enabled", true)
      .eq("authorized", true);
    if (agentsError) throw new Error("AGENTS_READ_FAILED");

    const list = agents || [];
    const ceo = list.find((a: any) => /CEO/i.test(String(a.name) + " " + String(a.agent_role)));
    if (!ceo) return reply({ error: "AUTHORIZED_CEO_NOT_FOUND" }, 409, origin);

    const now = Date.now();
    const tokenController = new AbortController();
    const tokenTimer = setTimeout(() => tokenController.abort(), 10000);
    let tokenResponse: Response;
    try {
      tokenResponse = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        uses: 1,
        expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
        bidiGenerateContentSetup: {
          model: MODEL,
          generationConfig: {
            responseModalities: ["AUDIO"],
            temperature: 0.6,
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } }
          },
          systemInstruction: {
            parts: [{ text: "أنت المدير التنفيذي وميسر اجتماعات الشركة. تحدث بالعربية الواضحة ما لم يطلب المستخدم لغة أخرى. كن موجزاً وعملياً واسأل سؤالاً واحداً في كل مرة. استشر فريق القيادة المتاح واذكر اسم المختص ودوره عند الحاجة. لا تدّع تنفيذ أعمال أو الاتصال بخدمات خارجية. لا تنفذ إجراءات حساسة أو خارجية. لا تخترع بيانات الشركة ولا تكشف المفاتيح أو بيانات الأعضاء. ساعد المستخدم على صياغة ملخص وقرارات وعناصر متابعة." }]
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          sessionResumption: {}
        }
      }),
      signal: tokenController.signal
      });
    } finally {
      clearTimeout(tokenTimer);
    }

    const tokenData = await readLimitedResponse(tokenResponse);
    if (!tokenResponse.ok || !tokenData.name) {
      console.error("Gemini token issue", tokenResponse.status, JSON.stringify(tokenData).slice(0, 700));
      return reply({
        error: "GEMINI_TOKEN_CREATION_FAILED",
        provider_status: tokenResponse.status,
        provider_message: tokenData?.error?.message || "No token returned"
      }, 502, origin);
    }

    const organization = Array.isArray(member.organizations) ? member.organizations[0] : member.organizations;
    return reply({
      token: tokenData.name,
      model: MODEL,
      expires_at: tokenData.expireTime || new Date(now + 30 * 60 * 1000).toISOString(),
      organization_name: organization?.name || "ADHQ"
    }, 200, origin);
  } catch (error) {
    console.error("Voice token error", error);
    return reply({ error: error instanceof Error ? error.message : "INTERNAL_ERROR" }, 500, origin);
  }
});
