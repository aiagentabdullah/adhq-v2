/* Read-only executive analytics. Receives the same RLS-filtered data already loaded by app.js. */
(()=>{
 "use strict";
 const root=document.getElementById("ceoAnalytics");
 if(!root)return;
 const $=id=>document.getElementById(id);
 const charts=new Map();
 let latest=null,language="ar";
 const copy={
  ar:{title:"لوحة الأداء التنفيذي",sub:"مؤشرات ورسوم مبنية على بيانات مساحة العمل المحمّلة، دون بيانات تجريبية.",live:"بيانات مساحة العمل",completed:"مهام مكتملة",blocked:"مهام متعثرة",projectsActive:"مشاريع غير مكتملة",meetings:"الاجتماعات المسجلة",taskMix:"توزيع حالات المهام",taskMixSub:"ضمن أحدث 100 مهمة تم تحميلها",trend:"نشاط المهام خلال 14 يوماً",trendSub:"عدد المهام حسب تاريخ الإنشاء ضمن أحدث 100 مهمة محمّلة",agents:"حالة القوى العاملة الذكية",agentsSub:"حالة الوكلاء كما هي مسجلة في قاعدة البيانات",enabled:"مفعّل",disabled:"غير مفعّل",noData:"لا توجد بيانات كافية لعرض الرسم.",records:"سجلات محمّلة",pending:"جديدة",in_progress:"قيد التنفيذ",completedStatus:"مكتملة",blockedStatus:"متعذرة",note:"ملاحظة: الرسوم تعكس السجلات التي سمحت صلاحيات الحساب بتحميلها. لا تُنشأ أرقام افتراضية ولا تُعد هذه المؤشرات بديلاً عن تقارير مالية معتمدة."},
  en:{title:"Executive performance dashboard",sub:"Charts and KPIs from loaded workspace records. No demo or fabricated metrics.",live:"Workspace data",completed:"Completed tasks",blocked:"Blocked tasks",projectsActive:"Open projects",meetings:"Recorded meetings",taskMix:"Task status distribution",taskMixSub:"Within the latest 100 loaded tasks",trend:"Task activity over 14 days",trendSub:"Tasks grouped by creation date within the latest 100 loaded records",agents:"AI workforce status",agentsSub:"Agent status as recorded in the database",enabled:"Enabled",disabled:"Disabled",noData:"Not enough records to display this chart.",records:"loaded records",pending:"New",in_progress:"In progress",completedStatus:"Completed",blockedStatus:"Blocked",note:"Note: Charts reflect records the signed-in account was permitted to load. No sample values are generated; these indicators are not certified financial reports."}
 };
 const t=k=>copy[language]?.[k]||k;
 const num=v=>new Intl.NumberFormat(language==="ar"?"ar-SA":"en-US").format(v);
 const dateKey=d=>{const x=new Date(d);return Number.isNaN(x.getTime())?"":x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
 const days=()=>Array.from({length:14},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(13-i));return d});
 function setKpi(id,value){const el=$(id);if(el)el.textContent=num(value)}
 function empty(id){
  const el=$(id);if(!el)return;
  const instance=charts.get(id);
  if(instance){instance.dispose();charts.delete(id)}
  el.innerHTML='<div class="ceo-chart-empty">'+t("noData")+'</div>';
 }
 function chart(id,option){
  const el=$(id);if(!el||!window.echarts){empty(id);return}
  if(!charts.has(id))charts.set(id,window.echarts.init(el,null,{renderer:"canvas"}));
  charts.get(id).setOption(option,true);
 }
 function baseText(){return {color:"#66758c",fontFamily:language==="ar"?"IBM Plex Sans Arabic":"Inter"}}
 function render(data){
  if(!data)return;
  latest=data;language=data.lang==="en"?"en":"ar";
  $("ceoAnalyticsTitle").textContent=t("title");$("ceoAnalyticsSub").textContent=t("sub");$("ceoAnalyticsMeta").textContent=t("live");
  $("ceoTaskMixTitle").textContent=t("taskMix");$("ceoTaskMixSub").textContent=t("taskMixSub");
  $("ceoTaskTrendTitle").textContent=t("trend");$("ceoTaskTrendSub").textContent=t("trendSub");
  $("ceoAgentsTitle").textContent=t("agents");$("ceoAgentsSub").textContent=t("agentsSub");
  $("ceoDataNote").textContent=t("note");
  const tasks=Array.isArray(data.tasks)?data.tasks:[],agents=Array.isArray(data.agents)?data.agents:[],projects=Array.isArray(data.projects)?data.projects:[],meetings=Array.isArray(data.meetings)?data.meetings:[];
  setKpi("ceoKpiCompleted",tasks.filter(x=>x.status==="completed").length);
  setKpi("ceoKpiBlocked",tasks.filter(x=>x.status==="blocked").length);
  setKpi("ceoKpiProjects",projects.filter(x=>!["completed","on_hold"].includes(x.status)).length);
  setKpi("ceoKpiMeetings",meetings.length);
  $("ceoKpiCompletedLabel").textContent=t("completed");$("ceoKpiBlockedLabel").textContent=t("blocked");$("ceoKpiProjectsLabel").textContent=t("projectsActive");$("ceoKpiMeetingsLabel").textContent=t("meetings");
  $("ceoKpiCompletedNote").textContent=num(tasks.length)+" "+t("records");
  $("ceoKpiBlockedNote").textContent=num(tasks.length)+" "+t("records");
  $("ceoKpiProjectsNote").textContent=num(projects.length)+" "+t("records");
  $("ceoKpiMeetingsNote").textContent=num(meetings.length)+" "+t("records");
  const statusKeys=["pending","in_progress","completed","blocked"],statusNames=[t("pending"),t("in_progress"),t("completedStatus"),t("blockedStatus")];
  const statusValues=statusKeys.map(k=>tasks.filter(x=>x.status===k).length);
  if(tasks.length)chart("ceoTaskMixChart",{animationDuration:450,tooltip:{trigger:"item",formatter:p=>p.name+": "+num(p.value)+" ("+p.percent+"%)"},legend:{bottom:0,textStyle:baseText()},series:[{type:"pie",radius:["48%","73%"],center:["50%","45%"],avoidLabelOverlap:true,itemStyle:{borderColor:"#ffffff",borderWidth:3,borderRadius:7},label:{color:"#34445b",formatter:p=>p.name+"\n"+num(p.value)},data:statusKeys.map((k,i)=>({name:statusNames[i],value:statusValues[i]}))}]});else empty("ceoTaskMixChart");
  const range=days(),keys=range.map(dateKey),labels=range.map(d=>d.toLocaleDateString(language==="ar"?"ar-SA":"en-US",{day:"numeric",month:"short"})),counts=keys.map(k=>tasks.filter(x=>dateKey(x.created_at)===k).length);
  if(tasks.length)chart("ceoTaskTrendChart",{tooltip:{trigger:"axis"},grid:{left:36,right:18,top:20,bottom:38},xAxis:{type:"category",data:labels,axisLabel:baseText(),axisLine:{lineStyle:{color:"#e3e9f2"}}},yAxis:{type:"value",min:0,splitLine:{lineStyle:{color:"rgba(103,121,145,.12)"}},axisLabel:baseText()},series:[{type:"line",data:counts,smooth:true,symbolSize:7,lineStyle:{width:3,color:"#2463eb"},itemStyle:{color:"#2463eb"},areaStyle:{color:"rgba(36,99,235,.12)"}}]});else empty("ceoTaskTrendChart");
  const ordered=agents.slice().sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""),language==="ar"?"ar":"en"));
  if(ordered.length)chart("ceoAgentsChart",{tooltip:{trigger:"axis",axisPointer:{type:"shadow"}},grid:{left:language==="ar"?88:105,right:22,top:12,bottom:18},xAxis:{type:"value",show:false,max:1},yAxis:{type:"category",data:ordered.map(a=>a.name||a.agent_role||"Agent"),axisLabel:{...baseText(),width:100,overflow:"truncate"},axisLine:{show:false},axisTick:{show:false}},series:[{type:"bar",data:ordered.map(a=>({value:a.enabled&&a.authorized?1:0,itemStyle:{color:a.enabled&&a.authorized?"#1c55c8":"#95a1b1"}})),barWidth:12,label:{show:true,position:"right",color:"#34445b",formatter:p=>p.value?t("enabled"):t("disabled"),fontSize:9}}]});else empty("ceoAgentsChart");
  for(const c of charts.values())c.resize();
 }
 window.addEventListener("adhq:render",e=>render(e.detail));
 if(window.__ADHQ_LAST_RENDER__)render(window.__ADHQ_LAST_RENDER__);
 const resizeCharts=()=>{for(const c of charts.values()){try{c.resize()}catch(error){console.warn("Executive chart resize failed",error)}}};
 window.addEventListener("resize",resizeCharts,{passive:true});
 if("ResizeObserver" in window){
  const observer=new ResizeObserver(()=>resizeCharts());
  root.querySelectorAll(".ceo-chart").forEach(el=>observer.observe(el));
 }
})();
