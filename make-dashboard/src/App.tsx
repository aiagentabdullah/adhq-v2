import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

type Text = readonly [string, string]
const txt = (en: string, ar: string): Text => [en, ar]
const icons = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  pulse: 'M2 12h5l3-8 4 16 3-8h5',
  bot: 'M12 8V4H8 M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z M2 13h2m16 0h2M9 13h.01M15 13h.01',
  wallet: 'M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-2M3 7a1 1 0 0 0 1 1h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-5a4 4 0 0 1 0-8M16 12h.01',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-4-12a4 4 0 0 1 0 8 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  megaphone: 'M3 10v4a2 2 0 0 0 2 2h2l3 5h3l-2-5 9 3V5L9 9H5a2 2 0 0 0-2 1z M22 10v4',
  layers: 'm12 2 10 5-10 5L2 7l10-5z M2 12l10 5 10-5M2 17l10 5 10-5',
  folder: 'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  tasks: 'M9 5h12M9 12h12M9 19h12M3 5l1 1 2-2M3 12l1 1 2-2M3 19l1 1 2-2',
  shield: 'M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10z M9 12l2 2 4-4',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  corner: 'M6 18 18 6M8 6h10v10',
  chevron: 'm9 18 6-6-6-6',
  down: 'm6 9 6 6 6-6',
  calendar: 'M4 5h16a1 1 0 0 1 1 1v14H3V6a1 1 0 0 1 1-1z M16 3v4M8 3v4M3 10h18',
  download: 'M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4',
  search: 'm21 21-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM2 12h20m-10-10a16 16 0 0 1 0 20m0-20a16 16 0 0 0 0 20',
  spark: 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z',
  chart: 'M3 3v18h18M7 15l4-4 4 2 5-6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'm6 6 12 12M18 6 6 18',
  check: 'm4 12 5 5L20 6',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z M12 6v6l4 2',
  chip: 'M7 7h10v10H7z M9 3v4m6-4v4m-6 10v4m6-4v4M3 9h4m-4 6h4m10-6h4m-4 6h4',
  plus: 'M12 5v14M5 12h14',
}
type IconName = keyof typeof icons
function Icon({ name, size = 18, className = '' }: { name: IconName; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}><path d={icons[name]} /></svg>
}

const sections = [
  { label: txt('COMMAND CENTER', 'مركز القيادة'), links: [
    { id: 'overview', label: txt('Executive Overview', 'النظرة التنفيذية'), icon: 'grid' },
    { id: 'performance', label: txt('Company Performance', 'أداء الشركة'), icon: 'pulse' },
    { id: 'agents', label: txt('AI Executive Agents', 'الوكلاء التنفيذيون'), icon: 'bot' },
  ] },
  { label: txt('DEPARTMENTS', 'الإدارات'), links: [
    { id: 'finance', label: txt('Finance', 'المالية'), icon: 'wallet' },
    { id: 'hr', label: txt('Human Resources', 'الموارد البشرية'), icon: 'users' },
    { id: 'marketing', label: txt('Marketing', 'التسويق'), icon: 'megaphone' },
    { id: 'operations', label: txt('Operations', 'العمليات'), icon: 'layers' },
  ] },
  { label: txt('WORK MANAGEMENT', 'إدارة العمل'), links: [
    { id: 'projects', label: txt('Projects', 'المشاريع'), icon: 'folder' },
    { id: 'tasks', label: txt('Tasks', 'المهام'), icon: 'tasks' },
    { id: 'approvals', label: txt('Approvals', 'الموافقات'), icon: 'shield' },
  ] },
] as const
const pages = sections.flatMap(s => [...s.links])
type Page = typeof pages[number]['id']
const agents = [
  ['Atlas', 'أطلس', 'Chief Strategy Agent', 'وكيل الاستراتيجية', 'Owns company objectives, competitive intelligence, and quarterly planning.', 'يدير أهداف الشركة والتحليل التنافسي والتخطيط الفصلي.', 'compass', 98],
  ['Meridian', 'ميريديان', 'Chief Finance Agent', 'وكيل المالية', 'Monitors cash flow, forecasts revenue, and prepares budget reviews.', 'يراقب التدفقات النقدية ويتوقع الإيرادات ويعد مراجعات الميزانية.', 'wallet', 96],
  ['Nova', 'نوفا', 'Chief Marketing Agent', 'وكيل التسويق', 'Tracks acquisition, campaign attribution, and brand performance.', 'يتابع اكتساب العملاء ونسب الحملات وأداء العلامة التجارية.', 'megaphone', 94],
  ['Orion', 'أوريون', 'Chief Operations Agent', 'وكيل العمليات', 'Tracks service levels and identifies operational bottlenecks.', 'يتابع مستويات الخدمة ويحدد معوقات العمليات.', 'layers', 97],
  ['Sage', 'سيج', 'Chief People Agent', 'وكيل الموارد البشرية', 'Oversees workforce planning, hiring, and engagement.', 'يشرف على تخطيط القوى العاملة والتوظيف والمشاركة.', 'users', 95],
  ['Vega', 'فيغا', 'Chief Product Agent', 'وكيل المنتجات', 'Connects customer feedback to product priorities and roadmap decisions.', 'يربط ملاحظات العملاء بأولويات المنتج وقرارات خارطة الطريق.', 'grid', 96],
  ['Cipher', 'سايفر', 'Chief Technology Agent', 'وكيل التقنية', 'Tracks platform reliability, delivery milestones, and technical debt.', 'يتابع موثوقية المنصة ومراحل التسليم والدين التقني.', 'chip', 98],
  ['Halo', 'هالو', 'Customer Success Agent', 'وكيل نجاح العملاء', 'Monitors account health and identifies renewal risks.', 'يراقب صحة حسابات العملاء ويحدد مخاطر التجديد.', 'pulse', 95],
  ['Aegis', 'إيجيس', 'Risk & Compliance Agent', 'وكيل المخاطر والامتثال', 'Reviews policy controls, vendor risk, and audit readiness.', 'يراجع ضوابط السياسات ومخاطر الموردين والجاهزية للتدقيق.', 'shield', 97],
  ['Lyra', 'ليرا', 'Business Intelligence Agent', 'وكيل ذكاء الأعمال', 'Maintains KPI definitions and summarizes trends across departments.', 'يحافظ على تعريفات المؤشرات ويلخص اتجاهات الإدارات.', 'chart', 99],
  ['Sol', 'سول', 'Revenue Growth Agent', 'وكيل نمو الإيرادات', 'Tracks pipeline coverage, expansion opportunities, and deal velocity.', 'يتابع تغطية الفرص وفرص التوسع وسرعة إتمام الصفقات.', 'corner', 94],
  ['Echo', 'إيكو', 'Executive Coordination Agent', 'وكيل التنسيق التنفيذي', 'Organizes executive briefings and follows up on cross-team decisions.', 'ينظم الإحاطات التنفيذية ويتابع القرارات بين الفرق.', 'tasks', 96],
] as const
const requests = [
  { title: txt('Q3 infrastructure budget', 'ميزانية البنية التحتية للربع الثالث'), team: txt('Finance', 'المالية'), age: 2, icon: 'wallet', tone: 'bg-[#e7f5f2] text-[#087565]', detail: txt('Approve a $48,000 cloud capacity allocation for the upcoming platform expansion.', 'الموافقة على تخصيص 48,000 دولار للسعة السحابية لتوسعة المنصة المقبلة.') },
  { title: txt('Senior ML engineer offer', 'عرض توظيف لمهندس تعلم آلي أول'), team: txt('Human Resources', 'الموارد البشرية'), age: 4, icon: 'users', tone: 'bg-[#eeebfc] text-[#6042a0]', detail: txt('Authorize the final offer for the senior machine learning engineer to support Atlas Platform v2.', 'اعتماد العرض النهائي لمهندس تعلم آلي أول لدعم الإصدار الثاني من منصة أطلس.') },
  { title: txt('Enterprise launch campaign', 'حملة إطلاق خدمات المؤسسات'), team: txt('Marketing', 'التسويق'), age: 24, icon: 'megaphone', tone: 'bg-[#fff1e2] text-[#965209]', detail: txt('Approve the $22,500 launch plan covering paid media, a customer webinar, and partner materials.', 'اعتماد ميزانية إطلاق بقيمة 22,500 دولار للإعلانات وندوة العملاء ومواد الشركاء.') },
] as const
const projectData = [
  { title: txt('Atlas Platform v2', 'منصة أطلس – الإصدار الثاني'), team: txt('Technology', 'التقنية'), progress: 78, date: 16, status: txt('On track', 'على المسار'), detail: txt('Modernize the core orchestration platform and roll out the new enterprise workspace in phases.', 'تحديث منصة التنسيق الأساسية وإطلاق مساحة العمل الجديدة للمؤسسات على مراحل.') },
  { title: txt('Enterprise Expansion', 'التوسع المؤسسي'), team: txt('Growth', 'النمو'), progress: 62, date: 28, status: txt('On track', 'على المسار'), detail: txt('Launch the enterprise package for priority accounts and validate onboarding with three pilot customers.', 'إطلاق باقة المؤسسات للحسابات ذات الأولوية واختبار التهيئة مع ثلاثة عملاء تجريبيين.') },
  { title: txt('AI Governance Framework', 'إطار حوكمة الذكاء الاصطناعي'), team: txt('Operations', 'العمليات'), progress: 45, date: 36, status: txt('Needs attention', 'بحاجة إلى متابعة'), detail: txt('Document model review procedures, define ownership, and align teams on audit requirements.', 'توثيق إجراءات مراجعة النماذج وتحديد المسؤوليات وتنسيق متطلبات التدقيق بين الفرق.') },
] as const
const initialTasks = [
  { title: txt('Review quarterly forecast', 'مراجعة التوقعات الفصلية'), owner: 1, date: 0, project: 1 },
  { title: txt('Validate onboarding checklist', 'التحقق من قائمة تهيئة العملاء'), owner: 7, date: 2, project: 1 },
  { title: txt('Publish platform readiness brief', 'نشر موجز جاهزية المنصة'), owner: 6, date: 4, project: 0 },
  { title: txt('Confirm model review owners', 'تأكيد مسؤولي مراجعة النماذج'), owner: 8, date: 6, project: 2 },
]
const departmentData = {
  performance: {
    intro: txt('Track company-wide results against strategic targets.', 'تابع نتائج الشركة مقارنة بالأهداف الاستراتيجية.'),
    metrics: [[txt('Strategic goals on track', 'الأهداف على المسار'), '8 / 10', '80%'], [txt('Customer retention', 'الاحتفاظ بالعملاء'), '96.2%', '+2.4%'], [txt('Operating margin', 'الهامش التشغيلي'), '28.6%', '+3.1%']],
    heading: txt('Strategic scorecard', 'بطاقة الأداء الاستراتيجي'),
    rows: [[txt('Annual recurring revenue growth', 'نمو الإيرادات السنوية المتكررة'), '12.8%', '15%', 85], [txt('Operating margin', 'الهامش التشغيلي'), '28.6%', '30%', 95], [txt('Customer retention', 'الاحتفاظ بالعملاء'), '96.2%', '97%', 99]],
    agent: 0,
  },
  finance: {
    intro: txt('Monitor revenue, operating margins, and budget utilization.', 'راقب الإيرادات والهوامش التشغيلية واستخدام الميزانية.'),
    metrics: [[txt('Cash on hand', 'النقد المتاح'), '$4.62M', '+8.2%'], [txt('Operating margin', 'الهامش التشغيلي'), '28.6%', '+3.1%'], [txt('Cash runway', 'مدة السيولة المتبقية'), txt('22 mo', '22 شهرًا'), '+2']],
    heading: txt('Budget utilization', 'استخدام الميزانية'),
    rows: [[txt('Cloud infrastructure', 'البنية التحتية السحابية'), '$432K', '$600K', 72], [txt('People & talent', 'الأفراد والمواهب'), '$688K', '$800K', 86], [txt('Sales & marketing', 'المبيعات والتسويق'), '$286K', '$420K', 68]],
    agent: 1,
  },
  hr: {
    intro: txt('See workforce capacity, hiring progress, and team engagement.', 'تابع القوى العاملة والتوظيف والمشاركة.'),
    metrics: [[txt('Headcount', 'عدد الموظفين'), '84', '+6'], [txt('Open positions', 'الوظائف الشاغرة'), '7', '3'], [txt('Engagement score', 'درجة المشاركة'), '92%', '+4%']],
    heading: txt('Hiring pipeline', 'مسار التوظيف'),
    rows: [[txt('Engineering', 'الهندسة'), '4', '6', 67], [txt('Product & design', 'المنتج والتصميم'), '2', '3', 67], [txt('Customer success', 'نجاح العملاء'), '3', '4', 75]],
    agent: 4,
  },
  marketing: {
    intro: txt('Understand acquisition, campaign efficiency, and pipeline contribution.', 'تابع اكتساب العملاء وكفاءة الحملات ومساهمتها في فرص المبيعات.'),
    metrics: [[txt('Qualified leads', 'العملاء المحتملون المؤهلون'), '1,284', '+18.4%'], [txt('Cost per lead', 'تكلفة العميل المحتمل'), '$42', '−8.2%'], [txt('Attributed pipeline', 'قيمة الفرص المنسوبة'), '$860K', '+12.1%']],
    heading: txt('Campaign delivery', 'تقدم الحملات'),
    rows: [[txt('Enterprise launch', 'إطلاق خدمات المؤسسات'), '328', '400', 82], [txt('Partner webinar', 'ندوة الشركاء'), '171', '250', 68], [txt('Search acquisition', 'الاكتساب عبر البحث'), '785', '900', 87]],
    agent: 2,
  },
  operations: {
    intro: txt('Manage service reliability, throughput, and cross-team delivery.', 'أدر موثوقية الخدمة والإنتاجية والتسليم بين الفرق.'),
    metrics: [[txt('Uptime', 'وقت التشغيل'), '99.98%', '+0.03%'], [txt('SLA attainment', 'تحقيق مستوى الخدمة'), '98.4%', '+1.2%'], [txt('Workflows automated', 'مسارات العمل المؤتمتة'), '36', '+5']],
    heading: txt('Service targets', 'أهداف الخدمة'),
    rows: [[txt('Platform availability', 'إتاحة المنصة'), '99.98%', '99.95%', 100], [txt('Requests resolved in SLA', 'الطلبات المعالجة ضمن الاتفاقية'), '98.4%', '99%', 99], [txt('Automation coverage', 'تغطية الأتمتة'), '72%', '80%', 90]],
    agent: 3,
  },
} as const

const panel = 'rounded-[14px] border border-line bg-white shadow-[0_2px_3px_#162d4405]'
const outline = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3.5 text-sm font-bold text-ink hover:bg-slate-50'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#087565] px-4 text-sm font-bold text-white hover:bg-[#065c50]'
const link = 'inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-teal-ink hover:underline'
const arrowClass = 'rtl:rotate-180'

function NetworkArt() {
  return <svg aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-0 h-full w-[64%] opacity-80 max-sm:w-full max-sm:opacity-35 rtl:-scale-x-100" viewBox="0 0 610 170" preserveAspectRatio="xMaxYMid slice" fill="none">
    <defs>
      <linearGradient id="signal" x1="65" y1="130" x2="550" y2="75" gradientUnits="userSpaceOnUse"><stop stopColor="#1b5061" stopOpacity="0"/><stop offset=".58" stopColor="#287685"/><stop offset="1" stopColor="#51d6bc"/></linearGradient>
      <pattern id="mesh" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="#45918e" opacity=".32"/></pattern>
      <linearGradient id="fade"><stop stopColor="#000"/><stop offset=".85" stopColor="#fff"/></linearGradient>
      <mask id="meshFade"><rect width="610" height="170" fill="url(#fade)"/></mask>
      <radialGradient id="aura"><stop stopColor="#44e6c2" stopOpacity=".58"/><stop offset="1" stopColor="#44e6c2" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="610" height="170" fill="url(#mesh)" mask="url(#meshFade)"/>
    {Array.from({length: 18}, (_,i) => <path key={i} d={`M${5+i*13} ${146+i*5} C ${152+i*6} ${45+i*7}, ${245+i*3} ${185+i*2}, ${337+i*5} ${110+i*3} S ${433+i*4} ${26+i*4}, ${515+i*6} ${36+i*5} S ${590+i*4} ${47+i*7}, 650 ${-65+i*18}`} stroke="url(#signal)" strokeWidth={i%4 === 0 ? 1.25 : .7} opacity={.86-i*.027}/>)}
    {[[338,114],[408,102],[466,48],[532,65],[573,37],[570,126],[278,130]].map(([x,y],i) => <g key={x}><circle cx={x} cy={y} r={i%2 ? 16 : 11} fill="url(#aura)"/><circle cx={x} cy={y} r={i%2 ? 2.5 : 1.6} fill="#85ffdf"/></g>)}
  </svg>
}

const shortMonths = (locale: string, count: number) => Array.from({length: count}, (_, i) => {
  const date = new Date()
  date.setDate(1); date.setMonth(date.getMonth() - (count - 1 - i))
  return new Intl.DateTimeFormat(locale, {month: 'short'}).format(date)
})
const series = [[1.30,1.52,1.43,1.86,1.74,2.22,2.11,2.48],[.94,1.17,1.13,1.45,1.42,1.68,1.62,1.96]]
const priorYear = [1.13,1.31,1.24,1.67,1.62,1.92,1.95,2.12]
const periodLength = (period: number) => period === 0 ? 6 : 8
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
const money = (n: number) => `$${n.toFixed(2)}M`
function Chart({ t, locale, period }: { t: (s: Text) => string; locale: string; period: number }) {
  const [point, setPoint] = useState<number | null>(null)
  const [compare, setCompare] = useState(true)
  const grad = useId()
  const count = periodLength(period)
  const labels = shortMonths(locale, count)
  const data = series.map(row => row.slice(-count))
  const x = (i: number) => 12 + i * (616 / (count - 1))
  const y = (n: number) => 151 - n * 46
  const path = (row: number[]) => row.map((val, i) => {
    if (!i) return `M${x(i)},${y(val)}`
    const mid = (x(i-1) + x(i)) / 2
    return `C${mid},${y(row[i-1])} ${mid},${y(val)} ${x(i)},${y(val)}`
  }).join(' ')
  return <section className={`${panel} min-w-0 px-5 pt-4 pb-3`}>
    <div className="flex flex-wrap items-start justify-between gap-x-3">
      <div><h2 className="font-display text-[17px] font-extrabold">{t(txt('Revenue performance', 'أداء الإيرادات'))}</h2><p className="mt-0.5 text-sm text-muted">{t(txt('Actual revenue vs. forecast', 'الإيرادات الفعلية مقابل التوقعات'))}</p></div>
      <button type="button" aria-pressed={compare} onClick={() => setCompare(!compare)} className="flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-muted hover:text-ink"><span className="h-0.5 w-4 bg-[#0b8a77]"/>{t(txt('Actual', 'الفعلي'))}<span className={`ms-2 w-4 border-t-2 border-dashed border-[#7789a1] ${compare ? '' : 'opacity-40'}`}/><span className={compare ? '' : 'line-through'}>{t(txt('Forecast', 'التوقعات'))}</span></button>
    </div>
    <div className="mt-3 flex gap-2.5" dir="ltr">
      <div aria-hidden="true" className="flex h-[152px] shrink-0 flex-col justify-between pt-0.5 pb-1 text-xs font-medium text-muted"><span>$3M</span><span>$2M</span><span>$1M</span><span>$0</span></div>
      <div className="relative min-w-0 flex-1">
        <svg viewBox="0 0 640 158" preserveAspectRatio="none" className="block h-[158px] w-full overflow-visible" aria-hidden="true">
          <defs><linearGradient id={grad} x2="0%" y2="100%"><stop stopColor="#4bbca5" stopOpacity=".27"/><stop offset="1" stopColor="#4bbca5" stopOpacity=".02"/></linearGradient></defs>
          {[0,1,2,3].map(n => <line key={n} x1="0" x2="640" y1={y(n)} y2={y(n)} stroke="#e2e9f0" strokeDasharray={n === 0 ? undefined : '4 4'}/>)}
          <path d={`${path(data[0])} L628,151 L12,151Z`} fill={`url(#${grad})`}/>
          {compare && <path d={path(data[1])} stroke="#7789a1" strokeWidth="1.8" strokeDasharray="5 5" fill="none" vectorEffect="non-scaling-stroke"/>}
          <path d={path(data[0])} stroke="#0b8a77" strokeWidth="2.5" fill="none" vectorEffect="non-scaling-stroke" strokeLinecap="round"/>
          {point !== null && point < count && <><line x1={x(point)} x2={x(point)} y1="8" y2="151" stroke="#0b8a77" strokeDasharray="3 4"/><ellipse cx={x(point)} cy={y(data[0][point])} rx="4" ry="4" fill="#0b8a77" stroke="white" strokeWidth="2"/></>}
        </svg>
        {labels.map((month,i) => <button type="button" key={`${month}-${i}`} onMouseEnter={() => setPoint(i)} onMouseLeave={() => setPoint(null)} onFocus={() => setPoint(i)} onBlur={() => setPoint(null)} onClick={() => setPoint(i)} style={{left:`${i * 100 / count}%`,width:`${100 / count}%`}} className="absolute inset-y-0 rounded-sm" aria-label={`${month}: ${t(txt('Actual', 'الفعلي'))} ${money(data[0][i])}${compare ? `, ${t(txt('Forecast', 'التوقعات'))} ${money(data[1][i])}` : ''}`}/>)}
        {point !== null && point < count && <div role="status" className="pointer-events-none absolute top-1 w-max max-w-full rounded-lg bg-[#10253c] px-3 py-2 text-xs font-bold text-white shadow-lg" style={{left:`clamp(0px, ${x(point)/6.4}% - 63px, 100% - 126px)`}}>{labels[point]} · {money(data[0][point])}{compare && <div className="text-[#c2d3e4]">{t(txt('Forecast', 'التوقعات'))} {money(data[1][point])}</div>}</div>}
      </div>
    </div>
    <div className="ms-9 flex justify-between gap-1 pe-0.5 text-center text-xs font-medium text-muted" dir="ltr">{labels.map((month,i) => <span key={`${month}-${i}`} className="min-w-0 truncate">{month}</span>)}</div>
  </section>
}

function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} aria-labelledby={id} onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className="fixed inset-0 m-auto max-h-[85dvh] w-[min(92vw,530px)] overflow-auto rounded-2xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-[#071627a0]">
    <div className="p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-4"><h2 id={id} className="font-display text-xl font-extrabold">{title}</h2><button type="button" onClick={close} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-slate-100" aria-label="Close / إغلاق"><Icon name="close"/></button></div>{children}</div>
  </dialog>
}

type Modal = { kind: 'search' | 'notifications' | 'profile' | 'brief' } | { kind: 'agent' | 'request' | 'project'; index: number }
type Decision = 'pending' | 'approved' | 'declined'
const decisions: Record<Decision, Text> = { pending: txt('Pending', 'قيد المراجعة'), approved: txt('Approved', 'تمت الموافقة'), declined: txt('Declined', 'مرفوض') }

function pageFromHash(): Page {
  const id = window.location.hash.slice(1)
  return pages.find(p => p.id === id)?.id ?? 'overview'
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash)
  const [arabic, setArabic] = useState(false)
  const [period, setPeriod] = useState(0)
  const [drawer, setDrawer] = useState(false)
  const [modal, setModal] = useState<Modal | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [approval, setApproval] = useState<Decision[]>(requests.map(() => 'pending'))
  const [done, setDone] = useState<number[]>([3])
  const [toast, setToast] = useState('')
  const main = useRef<HTMLElement>(null)
  const t = (s: Text) => s[arabic ? 1 : 0]
  const locale = arabic ? 'ar' : 'en'
  const pending = approval.filter(status => status === 'pending').length
  const count = periodLength(period)
  const totalRevenue = sum(series[0].slice(-count))
  const revenueGrowth = 100 * (totalRevenue / sum(priorYear.slice(-count)) - 1)
  const date = (n = 0, long = false) => {
    const d = new Date(); d.setDate(d.getDate() + n)
    return new Intl.DateTimeFormat(locale, { month: long ? 'long' : 'short', day: 'numeric', ...(long ? {year: 'numeric', weekday: 'long'} : {}) }).format(d)
  }
  useEffect(() => {
    const onHash = () => { setPage(pageFromHash()); setFilter('all'); setDrawer(false) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = arabic ? 'rtl' : 'ltr'
    document.title = arabic ? 'المقر التنفيذي — عبدالله درويش' : 'Executive HQ — Abdullah Darwish'
  }, [arabic, locale])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3600)
    return () => clearTimeout(id)
  }, [toast])
  const go = (id: Page) => {
    setPage(id); setFilter('all'); setDrawer(false); setModal(null)
    window.location.hash = id
    window.scrollTo(0,0)
    requestAnimationFrame(() => main.current?.focus())
  }
  const openSearch = () => { setQuery(''); setModal({kind:'search'}) }
  const exportReport = () => {
    const rows = [
      [t(txt('Metric','المؤشر')),t(txt('Value','القيمة'))], ...overviewMetrics.map(item => [t(item.title),item.value]),
      [], [t(txt('Month','الشهر')),t(txt('Actual revenue','الإيرادات الفعلية')),t(txt('Forecast revenue','الإيرادات المتوقعة'))],
      ...shortMonths(locale,count).map((month,i) => [month,money(series[0].slice(-count)[i]),money(series[1].slice(-count)[i])]),
      [], [t(txt('Approval request','طلب الموافقة')),t(txt('Status','الحالة'))], ...requests.map((item, i) => [t(item.title),t(decisions[approval[i]])]),
    ]
    const url = URL.createObjectURL(new Blob(['\uFEFF',rows.map(row => row.map(v => `"${v.replaceAll('"','""')}"`).join(',')).join('\n')], {type:'text/csv;charset=utf-8;'}))
    const a = document.createElement('a'); a.href = url; a.download = 'executive-hq-report.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    setToast(t(txt('Report downloaded', 'تم تنزيل التقرير')))
  }
  const overviewMetrics = [
    { title: txt('Total revenue', 'إجمالي الإيرادات'), value: money(totalRevenue), trend: `+${revenueGrowth.toFixed(1)}%`, note: txt('year over year', 'على أساس سنوي'), icon: 'wallet', tone: 'bg-[#e7f5f2] text-[#087565]', stroke: '#168876' },
    { title: txt('Operating margin', 'الهامش التشغيلي'), value: '28.6%', trend: '+3.1 pts', note: txt('vs. prior period', 'مقارنة بالفترة السابقة'), icon: 'chart', tone: 'bg-[#eaf1fd] text-[#315ea0]', stroke: '#4b7bc1' },
    { title: txt('Active AI agents', 'وكلاء الذكاء الاصطناعي النشطون'), value: `${agents.length} / ${agents.length}`, trend: t(txt('Online', 'متصل')), note: txt('all systems nominal', 'جميع الأنظمة تعمل'), icon: 'bot', tone: 'bg-[#f0ebfc] text-[#6945a2]', stroke: '#835bb5' },
    { title: txt('Active projects', 'المشاريع النشطة'), value: String(projectData.length).padStart(2, '0'), trend: `${projectData.filter(p => p.status[0] === 'On track').length} ${t(txt('on track', 'على المسار'))}`, note: txt('delivery portfolio', 'محفظة التسليم'), icon: 'folder', tone: 'bg-[#fff2e4] text-[#965209]', stroke: '#bd782a' },
  ] as const
  const Dept = page in departmentData ? departmentData[page as keyof typeof departmentData] : null
  const currentPage = pages.find(p => p.id === page)!
  const subtitles: Partial<Record<Page, Text>> = {
    agents: txt('Meet the AI leadership team and explore each agent’s remit.', 'تعرّف على فريق القيادة بالذكاء الاصطناعي ومسؤوليات كل وكيل.'),
    projects: txt('Track your strategic initiatives, milestones, and delivery health.', 'تابع مبادراتك الاستراتيجية ومراحلها وحالة تسليمها.'),
    tasks: txt('Review executive follow-ups and mark work complete.', 'راجع المتابعات التنفيذية وحدد الأعمال المكتملة.'),
    approvals: txt('Review proposals and record executive decisions in this session.', 'راجع المقترحات وسجّل القرارات التنفيذية في هذه الجلسة.'),
  }
  function sidebar(mobile = false) {
    return <div className="flex h-full flex-col bg-[#0c1c30] text-white">
      <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-[#24354b] px-5">
        <button onClick={() => go('overview')} className="flex min-h-11 min-w-0 items-center gap-3 rounded-lg text-start">
          <span className="grid size-9 shrink-0 place-items-center rounded-[9px] bg-[#1bdfb6] text-[#0b2930]"><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 2.7 21 7.8v8.4l-9 5.1-9-5.1V7.8L12 2.7Z M3 7.8l9 5.2 9-5.2M12 13v8.3M7.5 5.3l9 5.2v4.2"/></svg></span>
          <span><span className="block whitespace-nowrap font-display text-[17px] font-extrabold tracking-[-.035em]">{t(txt('Executive HQ', 'المقر التنفيذي'))}</span><span className="block text-xs font-semibold tracking-wide text-[#abbed3]">{t(txt('AI COMPANY', 'شركة الذكاء الاصطناعي'))}</span></span>
        </button>
        {mobile && <button className="ms-auto grid size-11 shrink-0 place-items-center rounded-md hover:bg-white/10" aria-label={t(txt('Close navigation','إغلاق القائمة'))} onClick={() => setDrawer(false)}><Icon name="close"/></button>}
      </div>
      <nav aria-label={t(txt('Main navigation','التنقل الرئيسي'))} className="flex-1 overflow-auto px-3.5 py-5">
        {sections.map(group => <div key={group.label[0]} className="mb-5 last:mb-0"><div className="mb-2 px-2.5 text-xs font-bold tracking-[.1em] text-[#9db0c8]">{t(group.label)}</div>
          <div className="grid gap-0.5">{group.links.map(item => <button key={item.id} aria-current={page === item.id ? 'page' : undefined} onClick={() => go(item.id)} className={`relative flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-start text-sm font-semibold ${page === item.id ? 'bg-[#143944] text-[#78f3d6] before:absolute before:inset-y-2 before:start-0 before:w-[3px] before:rounded-full before:bg-[#32dfb6]' : 'text-[#c8d6e6] hover:bg-white/8 hover:text-white'}`}><Icon name={item.icon} size={17}/><span className="leading-tight">{t(item.label)}</span>{item.id === 'approvals' && pending > 0 && <span className="ms-auto rounded-md bg-[#273b50] px-1.5 py-0.5 text-xs font-bold text-white">{pending}</span>}</button>)}</div>
        </div>)}
      </nav>
      <div className="shrink-0 border-t border-[#24354b] px-4 py-3"><button className="flex min-h-[54px] w-full items-center gap-3 rounded-lg px-1 text-start hover:bg-white/8" onClick={() => {setDrawer(false); setModal({kind:'profile'})}}>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#29415c] text-sm font-bold text-[#e4edf8]" aria-hidden="true">{arabic ? 'عد' : 'AD'}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{t(txt('Abdullah Darwish','عبدالله درويش'))}</span><span className="block truncate text-xs text-[#b7c7da]">{t(txt('Chief Executive Officer','الرئيس التنفيذي'))}</span></span><Icon name="down" size={14} className="text-[#b7c7da]"/></button></div>
    </div>
  }
  function agentCard(index: number) {
    const a = agents[index]
    const tones = ['bg-[#e7f5f2] text-[#087565]','bg-[#eaf1fd] text-[#315ea0]','bg-[#f0ebfc] text-[#6945a2]','bg-[#fff2e4] text-[#965209]']
    return <button key={a[0]} onClick={() => setModal({kind:'agent',index})} className="flex min-w-0 items-center gap-3 rounded-xl border border-line bg-white p-3 text-start hover:border-[#73b9ac] hover:bg-[#f7fcfb]">
      <span className={`grid size-10 shrink-0 place-items-center rounded-[10px] ${tones[index%4]}`}><Icon name={a[6] === 'compass' ? 'spark' : a[6]}/></span>
      <span className="min-w-0 flex-1"><strong className="block text-sm">{t(txt(a[0],a[1]))}</strong><span className="block text-sm leading-snug text-muted">{t(txt(a[2],a[3]))}</span></span><span className="size-2 shrink-0 rounded-full bg-[#23947b]" role="img" aria-label={t(txt('Online','متصل'))}/>
    </button>
  }
  function requestRow(index: number, showStatus = false) {
    const r = requests[index]
    return <button key={r.title[0]} onClick={() => setModal({kind:'request',index})} className="group flex min-h-[61px] w-full items-center gap-3 border-b border-line py-2 text-start last:border-b-0 hover:bg-slate-50">
      <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${r.tone}`}><Icon name={r.icon} size={17}/></span><span className="min-w-0 flex-1"><strong className="block text-sm leading-snug">{t(r.title)}</strong><span className="mt-0.5 block text-sm leading-snug text-muted">{t(r.team)}{!showStatus && ` · ${r.age === 24 ? t(txt('1d ago','منذ يوم')) : t(txt(`${r.age}h ago`,`منذ ${r.age} ساعات`))}`}</span></span>
      {showStatus && <Status status={approval[index]}/>}<Icon name="chevron" size={15} className={`text-muted ${arrowClass}`}/>
    </button>
  }
  function Status({status}: {status: Decision}) {
    return <span className={`rounded-md px-2 py-1 text-xs font-bold ${status === 'pending' ? 'bg-[#fff2df] text-[#895010]' : status === 'approved' ? 'bg-[#e7f5f2] text-teal-ink' : 'bg-[#fbe9e9] text-[#a1333e]'}`}>{t(decisions[status])}</span>
  }
  function selectFilter(options: [string,Text][]) {
    return <label className="inline-flex items-center gap-2 text-sm font-bold text-muted">{t(txt('Show','عرض'))}<select value={filter} onChange={e => setFilter(e.target.value)} className={`${outline} max-w-full`}>{options.map(([id,label])=><option key={id} value={id}>{t(label)}</option>)}</select></label>
  }
  function projectRow(index: number) {
    const p = projectData[index]
    return <button key={p.title[0]} onClick={() => setModal({kind:'project',index})} className="grid min-h-[67px] w-full grid-cols-[minmax(0,1fr)_minmax(80px,.55fr)_auto] items-center gap-3 border-b border-line py-2 text-start last:border-0 hover:bg-slate-50">
      <span className="min-w-0"><strong className="block text-sm">{t(p.title)}</strong><span className="block text-sm text-muted">{t(p.team)} · {date(p.date)}</span></span>
      <span className="flex min-w-0 items-center gap-2"><span className="h-1.5 flex-1 rounded-full bg-[#e8eef3]"><span style={{width:`${p.progress}%`}} className="block h-full rounded-full bg-[#169480]"/></span><span className="text-sm font-bold text-teal-ink">{p.progress}%</span></span><Icon name="chevron" size={15} className={`text-muted ${arrowClass}`}/>
    </button>
  }
  const empty = <p className="py-7 text-sm text-muted">{t(txt('Nothing to show here yet.', 'لا توجد عناصر لعرضها بعد.'))}</p>
  return <>
    <a href="#main-content" onClick={e => {e.preventDefault(); main.current?.focus()}} className="absolute start-2 top-2 z-50 -translate-y-[150%] rounded-lg bg-white px-4 py-3 focus:translate-y-0">{t(txt('Skip to content','انتقل إلى المحتوى'))}</a>
    <aside className="fixed inset-y-0 start-0 z-20 hidden w-[236px] lg:block">{sidebar()}</aside>
    {drawer && <MobileNav close={() => setDrawer(false)}>{sidebar(true)}</MobileNav>}
    <div className="min-h-screen lg:ms-[236px]">
      <header className="flex min-h-[68px] items-center justify-between gap-2 border-b border-line bg-white px-3 sm:px-7 xl:px-8">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <button onClick={() => setDrawer(true)} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-slate-100 lg:hidden" aria-label={t(txt('Open navigation','فتح القائمة'))}><Icon name="menu"/></button>
          <button onClick={() => go('overview')} className="hidden min-h-11 items-center gap-2 rounded-md font-semibold text-muted hover:text-ink sm:flex"><Icon name="grid" size={15}/>{t(txt('Workspace','مساحة العمل'))}</button><Icon name="chevron" size={13} className={`hidden text-muted sm:block ${arrowClass}`}/><span className="truncate font-bold">{t(currentPage.label)}</span>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          <button onClick={openSearch} aria-label={t(txt('Search workspace','ابحث في مساحة العمل'))} className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-muted hover:bg-slate-100 sm:px-2.5"><Icon name="search"/><span className="hidden md:inline">{t(txt('Search','بحث'))}</span></button>
          <button onClick={() => setArabic(!arabic)} aria-label={arabic ? 'Switch to English' : 'التبديل إلى العربية'} className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg text-sm font-bold text-muted hover:bg-slate-100 sm:px-2.5"><Icon name="globe" size={17}/><span className="hidden sm:inline">{arabic ? 'English' : 'العربية'}</span></button>
          <span className="hidden h-6 w-px bg-line sm:block"/>
          <button onClick={() => setModal({kind:'notifications'})} aria-label={t(txt(`Notifications: ${pending} pending approvals`,`الإشعارات: ${pending} موافقات معلقة`))} className="relative grid size-11 place-items-center rounded-lg text-muted hover:bg-slate-100"><Icon name="bell"/>{pending > 0 && <span className="absolute end-2.5 top-2.5 size-2 rounded-full border-2 border-white bg-[#0a9e83]"/>}</button>
          <button onClick={() => setModal({kind:'profile'})} aria-label={t(txt('Executive profile','الملف التنفيذي'))} className="hidden size-11 place-items-center rounded-full hover:bg-slate-100 sm:grid"><span className="grid size-8 place-items-center rounded-full bg-[#142943] text-xs font-bold text-white">{arabic ? 'عد' : 'AD'}</span></button>
        </div>
      </header>
      <main id="main-content" ref={main} tabIndex={-1} className="mx-auto max-w-[1660px] px-4 py-5 outline-none sm:px-7 sm:py-6 xl:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-1.5 flex items-center gap-2 text-sm font-bold text-teal-ink">{page === 'overview' ? <><Icon name="calendar" size={15}/>{date(0,true)}</> : t(sections.find(s => s.links.some(p => p.id === page))!.label)}</p>
            <h1 className="font-display text-[28px] leading-tight font-extrabold tracking-[-.045em] sm:text-[34px]">{page === 'overview' ? t(txt('Welcome, Abdullah', 'مرحبًا، عبدالله')) : t(currentPage.label)}</h1>
            <p className="mt-1.5 text-sm text-muted">{page === 'overview' ? t(txt('Here’s what’s happening across your company today.', 'إليك ما يجري في شركتك اليوم.')) : t(Dept?.intro ?? subtitles[page]!)}</p>
          </div>
          {(page === 'overview' || page === 'finance' || page === 'performance') && <div className="flex flex-wrap gap-2">
            <label className={`${outline} gap-1.5 px-2.5`}><Icon name="calendar" size={16}/><span className="sr-only">{t(txt('Reporting period','فترة التقرير'))}</span><select className="min-h-[42px] rounded bg-transparent pe-1" value={period} onChange={e => setPeriod(Number(e.target.value))}><option value={0}>{t(txt('Last 6 months','آخر 6 أشهر'))}</option><option value={1}>{t(txt('Last 8 months','آخر 8 أشهر'))}</option></select></label>
            <button className={primary} onClick={exportReport}><Icon name="download" size={16}/>{t(txt('Export report','تصدير التقرير'))}</button>
          </div>}
        </div>
        {page === 'overview' && <>
          <section className="relative isolate mb-5 overflow-hidden rounded-[15px] bg-[#10263c] px-5 py-4 text-white sm:px-6 sm:py-[17px]" style={{backgroundImage:'linear-gradient(105deg,#102237 22%,#12364a 76%,#10434a)'}}>
            <NetworkArt/>
            <div className="relative">
              <div className="mb-1.5 flex items-center gap-2 text-xs font-extrabold tracking-[.135em] text-[#80f2d5]"><Icon name="spark" size={16}/>{t(txt('EXECUTIVE INTELLIGENCE','الذكاء التنفيذي'))}</div>
              <h2 className="font-display text-[23px] leading-tight font-extrabold tracking-[-.028em] sm:text-[26px]">{t(txt('Your company, in focus.', 'شركتك في دائرة التركيز.'))}</h2>
              <p className="mt-1.5 max-w-[47ch] text-sm leading-relaxed text-[#c7d8e7]">{t(txt('Revenue is trending ahead of forecast. Your 12 AI executives are online, with a briefing ready for review.', 'الإيرادات تتجاوز التوقعات. وكلاؤك التنفيذيون الـ12 متصلون، والإحاطة جاهزة للمراجعة.'))}</p>
              <button className="mt-0.5 inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-[#86f4d9] hover:underline" onClick={() => setModal({kind:'brief'})}>{t(txt('Read executive briefing','اقرأ الإحاطة التنفيذية'))}<Icon name="arrow" size={15} className={arrowClass}/></button>
            </div>
            <span className="absolute end-4 top-4 hidden items-center gap-2 rounded-full border border-[#628e98] bg-[#143b49] px-2.5 py-1 text-xs font-bold text-[#b0f7e7] sm:inline-flex"><span className="size-1.5 rounded-full bg-[#57e6c3]"/>{t(txt('SYSTEMS OPERATIONAL','الأنظمة تعمل'))}</span>
          </section>
          <div className="mb-5 grid grid-cols-2 gap-3 xl:gap-4 min-[1100px]:grid-cols-4">
            {overviewMetrics.map((item,i) => <section key={item.title[0]} className={`${panel} relative overflow-hidden p-3.5 sm:p-4`}>
              <div className="flex items-center justify-between gap-2"><span className={`grid size-8 shrink-0 place-items-center rounded-lg ${item.tone}`}><Icon name={item.icon} size={16}/></span>
                <svg aria-hidden="true" className="hidden h-7 w-[65px] sm:block" viewBox="0 0 70 26" fill="none"><path d={['M2 23l10-4 8 1 9-8 8 3 9-6 8 2 13-9','M2 22l10-2 8-5 8 2 10-7 8 3 9-7 12-2','M2 21l9-5h10l9-5h11l8-3h9l9-5','M2 21l10-4 8 2 8-6 10 1 9-7 9 2 11-5'][i]} stroke={item.stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <h2 className="mt-2 text-sm font-semibold leading-snug text-muted">{t(item.title)}</h2><p className="mt-0.5 font-display text-[23px] leading-tight font-extrabold tracking-[-.04em] sm:text-[27px]" dir="auto">{item.value}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5"><span className="inline-flex items-center gap-0.5 rounded-md bg-[#e8f6f2] px-1.5 py-0.5 text-xs font-extrabold whitespace-nowrap text-teal-ink">{i < 2 && <Icon name="corner" size={11}/>}<bdi>{i === 1 && arabic ? '+3.1 نقطة' : item.trend}</bdi></span><span className="text-sm leading-tight text-muted">{t(item.note)}</span></div>
            </section>)}
          </div>
          <div className="mb-5 grid gap-4 xl:grid-cols-[minmax(0,1.72fr)_minmax(0,1fr)]">
            <Chart t={t} locale={locale} period={period}/>
            <section className={`${panel} min-w-0 px-4 pt-4 pb-1 sm:px-5`}>
              <div className="flex flex-wrap items-start justify-between gap-x-2"><div><h2 className="font-display text-[17px] font-extrabold">{t(txt('Pending approvals','الموافقات المعلقة'))}</h2><p className="mt-0.5 text-sm text-muted">{t(txt('Decisions requiring your attention','قرارات تتطلب انتباهك'))}</p></div><span className="rounded-md bg-[#fff2df] px-2 py-1 text-xs font-bold text-[#895010]">{pending} {t(txt('pending','معلقة'))}</span></div>
              <div className="mt-1.5">{pending ? requests.map((_,i) => approval[i] === 'pending' ? requestRow(i) : null) : empty}</div>
              <button className={link} onClick={() => go('approvals')}>{t(txt('View all approvals','عرض كل الموافقات'))}<Icon name="arrow" size={15} className={arrowClass}/></button>
            </section>
          </div>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.72fr)_minmax(0,1fr)]">
            <section className={`${panel} p-4 sm:px-5`}><div className="flex flex-wrap items-center justify-between gap-x-2"><div><h2 className="font-display text-[17px] font-extrabold">{t(txt('AI executive team','الفريق التنفيذي الذكي'))}</h2><p className="text-sm text-muted">{t(txt('Leadership across your organization','قيادة عبر جميع إدارات الشركة'))}</p></div><button className={link} onClick={() => go('agents')}>{t(txt('View all agents','عرض كل الوكلاء'))}<Icon name="arrow" size={15} className={arrowClass}/></button></div><div className="mt-3 grid gap-2 sm:grid-cols-2">{[0,1,2,3].map(agentCard)}</div></section>
            <section className={`${panel} p-4 sm:px-5`}><div className="flex flex-wrap items-center justify-between gap-x-2"><h2 className="font-display text-[17px] font-extrabold">{t(txt('Priority projects','المشاريع ذات الأولوية'))}</h2><button className={link} onClick={() => go('projects')}>{t(txt('View projects','عرض المشاريع'))}<Icon name="arrow" size={15} className={arrowClass}/></button></div>{projectData.slice(0,2).map((_,i) => projectRow(i))}</section>
          </div>
        </>}
        {Dept && <>
          <div className="mb-5 grid gap-3 sm:grid-cols-3">{Dept.metrics.map(([label,value,badge]) => <section key={label[0]} className={`${panel} p-4 sm:p-5`}><p className="text-sm font-bold text-muted">{t(label)}</p><p className="mt-2 font-display text-3xl font-extrabold" dir="auto">{typeof value === 'string' ? value : t(value)}</p><span className="mt-2 inline-block rounded-md bg-[#e8f6f2] px-2 py-1 text-xs font-bold text-teal-ink" dir="ltr">{badge}</span></section>)}</div>
          <div className="mb-5 grid items-start gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <section className={`${panel} min-w-0 p-4 sm:p-5`}><h2 className="mb-3 font-display text-lg font-extrabold">{t(Dept.heading)}</h2><table className="w-full text-start text-sm"><thead className="border-b border-line text-muted"><tr>{[txt('Measure','المقياس'),txt('Actual','الفعلي'),txt('Target','الهدف')].map(label => <th key={label[0]} className="px-1.5 py-3 text-start sm:px-2">{t(label)}</th>)}</tr></thead><tbody>{Dept.rows.map(([name,value,target,pct]) => <tr key={name[0]} className="border-b border-line last:border-0"><th scope="row" className="px-1.5 py-4 text-start sm:px-2">{t(name)}<div className="mt-2 h-1.5 max-w-[200px] rounded-full bg-slate-100"><div style={{width:`${pct}%`}} className="h-full rounded-full bg-[#159980]"/></div></th><td className="px-1.5 py-4 sm:px-2"><bdi>{value}</bdi></td><td className="px-1.5 py-4 text-muted sm:px-2"><bdi>{target}</bdi></td></tr>)}</tbody></table></section>
            <section className={`${panel} p-4 sm:p-5`}><h2 className="mb-3 font-display text-lg font-extrabold">{t(txt('Responsible AI executive','الوكيل التنفيذي المسؤول'))}</h2>{agentCard(Dept.agent)}<p className="mt-3 text-sm leading-relaxed text-muted">{t(txt(agents[Dept.agent][4],agents[Dept.agent][5]))}</p></section>
          </div>
          {(page === 'finance' || page === 'performance') && <Chart t={t} period={period} locale={locale}/>}
        </>}
        {page === 'agents' && <section className={`${panel} p-4 sm:p-5`}><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-extrabold">{t(txt('Executive directory','دليل الوكلاء التنفيذيين'))}</h2><span className="rounded-full bg-[#e8f6f2] px-3 py-1 text-xs font-bold text-teal-ink">{agents.length} {t(txt('online','متصل'))}</span></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{agents.map((_,i) => agentCard(i))}</div></section>}
        {page === 'projects' && <section className={`${panel} p-4 sm:p-5`}><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-lg font-extrabold">{t(txt('Project portfolio','محفظة المشاريع'))}</h2>{selectFilter([['all',txt('All projects','كل المشاريع')],['on',txt('On track','على المسار')],['attention',txt('Needs attention','بحاجة إلى متابعة')]])}</div>{projectData.map((p,i) => filter === 'all' || (filter === 'on' ? p.progress >= 60 : p.progress < 60) ? projectRow(i) : null)}</section>}
        {page === 'approvals' && <section className={`${panel} p-4 sm:p-5`}><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-lg font-extrabold">{t(txt('Decision queue','قائمة القرارات'))} <span className="ms-1 text-sm text-muted">({pending} {t(txt('pending','معلقة'))})</span></h2>{selectFilter([['all',txt('All requests','كل الطلبات')],['pending',decisions.pending],['approved',decisions.approved],['declined',decisions.declined]])}</div>{filter !== 'all' && !approval.some(s => s === filter) ? empty : requests.map((_,i) => filter === 'all' || approval[i] === filter ? requestRow(i,true) : null)}</section>}
        {page === 'tasks' && <section className={`${panel} p-4 sm:p-5`}><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-lg font-extrabold">{t(txt('Executive follow-ups','المتابعات التنفيذية'))} <span className="ms-1 text-sm text-muted">({done.length}/{initialTasks.length})</span></h2>{selectFilter([['all',txt('All tasks','كل المهام')],['open',txt('Open','مفتوحة')],['done',txt('Completed','مكتملة')]])}</div>{!initialTasks.some((_,i) => filter === 'all' || done.includes(i) === (filter === 'done')) ? empty : initialTasks.map((task,i) => (filter === 'all' || done.includes(i) === (filter === 'done')) && <label key={task.title[0]} className="flex min-h-[65px] cursor-pointer items-center gap-3 border-b border-line py-2 last:border-0 hover:bg-slate-50"><input type="checkbox" className="size-5 shrink-0 accent-[#087565]" checked={done.includes(i)} onChange={e => setDone(e.target.checked ? [...done,i] : done.filter(n => n !== i))}/><span className="min-w-0 flex-1"><span className={`block text-sm font-bold ${done.includes(i) ? 'text-muted line-through' : ''}`}>{t(task.title)}</span><span className="block text-sm text-muted">{t(txt(agents[task.owner][0],agents[task.owner][1]))} · {t(projectData[task.project].title)}</span></span><span className="shrink-0 text-sm text-muted">{date(task.date)}</span></label>)}</section>}
        <footer className="mt-5 flex flex-wrap justify-between gap-2 border-t border-line py-3 text-sm text-muted"><span>{t(txt('Executive HQ · Sample workspace','المقر التنفيذي · مساحة عمل تجريبية'))}</span><span>{t(txt('Changes apply to this session only','تنطبق التغييرات على هذه الجلسة فقط'))}</span></footer>
      </main>
    </div>
    {modal && <Dialog close={() => setModal(null)} title={
      modal.kind === 'search' ? t(txt('Search workspace','ابحث في مساحة العمل')) :
      modal.kind === 'notifications' ? t(txt('Notifications','الإشعارات')) :
      modal.kind === 'profile' ? t(txt('Executive profile','الملف التنفيذي')) :
      modal.kind === 'brief' ? t(txt('Executive briefing','الإحاطة التنفيذية')) :
      modal.kind === 'agent' ? t(txt(agents[modal.index][0],agents[modal.index][1])) :
      modal.kind === 'project' ? t(projectData[modal.index].title) :
      modal.kind === 'request' ? t(requests[modal.index].title) : ''
    }>
      {modal.kind === 'search' && <><input autoFocus aria-label={t(txt('Search pages and agents','ابحث في الصفحات والوكلاء'))} placeholder={t(txt('Search pages and agents…','ابحث في الصفحات والوكلاء…'))} value={query} onChange={e => setQuery(e.target.value)} className="mb-4 min-h-11 w-full rounded-lg border border-line px-3 text-sm"/><div className="max-h-[50vh] overflow-auto">{pages.filter(p => p.label.some(s => s.toLowerCase().includes(query.trim().toLowerCase()))).map(p => <button key={p.id} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-start text-sm font-bold hover:bg-slate-50" onClick={() => go(p.id)}><Icon name={p.icon}/>{t(p.label)}</button>)}{query.trim() && agents.map((a,i) => a.slice(0,4).some(s => String(s).toLowerCase().includes(query.trim().toLowerCase())) ? agentCard(i) : null)}{query.trim() && !pages.some(p => p.label.some(s => s.toLowerCase().includes(query.trim().toLowerCase()))) && !agents.some(a => a.slice(0,4).some(s => String(s).toLowerCase().includes(query.trim().toLowerCase()))) && empty}</div></>}
      {modal.kind === 'notifications' && (pending ? requests.map((_,i) => approval[i] === 'pending' ? requestRow(i) : null) : empty)}
      {modal.kind === 'profile' && <div className="flex items-center gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#142943] font-bold text-white">{arabic ? 'عد' : 'AD'}</span><div><p className="font-bold">{t(txt('Abdullah Darwish','عبدالله درويش'))}</p><p className="text-sm text-muted">{t(txt('Chief Executive Officer','الرئيس التنفيذي'))}</p></div></div>}
      {modal.kind === 'brief' && <div className="grid gap-4 text-sm text-muted"><p className="font-bold text-teal-ink">{date(0,true)}</p><p>{t(txt('Latest monthly revenue is ahead of forecast. Review the revenue chart to compare actual and forecast figures for each month.','تتجاوز إيرادات الشهر الأخير التوقعات. راجع المخطط لمقارنة الأرقام الفعلية والمتوقعة لكل شهر.'))}</p><p>{t(txt(`${agents.length} AI executives are online. ${pending} approvals await a decision, and ${done.length} of ${initialTasks.length} executive follow-ups are complete.`,`${agents.length} وكيلًا تنفيذيًا متصلون. هناك ${pending} موافقات تنتظر قرارًا، واكتملت ${done.length} من ${initialTasks.length} متابعات تنفيذية.`))}</p><button className={`${primary} justify-self-start`} onClick={() => go('approvals')}>{t(txt('Open decision queue','فتح قائمة القرارات'))}<Icon name="arrow" className={arrowClass}/></button></div>}
      {modal.kind === 'agent' && (() => { const a = agents[modal.index]; return <div className="grid gap-3"><p className="font-bold text-teal-ink">{t(txt(a[2],a[3]))}</p><h3 className="text-sm font-extrabold">{t(txt('Responsibilities','المسؤوليات'))}</h3><p className="text-sm leading-relaxed text-muted">{t(txt(a[4],a[5]))}</p><div className="rounded-xl bg-slate-50 p-3 text-sm"><strong>{t(txt('Briefing readiness','جاهزية الإحاطة'))}: {a[7]}%</strong><p className="mt-1 text-muted">{t(txt('Sample agent profile · Online','ملف وكيل تجريبي · متصل'))}</p></div></div> })()}
      {modal.kind === 'project' && (() => { const p = projectData[modal.index]; return <div className="grid gap-3 text-sm"><p className="font-bold text-teal-ink">{t(p.team)} · {t(p.status)}</p><p className="leading-relaxed text-muted">{t(p.detail)}</p><div className="rounded-xl bg-slate-50 p-3"><strong>{p.progress}% {t(txt('complete','مكتمل'))}</strong><p className="mt-1 text-muted">{t(txt('Target date','التاريخ المستهدف'))}: {date(p.date)}</p></div><button className={`${outline} justify-self-start`} onClick={() => go('tasks')}>{t(txt('Open task list','فتح قائمة المهام'))}</button></div> })()}
      {modal.kind === 'request' && (() => {const index = modal.index; return <div className="grid gap-4 text-sm"><div><Status status={approval[index]}/></div><p className="text-muted">{t(requests[index].detail)}</p>{approval[index] === 'pending' && <div className="flex flex-wrap gap-2">{(['approved','declined'] as const).map(state => <button key={state} className={state === 'approved' ? primary : outline} onClick={() => {setApproval(old => old.map((s,i) => i === index ? state : s)); setToast(t(txt('Decision recorded for this session','تم تسجيل القرار لهذه الجلسة'))); setModal(null)}}>{state === 'approved' ? t(txt('Approve','موافقة')) : t(txt('Decline','رفض'))}</button>)}</div>}</div>})()}
    </Dialog>}
    {toast && <div role="status" className="fixed end-4 bottom-4 z-40 flex items-center gap-2 rounded-xl bg-[#10253c] px-4 py-3 text-sm font-bold text-white shadow-xl"><Icon name="check" size={17}/>{toast}</div>}
  </>
}

function MobileNav({ close, children }: { close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} aria-label="Navigation / التنقل" onCancel={e => {e.preventDefault(); close()}} onClick={e => {if (e.target === e.currentTarget) close()}} className="fixed inset-y-0 start-0 m-0 h-dvh max-h-none w-[min(86vw,295px)] max-w-none bg-[#0c1c30] p-0 backdrop:bg-[#071627a0]">{children}</dialog>
}
