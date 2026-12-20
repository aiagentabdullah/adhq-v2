import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL = "https://ujrfygzdgeavokyiruuy.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_iTlw4aMze0fRi710eoRo-Q_MqyXpQEc";
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $ = id => document.getElementById(id);
let session=null, org=null, role="member", lang="ar", cache={agents:[],tasks:[],approvals:[],projects:[],meetings:[]};
const T={
 ar:{signin:"مركز القيادة التنفيذي",signinSub:"سجّل الدخول بحساب الشركة للمتابعة.",email:"البريد الإلكتروني",password:"كلمة المرور",signIn:"تسجيل الدخول",signOut:"تسجيل الخروج",overview:"نظرة عامة",agents:"وكلاء الذكاء",tasks:"المهام",approvals:"الموافقات",meetings:"الاجتماعات",projects:"المشاريع",workspace:"EXECUTIVE WORKSPACE",connected:"متصل بقاعدة البيانات",refresh:"تحديث",overviewLabel:"COMPANY PERFORMANCE",welcome:"مرحباً بك في مركز القيادة",welcomeSub:"صورة تشغيلية مباشرة من مساحة عمل شركتك.",enabledAgents:"وكلاء مفعّلون",agentsCount:"من قاعدة البيانات",activeTasks:"مهام نشطة",inProgress:"قيد التنفيذ",pendingApprovals:"موافقات معلّقة",awaitingReview:"تنتظر المراجعة",registered:"مسجلة",recentTasks:"أحدث المهام",leadership:"فريق القيادة الذكي",viewAll:"عرض الكل",agentsDesc:"الوكلاء المسجلون وحالة تفعيلهم.",tasksDesc:"إنشاء المهام ومتابعة حالتها.",approvalsDesc:"الإجراءات التي تتطلب مراجعة بشرية.",meetingsDesc:"سجل اجتماعات الشركة ومحاضرها.",projectsDesc:"المشاريع المسجلة في مساحة العمل.",newTask:"+ مهمة جديدة",newMeeting:"+ اجتماع جديد",footer:"مساحة عمل آمنة. الإجراءات الحساسة تتطلب موافقة بشرية.",createTask:"إنشاء مهمة",taskTitle:"عنوان المهمة",description:"الوصف",priority:"الأولوية",cancel:"إلغاء",save:"حفظ",createMeeting:"إنشاء اجتماع",meetingTitle:"عنوان الاجتماع",agenda:"جدول الأعمال",loading:"جارٍ التحميل…",noData:"لا توجد بيانات لعرضها.",status:"الحالة",created:"تاريخ الإنشاء",agent:"الوكيل",task:"المهمة",action:"الإجراء",typeTitle:"النوع",signinError:"تعذّر تسجيل الدخول. تحقق من البيانات وحالة الحساب.",noOrg:"تم تسجيل الدخول لكن لم يتم العثور على عضوية شركة لهذا الحساب.",loadError:"تعذر تحميل بعض البيانات. تحقق من سياسات الوصول.",ceoRunTitle:"مكتب CEO · تشغيل الوكلاء",ceoRunDesc:"اكتب المهمة وسيحللها CEO ويوزعها على المختصين المعتمدين.",agentTaskPlaceholder:"اكتب المهمة التي تريد من فريق الوكلاء إنجازها...",runAgents:"تشغيل CEO والوكلاء",runningAgents:"جاري تشغيل CEO والوكلاء...",approvalCreated:"تم إرسال الطلب للموافقة. لم ينفذ أي إجراء حساس.",saved:"تم الحفظ.",failed:"تعذر الحفظ: ",online:"مفعّل",offline:"غير مفعّل",connectionOk:"متصل بقاعدة البيانات",connectionIssue:"تعذّر تحميل البيانات",pending:"معلّق",completed:"مكتمل",running:"قيد التنفيذ",scheduled:"مجدول",owner:"مالك",admin:"مدير",member:"عضو",viewer:"مشاهد"},
 en:{ceoRunTitle:"CEO Office · Run AI team",ceoRunDesc:"Describe the task. The CEO will analyze it and delegate to authorized specialists.",agentTaskPlaceholder:"Describe the task for your AI team...",runAgents:"Run CEO & agents",runningAgents:"CEO and agents are working...",approvalCreated:"Approval request created. No sensitive action was executed.",signin:"Executive Command Center",signinSub:"Sign in with your company account to continue.",email:"Email address",password:"Password",signIn:"Sign in",signOut:"Sign out",overview:"Overview",agents:"AI Agents",tasks:"Tasks",approvals:"Approvals",meetings:"Meetings",projects:"Projects",workspace:"EXECUTIVE WORKSPACE",connected:"Database connected",refresh:"Refresh",overviewLabel:"COMPANY PERFORMANCE",welcome:"Welcome to your command center",welcomeSub:"Live operational view of your company workspace.",enabledAgents:"Enabled agents",agentsCount:"From database",activeTasks:"Active tasks",inProgress:"In progress",pendingApprovals:"Pending approvals",awaitingReview:"Awaiting review",registered:"Registered",recentTasks:"Recent tasks",leadership:"AI Leadership Team",viewAll:"View all",agentsDesc:"Registered agents and activation status.",tasksDesc:"Create and track company tasks.",approvalsDesc:"Actions requiring human review.",meetingsDesc:"Company meetings and minutes.",projectsDesc:"Projects registered in this workspace.",newTask:"+ New task",newMeeting:"+ New meeting",footer:"Secure workspace. Sensitive actions require human approval.",createTask:"Create task",taskTitle:"Task title",description:"Description",priority:"Priority",cancel:"Cancel",save:"Save",createMeeting:"Create meeting",meetingTitle:"Meeting title",agenda:"Agenda",loading:"Loading…",noData:"No data to display.",status:"Status",created:"Created",agent:"Agent",task:"Task",action:"Action",typeTitle:"Type",signinError:"Sign in failed. Check your credentials and account status.",noOrg:"Signed in, but no company membership was found for this account.",loadError:"Some data could not be loaded. Check access policies.",saved:"Saved.",failed:"Save failed: ",online:"Enabled",offline:"Disabled",connectionOk:"Database connected",connectionIssue:"Data loading issue",pending:"Pending",completed:"Completed",running:"In progress",scheduled:"Scheduled",owner:"Owner",admin:"Admin",member:"Member",viewer:"Viewer"}
};
function tr(k){return T[lang][k]||k}
function applyLang(){document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const k=el.dataset.i18nPlaceholder;const value=T[lang][k];if(value)el.placeholder=value});document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(T[lang][k])el.textContent=tr(k)});$("langBtn").textContent=lang==="ar"?"EN":"عربي";$("pageTitle").textContent=tr(document.querySelector(".nav-item.active")?.dataset.page||"overview")}
function msg(el,text,ok=false){el.textContent=text;el.style.color=ok?"#5bd6b0":"#ff9b9b"}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function date(s){try{return new Date(s).toLocaleDateString(lang==="ar"?"ar-SA":"en-US")}catch{return "—"}}
function empty(){return `<div class="empty-state">${tr("noData")}</div>`}
function showNotice(text){$("notice").textContent=text;$("notice").classList.remove("hidden")}
function applyRoleAccess(){document.querySelectorAll("[data-admin-only]").forEach(el=>{el.hidden=!["owner","admin"].includes(role)})}
function clearNotice(){$("notice").classList.add("hidden")}
async function loadData(){
 if(!session||!org)return;
 clearNotice();
 const queries=[
  ["agents",db.from("ai_agents").select("id,name,agent_role,enabled,authorized,capabilities").eq("organization_id",org.id).order("name")],
  ["tasks",db.from("tasks").select("id,title,status,priority,created_at,assigned_agent_id,description").eq("organization_id",org.id).order("created_at",{ascending:false}).limit(100)],
  ["approvals",db.from("approvals").select("id,action_type,description,status,created_at,task_id").eq("organization_id",org.id).order("created_at",{ascending:false}).limit(100)],
  ["projects",db.from("projects").select("id,name,status,created_at").eq("organization_id",org.id).order("created_at",{ascending:false})],
  ["meetings",db.from("meetings").select("id,title,meeting_type,status,created_at,agenda").eq("organization_id",org.id).order("created_at",{ascending:false}).limit(100)]
 ];
 let failed=false;
 for(const [key,q] of queries){const {data,error}=await q;if(error){console.warn(key,error.message);cache[key]=[];failed=true}else cache[key]=data||[]}
 if(failed)showNotice(tr("loadError"));
 const live=document.querySelector(".live-dot");if(live)live.textContent=tr(failed?"connectionIssue":"connectionOk");
 render();
}
function render(){
 $("statAgents").textContent=cache.agents.filter(a=>a.enabled).length;
 $("statTasks").textContent=cache.tasks.filter(t=>t.status==="in_progress").length;
 $("statApprovals").textContent=cache.approvals.filter(a=>a.status==="pending").length;
 $("statProjects").textContent=cache.projects.length;
 $("today").textContent=new Date().toLocaleDateString(lang==="ar"?"ar-SA":"en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
 $("recentTasks").innerHTML=cache.tasks.slice(0,5).map(t=>`<div class="row"><div><b>${esc(t.title)}</b><small>${date(t.created_at)} · ${esc(t.priority||"normal")}</small></div><span class="badge">${esc(tr(t.status)||t.status)}</span></div>`).join("")||empty();
 $("leadership").innerHTML=cache.agents.filter(a=>/CEO|CFO|COO|CTO|CHRO|CMO/i.test(a.agent_role+" "+a.name)).slice(0,6).map(a=>`<div class="row"><div><b>${esc(a.name)}</b><small>${esc(a.agent_role)}</small></div><span class="badge ${a.enabled?"":"off"}">${a.enabled?tr("online"):tr("offline")}</span></div>`).join("")||empty();
 $("agentsList").innerHTML=cache.agents.map(a=>`<article class="agent-card"><h3>${esc(a.name)}</h3><p>${esc(a.agent_role||"AI Agent")}</p><span class="badge ${a.enabled?"":"off"}">${a.enabled?tr("online"):tr("offline")}</span></article>`).join("")||empty();
 $("tasksList").innerHTML=table(["taskTitle","status","priority","created"],cache.tasks.map(t=>[esc(t.title),`<span class="badge">${esc(tr(t.status)||t.status)}</span>`,esc(t.priority),date(t.created_at)]));
 $("approvalsList").innerHTML=table(["typeTitle","description","status","created"],cache.approvals.map(a=>[esc(a.action_type),esc(a.description),`<span class="badge ${a.status==="pending"?"off":""}">${esc(tr(a.status)||a.status)}</span>`,date(a.created_at)]));
 $("meetingsList").innerHTML=table(["meetingTitle","status","created"],cache.meetings.map(m=>[esc(m.title),`<span class="badge">${esc(tr(m.status)||m.status)}</span>`,date(m.created_at)]));
 $("projectsList").innerHTML=table(["projects","status","created"],cache.projects.map(p=>[esc(p.name),esc(p.status),date(p.created_at)]));
}
function table(keys,rows){if(!rows.length)return empty();return `<table class="data-table"><thead><tr>${keys.map(k=>`<th>${esc(tr(k))}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`}
function goto(page){document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));$("page-"+page).classList.remove("hidden");document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("pageTitle").textContent=tr(page)}
async function enterApp(s){
 session=s;
 const {data:mem,error}=await db.from("organization_members").select("organization_id,role,organizations(name)").eq("user_id",s.user.id).limit(1).maybeSingle();
 if(error||!mem){msg($("loginMsg"),tr("noOrg"));await db.auth.signOut();return}
 org={id:mem.organization_id,name:mem.organizations?.name||"Company Workspace"};role=mem.role||"member";applyRoleAccess();
 $("orgName").textContent=org.name;$("userEmail").textContent=s.user.email||"Account";$("userRole").textContent=tr(role)||role;
 $("login").classList.add("hidden");$("app").classList.remove("hidden");goto("overview");await loadData();
}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();const btn=$("loginBtn");btn.disabled=true;btn.textContent=tr("loading");msg($("loginMsg"),"");try{const {data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error)throw error;await enterApp(data.session)}catch(err){msg($("loginMsg"),`${tr("signinError")} ${err.message||""}`)}finally{btn.disabled=false;btn.textContent=tr("signIn")}});
$("signOut").addEventListener("click",async()=>{await db.auth.signOut();location.reload()});
$("nav").addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(b)goto(b.dataset.page)});
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>goto(b.dataset.goto)));
$("refreshBtn").addEventListener("click",loadData);
$("langBtn").addEventListener("click",()=>{lang=lang==="ar"?"en":"ar";applyLang();render()});
$("newTaskBtn").addEventListener("click",()=>{$("taskMsg").textContent="";$("taskDialog").showModal()});
$("taskForm").addEventListener("submit",async e=>{if(e.submitter?.value==="cancel")return;e.preventDefault();const title=$("taskTitle").value.trim();if(!title)return;const b=$("saveTask");b.disabled=true;const {error}=await db.from("tasks").insert({organization_id:org.id,title,description:$("taskDesc").value.trim()||null,priority:$("taskPriority").value,status:"pending"});b.disabled=false;if(error){msg($("taskMsg"),tr("failed")+error.message);return}msg($("taskMsg"),tr("saved"),true);$("taskDialog").close();$("taskForm").reset();await loadData()});
$("runAgentBtn").addEventListener("click",async()=>{
 const task=$("agentTaskInput").value.trim();if(!task){msg($("agentRunMsg"),lang==="ar"?"اكتب المهمة أولاً":"Enter a task first.");return}
 const btn=$("runAgentBtn");btn.disabled=true;btn.textContent=tr("runningAgents");$("agentRunMsg").textContent="";$("agentRunResult").classList.add("hidden");$("agentRunResult").textContent="";
 try{
  const {data,error}=await db.functions.invoke("hq-core-v2",{body:{task}});
  if(error){let detail=error.message||"Request failed";try{if(error.context instanceof Response){const payload=await error.context.json();detail=payload.error||detail}}catch{}throw new Error(detail)}
  if(data.requires_approval){msg($("agentRunMsg"),tr("approvalCreated"),true);$("agentRunResult").textContent=data.message||"";$("agentRunResult").classList.remove("hidden")}
  else{$("agentRunResult").textContent=data.final_report||"No report returned";$("agentRunResult").classList.remove("hidden");msg($("agentRunMsg"),(lang==="ar"?"اكتملت المهمة. الوكلاء المشاركون: ":"Completed. Agents: ")+(data.specialists||[]).join(", "),true)}
  await loadData();
 }catch(err){msg($("agentRunMsg"),(lang==="ar"?"تعذر تشغيل الوكلاء: ":"Could not run agents: ")+(err.message||"Unknown error"))}
 finally{btn.disabled=false;btn.textContent=tr("runAgents")}
});$("newMeetingBtn").addEventListener("click",()=>{$("meetingMsg").textContent="";$("meetingDialog").showModal()});
$("meetingForm").addEventListener("submit",async e=>{if(e.submitter?.value==="cancel")return;e.preventDefault();const title=$("meetingTitle").value.trim();if(!title)return;const b=$("saveMeeting");b.disabled=true;const {error}=await db.from("meetings").insert({organization_id:org.id,created_by:session.user.id,title,meeting_type:"general",agenda:$("meetingAgenda").value.trim()||null,status:"scheduled"});b.disabled=false;if(error){msg($("meetingMsg"),tr("failed")+error.message);return}msg($("meetingMsg"),tr("saved"),true);$("meetingDialog").close();$("meetingForm").reset();await loadData()});
applyLang();db.auth.getSession().then(async({data})=>{if(data.session)await enterApp(data.session)});db.auth.onAuthStateChange((event,s)=>{if(event==="SIGNED_OUT"){session=null;org=null;$("app").classList.add("hidden");$("login").classList.remove("hidden")}});
