/* ADHQ Stitch reference pages: all displayed values come from the authenticated workspace payload. */
(() => {
  "use strict";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const empty = text => '<div class="stitch-empty-state">' + esc(text) + '</div>';
  const render = ({agents=[],tasks=[],approvals=[],projects=[],meetings=[],lang="ar"}={}) => {
    const byId = id => document.getElementById(id);
    const activeAgents = agents.filter(a => a.enabled);
    const buckets = [
      {title:"Executive Leadership",match:/CEO|Chief Executive/i},
      {title:"Business & Operations",match:/COO|CFO|CMO|CHRO|Business|Ventures/i},
      {title:"Technology & Product",match:/CTO|Product|Data|BI/i},
      {title:"Governance & Risk",match:/Legal|Compliance|Cyber|Security/i}
    ];
    const departments = byId("stitchDepartments");
    if (departments) departments.innerHTML = buckets.map(bucket => {
      const list = activeAgents.filter(a => bucket.match.test([a.name,a.agent_role].join(" ")));
      return '<article class="stitch-ref-card"><div class="stitch-ref-card-head"><h3>'+esc(bucket.title)+'</h3><span>'+list.length+' active</span></div><div class="stitch-agent-list">'+(list.length?list.map(a=>'<div class="stitch-agent-row"><span class="stitch-agent-mark">'+esc((a.name||"AI").slice(0,2).toUpperCase())+'</span><span><b>'+esc(a.name)+'</b><small>'+esc(a.agent_role||"Executive Agent")+'</small></span><i>Active</i></div>').join(""):empty("No enabled agents in this group"))+'</div></article>';
    }).join("");
    const finance = byId("stitchFinance");
    if (finance) finance.innerHTML = '<div class="stitch-finance-empty"><span class="stitch-empty-icon">◉</span><h3>'+ (lang==="ar"?"لا يوجد مصدر مالي متصل حالياً":"No finance data source connected") +'</h3><p>'+ (lang==="ar"?"لن نعرض أرصدة أو إيرادات أو مصروفات تقديرية. ستظهر المؤشرات هنا بعد ربط مصدر مالي معتمد.":"Balances, revenue and expenses are intentionally not fabricated. Verified metrics will appear here when an approved finance source is connected.") +'</p><span class="stitch-data-state">DATA SOURCE · NOT CONNECTED</span></div>';
    const analytics = byId("stitchAnalytics");
    if (analytics) {
      const total=tasks.length, completed=tasks.filter(t=>t.status==="completed").length, blocked=tasks.filter(t=>t.status==="blocked").length, inProgress=tasks.filter(t=>t.status==="in_progress").length, pending=approvals.filter(a=>a.status==="pending").length;
      const pct=n=>total?Math.round(n/total*100):0;
      const bars=[["Completed",completed],["In progress",inProgress],["Blocked",blocked],["Other / pending",Math.max(0,total-completed-inProgress-blocked)]];
      analytics.innerHTML='<article class="stitch-ref-card stitch-analytics-wide"><div class="stitch-ref-card-head"><h3>Operational delivery</h3><span>Live workspace records</span></div><div class="stitch-metric-grid"><div><small>Total tasks loaded</small><b>'+total+'</b></div><div><small>Completed</small><b>'+completed+'</b></div><div><small>Blocked</small><b>'+blocked+'</b></div><div><small>Pending approvals</small><b>'+pending+'</b></div></div><div class="stitch-bars">'+bars.map(([label,n])=>'<div class="stitch-bar-row"><div><span>'+label+'</span><b>'+n+' · '+pct(n)+'%</b></div><div class="stitch-bar-track"><i style="width:'+pct(n)+'%"></i></div></div>').join("")+'</div></article><article class="stitch-ref-card"><div class="stitch-ref-card-head"><h3>AI workforce availability</h3><span>Database state</span></div><div class="stitch-metric-grid"><div><small>Enabled agents</small><b>'+activeAgents.length+'</b></div><div><small>Total agents</small><b>'+agents.length+'</b></div><div><small>Projects</small><b>'+projects.length+'</b></div><div><small>Meetings</small><b>'+meetings.length+'</b></div></div></article>';
    }
    const notifications=byId("stitchNotifications");
    if (notifications) {
      const items=[
        ...approvals.filter(a=>a.status==="pending").map(a=>({kind:"Approval required",title:a.title||a.action||"Approval awaiting review",detail:"Pending chairman decision",date:a.created_at,priority:0})),
        ...tasks.filter(t=>t.status==="blocked").map(t=>({kind:"Task blocked",title:t.title||"Blocked task",detail:"A task requires operational attention",date:t.created_at,priority:1}))
      ].sort((a,b)=>a.priority-b.priority);
      notifications.innerHTML=items.length?items.map(item=>'<article class="stitch-notification"><span class="stitch-notification-dot"></span><div><small>'+esc(item.kind)+'</small><b>'+esc(item.title)+'</b><p>'+esc(item.detail)+'</p></div><time>'+esc(item.date?new Date(item.date).toLocaleDateString(lang==="ar"?"ar-SA":"en-US"):"")+'</time></article>').join(""):empty(lang==="ar"?"لا توجد تنبيهات تتطلب الإجراء حالياً.":"No action-required notifications in the loaded records.");
    }
  };
  window.addEventListener("adhq:render", event => render(event.detail || {}));
  document.addEventListener("click", event => {
    const button=event.target.closest("#nav [data-page]");
    if(!button)return;
    document.querySelectorAll("#nav [data-page]").forEach(item=>item.classList.toggle("active",item===button));
  });
})();
