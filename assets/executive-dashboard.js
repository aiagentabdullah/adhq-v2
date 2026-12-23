(function(){
 "use strict";
 const charts=new Map(); let lastData=null,lastLang="ar",loading=false;
 function ensureLibrary(){if(window.echarts||loading)return;loading=true;const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/echarts@5.6.0/dist/echarts.min.js";s.onload=()=>{loading=false;if(lastData)render(lastData,lastLang)};s.onerror=()=>{loading=false};document.head.appendChild(s)}
 const palette={gold:"#d8b56d",mint:"#63cdb0",blue:"#7b9fc2",rose:"#c77f83",muted:"#9eacbf",grid:"rgba(157,174,194,.12)",text:"#eaf0f7"};
 const $=id=>document.getElementById(id);
 const labels={in_progress:"قيد التنفيذ",completed:"مكتملة",blocked:"متوقفة",pending:"جديدة",other:"أخرى"};
 const enLabels={in_progress:"In progress",completed:"Completed",blocked:"Blocked",pending:"New",other:"Other"};
 function init(id,option){const el=$(id);if(!el)return;if(!window.echarts){el.innerHTML='<div class="exec-chart-empty">تعذر تحميل مكتبة الرسوم. أعد تحديث الصفحة.</div>';return}let chart=charts.get(id);if(!chart){chart=echarts.init(el,null,{renderer:"canvas"});charts.set(id,chart)}chart.setOption(option,true)}
 function empty(id,message){const el=$(id);if(el)el.innerHTML='<div class="exec-chart-empty">'+message+'</div>'}
 function render(data,lang){
  if(!data)return;lastData=data;lastLang=lang;
  if(!window.echarts){ensureLibrary();["execTaskChart","execAgentChart","execTrendChart"].forEach(id=>empty(id,lang==="en"?"Loading chart engine…":"جارٍ تحميل محرك الرسوم…"));return}const en=lang==="en";
  const taskCounts=["in_progress","completed","blocked","pending"].map(k=>({name:(en?enLabels:labels)[k],value:(data.tasks||[]).filter(t=>t.status===k).length,itemStyle:{color:({in_progress:palette.gold,completed:palette.mint,blocked:palette.rose,pending:palette.blue})[k]}}));
  const total=(data.tasks||[]).length;
  if(total){init("execTaskChart",{animationDuration:650,tooltip:{trigger:"item",backgroundColor:"#101b2b",borderColor:"#34465c",textStyle:{color:palette.text}},series:[{type:"pie",radius:["58%","82%"],center:["50%","50%"],avoidLabelOverlap:true,itemStyle:{borderColor:"#131f31",borderWidth:4,borderRadius:7},label:{show:true,color:palette.text,fontSize:12,formatter:"{c}"},labelLine:{show:false},data:taskCounts}]});$("execTaskLegend").innerHTML=taskCounts.map(x=>'<span><i style="background:'+x.itemStyle.color+'"></i>'+x.name+' <b>'+x.value+'</b></span>').join("")}
  else{empty("execTaskChart",en?"No task records are available.":"لا توجد مهام مسجلة لعرضها.");$("execTaskLegend").innerHTML=""}
  const agents=data.agents||[],enabled=agents.filter(a=>a.enabled).length,disabled=agents.length-enabled;
  if(agents.length){init("execAgentChart",{animationDuration:650,tooltip:{trigger:"item",backgroundColor:"#101b2b",borderColor:"#34465c",textStyle:{color:palette.text}},graphic:[{type:"text",left:"center",top:"40%",style:{text:String(enabled),fill:palette.text,font:"700 32px Inter, sans-serif",textAlign:"center"}},{type:"text",left:"center",top:"58%",style:{text:en?"Enabled":"مفعّل",fill:palette.muted,font:"12px sans-serif",textAlign:"center"}}],series:[{type:"pie",radius:["68%","84%"],center:["50%","50%"],silent:true,label:{show:false},itemStyle:{borderColor:"#131f31",borderWidth:4},data:[{value:enabled,name:en?"Enabled":"مفعّل",itemStyle:{color:palette.mint}},{value:disabled,name:en?"Disabled":"غير مفعّل",itemStyle:{color:"#53677e"}}]}]});$("execAgentSummary").textContent=(en?"Enabled: ":"المفعّل: ")+enabled+" / "+agents.length+"  ·  "+(en?"Disabled: ":"غير المفعّل: ")+disabled}
  else{empty("execAgentChart",en?"No agent records are available.":"لا توجد بيانات وكلاء متاحة.");$("execAgentSummary").textContent=""}
  const now=new Date(),days=[];
  for(let i=6;i>=0;i--){const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-i);days.push(d)}
  const values=days.map(d=>(data.tasks||[]).filter(t=>{if(!t.created_at)return false;const x=new Date(t.created_at);return x.getFullYear()===d.getFullYear()&&x.getMonth()===d.getMonth()&&x.getDate()===d.getDate()}).length);
  if((data.tasks||[]).some(t=>t.created_at)){init("execTrendChart",{animationDuration:650,grid:{left:34,right:18,top:24,bottom:28,containLabel:true},tooltip:{trigger:"axis",backgroundColor:"#101b2b",borderColor:"#34465c",textStyle:{color:palette.text}},xAxis:{type:"category",boundaryGap:false,data:days.map(d=>d.toLocaleDateString(en?"en-US":"ar-SA",{weekday:"short"})),axisLine:{lineStyle:{color:"#35475c"}},axisTick:{show:false},axisLabel:{color:palette.muted,fontSize:11}},yAxis:{type:"value",min:0, minInterval:1,splitLine:{lineStyle:{color:palette.grid}},axisLabel:{color:palette.muted,fontSize:10}},series:[{name:en?"Created tasks":"المهام المنشأة",type:"line",smooth:.38,symbol:"circle",symbolSize:7,lineStyle:{width:3,color:palette.gold},itemStyle:{color:palette.gold,borderColor:"#172538",borderWidth:2},areaStyle:{color:{type:"linear",x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:"rgba(216,181,109,.28)"},{offset:1,color:"rgba(216,181,109,0)"}]}},data:values}]})}
  else empty("execTrendChart",en?"No dated task records are available.":"لا توجد تواريخ مهام كافية لعرض الاتجاه.");
 }
 window.addEventListener("resize",()=>charts.forEach(c=>c.resize()));
 window.ADHQExecutiveDashboard={render};
})();