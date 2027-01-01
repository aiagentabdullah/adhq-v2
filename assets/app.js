const createClient = window.supabase?.createClient;
if (typeof createClient !== "function") { const el=document.getElementById("loginMsg"); if(el) el.textContent="تعذر تحميل مكتبة تسجيل الدخول. حدّث الصفحة وتحقق من الاتصال."; throw new Error("Supabase browser library failed to load"); }
const SUPABASE_URL = "https://ujrfygzdgeavokyiruuy.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_iTlw4aMze0fRi710eoRo-Q_MqyXpQEc";
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $ = id => document.getElementById(id);
let session=null, org=null, role="member", lang="ar", pendingMfa=null, mfaEnrollFactorId=null, cache={agents:[],tasks:[],approvals:[],projects:[],meetings:[],workforceReports:[],learning:[],studies:[]};
const T={
 ar:{signin:"مركز القيادة التنفيذي",signinSub:"سجّل الدخول بحساب الشركة للمتابعة.",security:"الأمان",securityDesc:"إدارة التحقق بخطوتين لحماية حسابك.",mfaChallengeTitle:"التحقق بخطوتين",mfaChallengeDesc:"أدخل الرمز الحالي من تطبيق المصادقة لإكمال تسجيل الدخول.",mfaCode:"رمز التحقق",mfaVerify:"تحقق وتابع",mfaCancel:"إلغاء وتسجيل الخروج",mfaTitle:"التحقق بخطوتين (Authenticator)",mfaExplain:"يبقى بريدك الإلكتروني وكلمة المرور كما هما. أضف رمزاً متغيراً من تطبيق مصادقة مثل Google Authenticator أو Microsoft Authenticator.",mfaEnroll:"إعداد تطبيق المصادقة",mfaAddBackup:"إضافة تطبيق مصادقة احتياطي",mfaScan:"امسح رمز QR بتطبيق المصادقة أو أدخل المفتاح يدوياً. لا تشارك المفتاح مع أي شخص.",mfaManualKey:"المفتاح اليدوي",mfaConfirm:"تأكيد وتفعيل",securityNotesTitle:"ملاحظات استعادة الوصول",securityNote1:"احتفظ بإمكانية الوصول إلى تطبيق المصادقة وجهاز احتياطي.",securityNote2:"لا تحذف عامل المصادقة قبل التأكد من وجود عامل بديل يعمل.",securityNote3:"لن نغيّر بريدك أو كلمة مرورك ضمن هذا التحديث.",mfaEnabled:"مفعّل",mfaNotEnabled:"غير مفعّل",mfaSetupStarted:"امسح رمز QR ثم أدخل الرمز المكوّن من 6 أرقام.",mfaSetupSuccess:"تم تفعيل التحقق بخطوتين لهذا الحساب.",mfaStatusLoading:"جارٍ فحص حالة الحماية…",mfaFactorLabel:"تطبيق مصادقة مسجل",mfaNoFactors:"لا يوجد تطبيق مصادقة مسجل حالياً.",mfaEnrollError:"تعذر إعداد التحقق بخطوتين: ",mfaVerifyError:"تعذر التحقق من الرمز: ",mfaAlreadyEnrolled:"يوجد تطبيق مصادقة مسجل بالفعل.",mfaLoginError:"تعذر بدء التحقق الإضافي. أعد المحاولة أو تواصل مع مسؤول النظام." ,email:"البريد الإلكتروني",password:"كلمة المرور",signIn:"تسجيل الدخول",signOut:"تسجيل الخروج",overview:"نظرة عامة",agents:"وكلاء الذكاء",tasks:"المهام",approvals:"الموافقات",meetings:"الاجتماعات",projects:"المشاريع",workspace:"EXECUTIVE WORKSPACE",connected:"متصل بقاعدة البيانات",refresh:"تحديث",overviewLabel:"COMPANY PERFORMANCE",welcome:"مرحباً بك في مركز القيادة",welcomeSub:"صورة تشغيلية مباشرة من مساحة عمل شركتك.",enabledAgents:"وكلاء مفعّلون",agentsCount:"من قاعدة البيانات",activeTasks:"مهام نشطة",inProgress:"قيد التنفيذ",pendingApprovals:"موافقات معلّقة",awaitingReview:"تنتظر المراجعة",registered:"مسجلة",recentTasks:"أحدث المهام",leadership:"فريق القيادة الذكي",viewAll:"عرض الكل",agentsDesc:"الوكلاء المسجلون وحالة تفعيلهم.",tasksDesc:"إنشاء المهام ومتابعة حالتها.",approvalsDesc:"الإجراءات التي تتطلب مراجعة بشرية.",meetingsDesc:"سجل اجتماعات الشركة ومحاضرها.",projectsDesc:"المشاريع المسجلة في مساحة العمل.",currencyNav:"المحول الداخلي",ratelynNav:"Ratelyn FX",archivisionNav:"ArchiVision AI",projectStudiesNav:"دراسات الجدوى",currencyNav:"تحويل العملات",currencyTitle:"تحويل العملات العالمية",currencySubtitle:"حوّل بين العملات العالمية باستخدام أسعار مرجعية محدثة من مصادر البنوك المركزية.",currencyEyebrow:"CURRENCY CONVERTER",currencyCardTitle:"تحويل العملات",currencyRefresh:"تحديث السعر",currencyAmount:"المبلغ",currencyFrom:"من العملة",currencyTo:"إلى العملة",currencySearchPlaceholder:"ابحث باسم العملة أو رمزها…",currencyNoMatch:"لا توجد عملات مطابقة.",currencyResult:"المبلغ بعد التحويل",currencyWaiting:"بانتظار جلب السعر",currencyDisclaimerTitle:"ملاحظة مهمة",currencyDisclaimer:"الأسعار مرجعية وليست أسعار شراء أو بيع ملزمة لدى البنوك أو شركات الصرافة. قد تختلف الأسعار الفعلية بسبب الهامش والرسوم، كما أن تحديث بعض العملات يعتمد على أيام عمل ومواعيد نشر مصادرها.",currencySourceLabel:"المصدر",currencyLoading:"جارٍ تحديث أسعار العملات…",currencyLoadError:"تعذر جلب السعر حالياً. حاول التحديث بعد قليل.",currencyInvalidAmount:"أدخل مبلغاً صحيحاً أكبر من صفر.",currencySamePair:"اختر عملتين مختلفتين.",currencyRateLabel:"سعر الصرف",currencyLastUpdated:"تاريخ السعر المرجعي",newTask:"+ مهمة جديدة",newMeeting:"+ اجتماع جديد",footer:"مساحة عمل آمنة. الإجراءات الحساسة تتطلب موافقة بشرية.",createTask:"إنشاء مهمة",taskTitle:"عنوان المهمة",description:"الوصف",priority:"الأولوية",cancel:"إلغاء",save:"حفظ",createMeeting:"إنشاء اجتماع",meetingTitle:"عنوان الاجتماع",agenda:"جدول الأعمال",loading:"جارٍ التحميل…",noData:"لا توجد بيانات لعرضها.",status:"الحالة",created:"تاريخ الإنشاء",agent:"الوكيل",task:"المهمة",action:"الإجراء",typeTitle:"النوع",signinError:"تعذّر تسجيل الدخول. تحقق من البيانات وحالة الحساب.",noOrg:"تم تسجيل الدخول لكن لم يتم العثور على عضوية شركة لهذا الحساب.",loadError:"تعذر تحميل بعض البيانات. تحقق من سياسات الوصول.",ceoRunTitle:"مكتب CEO · تشغيل الوكلاء",ceoRunDesc:"اكتب المهمة وسيحللها CEO ويوزعها على المختصين المعتمدين.",agentTaskPlaceholder:"اكتب المهمة التي تريد من فريق الوكلاء إنجازها...",runAgents:"تشغيل CEO والوكلاء",runningAgents:"جاري تشغيل CEO والوكلاء...",approvalCreated:"تم إرسال الطلب للموافقة. لم ينفذ أي إجراء حساس.",saved:"تم الحفظ.",failed:"تعذر الحفظ: ",online:"مفعّل",offline:"غير مفعّل",connectionOk:"متصل بقاعدة البيانات",connectionIssue:"تعذّر تحميل البيانات",pending:"معلّق",completed:"مكتمل",running:"قيد التنفيذ",scheduled:"مجدول",owner:"مالك",admin:"مدير",member:"عضو",viewer:"مشاهد",meetingSummary:"الملخص التنفيذي",generateSummary:"إنشاء ملخص بالذكاء الاصطناعي",generatingSummary:"جارٍ إعداد الملخص...",summarySaved:"تم إنشاء الملخص وحفظه.",summaryFailed:"تعذر إنشاء الملخص: ",decisions:"القرارات",actionItems:"مهام المتابعة",transcript:"نص الاجتماع",viewMeeting:"عرض التفاصيل",summaryReady:"ملخص جاهز",noSummary:"لم يتم إنشاء ملخص لهذا الاجتماع بعد.",noTranscript:"لا يوجد نص اجتماع كافٍ لإنشاء ملخص.",summaryPermission:"إنشاء الملخص متاح للمالك أو المدير فقط.",workforce:"تطوير القوى العاملة",workforceDesc:"مراجعة أداء الوكلاء والمهارات المقترحة والتقارير اليومية.",skillLabTitle:"مختبر مهارات الوكلاء · مستوحى من Hermes",skillLabDesc:"يحوّل الخبرات المعقدة المثبتة إلى أدلة عمل قابلة لإعادة الاستخدام. كل مهارة تمر بالمراجعة البشرية قبل أن تدخل تعليمات الوكيل.",skillStageObserve:"رصد الخبرة",skillStageDraft:"صياغة دليل",skillStageReview:"مراجعتك",skillStageLearn:"تعلم الوكيل",generateWorkforce:"إنشاء تقرير الآن",generatingWorkforce:"جارٍ تحليل أداء القوى العاملة...",workforceSaved:"تم إنشاء التقرير وحفظه.",workforceFailed:"تعذر إنشاء التقرير: ",reviewedRuns:"التشغيلات المراجعة",last24h:"آخر 24 ساعة",skillsProposed:"مهارات مقترحة",pendingReview:"بانتظار اعتمادك",skillsApproved:"مهارات معتمدة",activeLearning:"تغذي تعليمات الوكلاء",agentsReviewed:"الوكلاء المشمولون",enabledWorkforce:"من القوى العاملة المفعّلة",latestExecutiveReport:"آخر تقرير تنفيذي",noWorkforceReport:"لا يوجد تقرير بعد. أنشئ التقرير الأول لبدء دورة التطوير.",learningRegister:"سجل المهارات والتطوير",reportArchive:"أرشيف التقارير اليومية",learningNote:"المهارات المقترحة لا تُطبّق تلقائياً. عند اعتمادها، تُضاف كمعرفة تشغيلية مساعدة في تشغيلات الوكيل التالية، ولا تغيّر نموذج الذكاء أو صلاحياته.",achievements:"الإنجازات",improvements:"ملاحظات التحسن",risks:"المخاطر",recommendations:"توصيات CEO",proposed:"مقترحة",approved:"معتمدة",rejected:"مرفوضة",approveLearning:"اعتماد",rejectLearning:"رفض",learningEvidence:"الدليل",recommendedAction:"دليل تطبيق المهارة",confidence:"الثقة",noLearning:"لا توجد مهارات مقترحة حتى الآن.",noReports:"لا توجد تقارير محفوظة.",reviewSaved:"تم تسجيل قرارك.",reportDate:"تاريخ التقرير",skills:"المهارات",runs:"تشغيلات",viewReport:"عرض التقرير",workforceAccess:"لوحة التطوير متاحة للمالك والمدير فقط.",voiceStart:"اجتماع صوتي مباشر",voiceReady:"جاهز للاتصال",voiceTranscriptPlaceholder:"سيظهر الحوار هنا أثناء الاجتماع.",muteMic:"كتم المايك",unmuteMic:"تشغيل المايك",endVoiceMeeting:"إنهاء الاجتماع وحفظ المحضر",voiceNote:"ينتقل الصوت مباشرة إلى Gemini عبر اتصال آمن برمز مؤقت. لا تُنفّذ إجراءات حساسة من خلال الاجتماع.",voicePreparing:"جارٍ تجهيز الاتصال...",voiceTokenError:"تعذر إصدار رمز الصوت",voiceConnectTimeout:"انتهت مهلة الاتصال",voiceConnectError:"تعذر الاتصال بخدمة Gemini Live",voiceSetupRejected:"رفض Gemini إعداد الجلسة",voiceDisconnected:"انقطع الاتصال",voiceConnected:"متصل. تحدث الآن، ويمكنك مقاطعة CEO.",voiceAccess:"يلزم دور المالك أو المدير",micUnsupported:"المتصفح لا يدعم المايكروفون",voiceStarting:"بدء الاتصال...",voiceSaveError:"تعذر حفظ محضر الاجتماع: ",voiceFailed:"تعذر بدء الاجتماع",voiceSaved:"تم حفظ محضر الاجتماع",micMuted:"الميكروفون مكتوم",you:"أنت",ceoVoice:"CEO / فريق القيادة",voiceMeetingDefault:"اجتماع القيادة الصوتي",skipContent:"تجاوز إلى المحتوى الرئيسي",worldNav:"عالم الشركة ثلاثي الأبعاد",ceoAnalyticsTitle:"لوحة الأداء التنفيذي",ceoAnalyticsSub:"مؤشرات ورسوم مبنية على بيانات مساحة العمل المحمّلة، دون بيانات تجريبية.",ceoAnalyticsMeta:"بيانات مساحة العمل",ceoKpiCompletedLabel:"مهام مكتملة",ceoKpiBlockedLabel:"مهام متعثرة",ceoKpiProjectsLabel:"مشاريع غير مكتملة",ceoKpiMeetingsLabel:"الاجتماعات المسجلة",ceoDataNote:"الرسوم تعكس السجلات التي سمحت صلاحيات الحساب بتحميلها. لا تُنشأ أرقام افتراضية.",quickActionsTitle:"مركز الإجراءات السريعة",quickActionsIntro:"ابدأ من هنا دون التنقل بين الأقسام.",homeVoiceTitle:"اجتماع CEO صوتي",homeVoiceSub:"ابدأ اجتماع قيادة مباشر",homeTaskTitle:"إنشاء مهمة",homeTaskSub:"حوّل الفكرة إلى مهمة",homeAgentsTitle:"تشغيل فريق الوكلاء",homeAgentsSub:"وزّع التحليل على المختصين",opsPulse:"نبض التشغيل",fromSystemData:"من بيانات النظام",createProject:"إنشاء مشروع",projectName:"اسم المشروع",projectDescription:"الوصف",projectStatus:"الحالة",activeStatus:"نشط",onHoldStatus:"معلّق",projectCompletedStatus:"مكتمل",saveProject:"حفظ المشروع",launchProjectStudy:"إطلاق دراسة مشروع",studyDescription:"سيبحث فريق الوكلاء في السوق السعودي ويجهز دراسة مستقلة قابلة للحفظ.",studyPrivacyNote:"تنبيه الخصوصية والتكلفة: عند بدء الدراسة، يُرسل وصف المشروع والمدينة والميزانية والملاحظات التي تدخلها إلى Google Gemini وGoogle Search لإجراء البحث والتحليل. لا تُدخل أسراراً أو بيانات شخصية. البحث له حصة مجانية محدودة، وقد تُحسب تكلفة رموز Gemini حسب حسابك.",studyLinkProject:"ربط بمشروع مسجل (اختياري)",standaloneStudy:"دراسة مستقلة غير مرتبطة",studyTitle:"اسم المشروع",studyExample:"مثال: مغسلة ملابس متكاملة",businessType:"نوع النشاط",businessTypeExample:"مغسلة ملابس / متجر إلكتروني / مصنع...",city:"المدينة",studyBudget:"الميزانية المتاحة (ريال، اختياري)",budgetExample:"مثال: 250000",targetCustomers:"العملاء المستهدفون (اختياري)",targetCustomersExample:"أفراد، عائلات، شركات...",businessModel:"نموذج العمل أو التميز المطلوب (اختياري)",constraints:"قيود أو ملاحظات إضافية (اختياري)",startResearch:"ابدأ البحث والتحليل",studyStarting:"جارٍ البحث والتحليل...",studyStartedMessage:"بدأ فريق السوق والتشغيل والمالية البحث والتحليل. قد يستغرق إعداد الدراسة بعض الوقت.",studyMissingId:"لم يتم استلام رقم الدراسة",studyFailed:"تعذر إنشاء الدراسة: ",unknownError:"خطأ غير معروف",voiceClosed:"أغلق Gemini الاتصال قبل اكتمال الإعداد",voiceNoTranscript:"لم يتم التقاط نص الاجتماع.",voiceStartError:"تعذر بدء الاجتماع: ",voiceUnknownError:"خطأ غير معروف",taskSearchPlaceholder:"ابحث في عنوان المهمة أو وصفها...",allStatuses:"كل الحالات",in_progress:"قيد التنفيذ",blocked:"متعثر",normal:"عادية",high:"عالية",urgent:"عاجلة",low:"منخفضة",showingTasks:"عرض {count} من {total} مهمة",noTaskMatch:"لا توجد مهام تطابق البحث أو الحالة المحددة.",noTaskDescription:"لا يوجد وصف مسجل لهذه المهمة.",studyInProgress:"قيد الدراسة",underReview:"قيد المراجعة",studyPartial:"الدراسة مكتملة جزئياً",approvedForExecution:"معتمد للتنفيذ",projectInProgress:"قيد التنفيذ",projectExecuted:"تم التنفيذ",projectColumn:"المشروع",projectDetails:"تفاصيل المشروع",currentStatus:"الحالة الحالية",updateStatus:"تحديث الحالة",viewDetails:"عرض التفاصيل",noProjectDescription:"لا يوجد وصف مسجل لهذا المشروع.",projectNumber:"رقم المشروع",readOnly:"عرض فقط",changeProjectStatus:"تغيير حالة",projectUnknownStatus:"حالة غير محددة",confirmProjectCompleted:"هل تؤكد أن تنفيذ المشروع اكتمل فعلياً؟",confirmProjectApproved:"هل تعتمد انتقال المشروع إلى مرحلة التنفيذ؟",confirmProjectStatus:"تأكيد تحديث حالة المشروع إلى: {status}؟",projectUpdateError:"تعذر تحديث حالة المشروع: ",projectNoRowsUpdated:"لم يتم تحديث أي سجل",approveRequest:"اعتماد الطلب",rejectRequest:"رفض الطلب",approvalConfirm:"{action}؟ هذا يسجل قرار المراجعة فقط ولا ينفذ أي إجراء خارجي.",decisionNotesPrompt:"ملاحظات القرار (اختياري):",approvalSaveError:"تعذر حفظ قرار المراجعة: ",approvalSaved:"تم تسجيل قرار المراجعة. لم يتم تنفيذ أي إجراء خارجي.",cancelled:"ملغى",voiceMeetingType:"اجتماع صوتي",generalMeetingType:"اجتماع عام",sensitiveActionReview:"مراجعة إجراء حساس"},
 en:{ceoRunTitle:"CEO Office · Run AI team",ceoRunDesc:"Describe the task. The CEO will analyze it and delegate to authorized specialists.",agentTaskPlaceholder:"Describe the task for your AI team...",runAgents:"Run CEO & agents",runningAgents:"CEO and agents are working...",approvalCreated:"Approval request created. No sensitive action was executed.",signin:"Executive Command Center",signinSub:"Sign in with your company account to continue.",security:"Security",securityDesc:"Manage two-step verification for your account.",mfaChallengeTitle:"Two-step verification",mfaChallengeDesc:"Enter the current code from your authenticator app to finish signing in.",mfaCode:"Verification code",mfaVerify:"Verify and continue",mfaCancel:"Cancel and sign out",mfaTitle:"Two-step verification (Authenticator)",mfaExplain:"Your email and password remain unchanged. Add a rotating code from an authenticator app such as Google Authenticator or Microsoft Authenticator.",mfaEnroll:"Set up authenticator app",mfaAddBackup:"Add backup authenticator",mfaScan:"Scan this QR code with your authenticator app or enter the key manually. Never share the key.",mfaManualKey:"Manual setup key",mfaConfirm:"Confirm and enable",securityNotesTitle:"Account recovery notes",securityNote1:"Keep access to your authenticator app and a backup device.",securityNote2:"Do not remove an authenticator until a working backup factor is available.",securityNote3:"Your email and password will not be changed by this update.",mfaEnabled:"Enabled",mfaNotEnabled:"Not enabled",mfaSetupStarted:"Scan the QR code, then enter the 6-digit code.",mfaSetupSuccess:"Two-step verification is now enabled for this account.",mfaStatusLoading:"Checking protection status…",mfaFactorLabel:"Registered authenticator",mfaNoFactors:"No authenticator is registered yet.",mfaEnrollError:"Could not set up two-step verification: ",mfaVerifyError:"Could not verify the code: ",mfaAlreadyEnrolled:"An authenticator is already registered.",mfaLoginError:"Could not start additional verification. Try again or contact the system administrator.",email:"Email address",password:"Password",signIn:"Sign in",signOut:"Sign out",overview:"Overview",agents:"AI Agents",tasks:"Tasks",approvals:"Approvals",meetings:"Meetings",projects:"Projects",workspace:"EXECUTIVE WORKSPACE",connected:"Database connected",refresh:"Refresh",overviewLabel:"COMPANY PERFORMANCE",welcome:"Welcome to your command center",welcomeSub:"Live operational view of your company workspace.",enabledAgents:"Enabled agents",agentsCount:"From database",activeTasks:"Active tasks",inProgress:"In progress",pendingApprovals:"Pending approvals",awaitingReview:"Awaiting review",registered:"Registered",recentTasks:"Recent tasks",leadership:"AI Leadership Team",viewAll:"View all",agentsDesc:"Registered agents and activation status.",tasksDesc:"Create and track company tasks.",approvalsDesc:"Actions requiring human review.",meetingsDesc:"Company meetings and minutes.",projectsDesc:"Projects registered in this workspace.",currencyNav:"HQ currency tool",ratelynNav:"Ratelyn FX",archivisionNav:"ArchiVision AI",projectStudiesNav:"Project feasibility studies",currencyNav:"Currency conversion",currencyTitle:"Global Currency Conversion",currencySubtitle:"Convert between world currencies using updated reference rates from central-bank sources.",currencyEyebrow:"CURRENCY CONVERTER",currencyCardTitle:"Currency conversion",currencyRefresh:"Refresh rate",currencyAmount:"Amount",currencyFrom:"From currency",currencyTo:"To currency",currencySearchPlaceholder:"Search currency name or code…",currencyNoMatch:"No matching currencies.",currencyResult:"Converted amount",currencyWaiting:"Waiting for exchange rate",currencyDisclaimerTitle:"Important note",currencyDisclaimer:"Rates are reference rates, not binding bank or exchange-office buy/sell quotes. Actual rates may differ due to spreads and fees. Some currencies update according to their source publication schedules and business days.",currencySourceLabel:"Source",currencyLoading:"Refreshing currency rates…",currencyLoadError:"Unable to retrieve this rate right now. Please try again shortly.",currencyInvalidAmount:"Enter a valid amount greater than zero.",currencySamePair:"Choose two different currencies.",currencyRateLabel:"Exchange rate",currencyLastUpdated:"Reference rate date",newTask:"+ New task",newMeeting:"+ New meeting",footer:"Secure workspace. Sensitive actions require human approval.",createTask:"Create task",taskTitle:"Task title",description:"Description",priority:"Priority",cancel:"Cancel",save:"Save",createMeeting:"Create meeting",meetingTitle:"Meeting title",agenda:"Agenda",loading:"Loading…",noData:"No data to display.",status:"Status",created:"Created",agent:"Agent",task:"Task",action:"Action",typeTitle:"Type",signinError:"Sign in failed. Check your credentials and account status.",noOrg:"Signed in, but no company membership was found for this account.",loadError:"Some data could not be loaded. Check access policies.",saved:"Saved.",failed:"Save failed: ",online:"Enabled",offline:"Disabled",connectionOk:"Database connected",connectionIssue:"Data loading issue",pending:"Pending",completed:"Completed",running:"In progress",scheduled:"Scheduled",owner:"Owner",admin:"Admin",member:"Member",viewer:"Viewer",meetingSummary:"Executive summary",generateSummary:"Generate AI summary",generatingSummary:"Generating summary...",summarySaved:"Summary generated and saved.",summaryFailed:"Could not generate summary: ",decisions:"Decisions",actionItems:"Action items",transcript:"Meeting transcript",viewMeeting:"View details",summaryReady:"Summary ready",noSummary:"No summary has been generated for this meeting yet.",noTranscript:"There is not enough meeting transcript to summarize.",summaryPermission:"Summary generation is available to owners and admins only.",workforce:"Workforce Development",workforceDesc:"Review agent performance, proposed skills, and daily executive reports.",skillLabTitle:"Agent Skill Lab · Hermes-inspired",skillLabDesc:"Turns proven complex-task experience into reusable playbooks. Every skill requires human review before it enters an agent’s guidance.",skillStageObserve:"Observe experience",skillStageDraft:"Draft playbook",skillStageReview:"Human review",skillStageLearn:"Agent learning",generateWorkforce:"Generate report now",generatingWorkforce:"Analyzing workforce performance...",workforceSaved:"Report generated and saved.",workforceFailed:"Could not generate report: ",reviewedRuns:"Runs reviewed",last24h:"Last 24 hours",skillsProposed:"Proposed skills",pendingReview:"Awaiting your approval",skillsApproved:"Approved skills",activeLearning:"Feeds agent instructions",agentsReviewed:"Agents reviewed",enabledWorkforce:"Enabled workforce",latestExecutiveReport:"Latest executive report",noWorkforceReport:"No report yet. Generate the first report to start the development cycle.",learningRegister:"Skills & development register",reportArchive:"Daily report archive",learningNote:"Proposed skills are not applied automatically. Once approved, they are added as supporting operational knowledge to future agent runs. They do not change the AI model or its permissions.",achievements:"Achievements",improvements:"Improvement observations",risks:"Risks",recommendations:"CEO recommendations",proposed:"Proposed",approved:"Approved",rejected:"Rejected",approveLearning:"Approve",rejectLearning:"Reject",learningEvidence:"Evidence",recommendedAction:"Skill playbook",confidence:"Confidence",noLearning:"No proposed skills yet.",noReports:"No saved reports.",reviewSaved:"Your decision has been recorded.",reportDate:"Report date",skills:"Skills",runs:"Runs",viewReport:"View report",workforceAccess:"The development dashboard is available to owners and admins only.",voiceStart:"Live voice meeting",voiceReady:"Ready to connect",voiceTranscriptPlaceholder:"The conversation will appear here during the meeting.",muteMic:"Mute microphone",unmuteMic:"Unmute microphone",endVoiceMeeting:"End meeting and save minutes",voiceNote:"Audio streams directly to Gemini through a secure temporary token. Sensitive actions cannot be executed through a meeting.",voicePreparing:"Preparing secure connection...",voiceTokenError:"Could not issue the voice token",voiceConnectTimeout:"Connection timed out",voiceConnectError:"Could not connect to Gemini Live",voiceSetupRejected:"Gemini rejected the session setup",voiceDisconnected:"Connection lost",voiceConnected:"Connected. Speak now, or interrupt the CEO.",voiceAccess:"Owner or admin access is required",micUnsupported:"This browser does not support microphone access",voiceStarting:"Connecting...",voiceSaveError:"Could not save meeting minutes: ",voiceFailed:"Could not start the meeting",voiceSaved:"Meeting minutes saved",micMuted:"Microphone muted",you:"You",ceoVoice:"CEO / Leadership Team",voiceMeetingDefault:"Leadership voice meeting",skipContent:"Skip to main content",worldNav:"3D company world",ceoAnalyticsTitle:"Executive performance",ceoAnalyticsSub:"Metrics and charts based on loaded workspace records, without sample data.",ceoAnalyticsMeta:"Workspace data",ceoKpiCompletedLabel:"Completed tasks",ceoKpiBlockedLabel:"Blocked tasks",ceoKpiProjectsLabel:"Incomplete projects",ceoKpiMeetingsLabel:"Recorded meetings",ceoDataNote:"Charts reflect records available to this account. No placeholder figures are generated.",quickActionsTitle:"Quick actions",quickActionsIntro:"Start here without navigating between sections.",homeVoiceTitle:"CEO voice meeting",homeVoiceSub:"Start a live leadership meeting",homeTaskTitle:"Create a task",homeTaskSub:"Turn an idea into a task",homeAgentsTitle:"Run AI leadership team",homeAgentsSub:"Delegate analysis to specialists",opsPulse:"Operations pulse",fromSystemData:"Live system data",createProject:"Create project",projectName:"Project name",projectDescription:"Description",projectStatus:"Status",activeStatus:"Active",onHoldStatus:"On hold",projectCompletedStatus:"Completed",saveProject:"Save project",launchProjectStudy:"Launch project study",studyDescription:"The AI team will research the Saudi market and prepare a standalone study you can save.",studyPrivacyNote:"Privacy and cost notice: when you start the study, the project description, city, budget, and notes you enter are sent to Google Gemini and Google Search for research and analysis. Do not enter secrets or personal data. Search has a limited free quota, and Gemini token charges may apply depending on your account.",studyLinkProject:"Link to a registered project (optional)",standaloneStudy:"Standalone study",studyTitle:"Project name",studyExample:"Example: Full-service laundry",businessType:"Business type",businessTypeExample:"Laundry / online store / factory...",city:"City",studyBudget:"Available budget (SAR, optional)",budgetExample:"Example: 250000",targetCustomers:"Target customers (optional)",targetCustomersExample:"Individuals, families, companies...",businessModel:"Business model or differentiation (optional)",constraints:"Additional constraints or notes (optional)",startResearch:"Start research and analysis",studyStarting:"Research and analysis in progress...",studyStartedMessage:"The market, operations, and finance teams have started the research. Preparing the study may take a little while.",studyMissingId:"The study ID was not returned",studyFailed:"Could not create the study: ",unknownError:"Unknown error",voiceClosed:"Gemini closed the connection before setup completed",voiceNoTranscript:"No meeting transcript was captured.",voiceStartError:"Could not start the meeting: ",voiceUnknownError:"Unknown error",taskSearchPlaceholder:"Search task title or description...",allStatuses:"All statuses",in_progress:"In progress",blocked:"Blocked",normal:"Normal",high:"High",urgent:"Urgent",low:"Low",showingTasks:"Showing {count} of {total} tasks",noTaskMatch:"No tasks match the search or selected status.",noTaskDescription:"No description has been recorded for this task.",studyInProgress:"Under study",underReview:"Under review",studyPartial:"Partially completed",approvedForExecution:"Approved for execution",projectInProgress:"In progress",projectExecuted:"Executed",projectColumn:"Project",projectDetails:"Project details",currentStatus:"Current status",updateStatus:"Update status",viewDetails:"View details",noProjectDescription:"No description has been recorded for this project.",projectNumber:"Project ID",readOnly:"Read only",changeProjectStatus:"Change status",projectUnknownStatus:"Unknown status",confirmProjectCompleted:"Confirm that this project has actually been completed?",confirmProjectApproved:"Approve moving this project into execution?",confirmProjectStatus:"Confirm changing the project status to: {status}?",projectUpdateError:"Could not update project status: ",projectNoRowsUpdated:"No record was updated",approveRequest:"Approve request",rejectRequest:"Reject request",approvalConfirm:"{action}? This records the review decision only and does not execute any external action.",decisionNotesPrompt:"Decision notes (optional):",approvalSaveError:"Could not save the review decision: ",approvalSaved:"The review decision was recorded. No external action was executed.",cancelled:"Cancelled",voiceMeetingType:"Voice meeting",generalMeetingType:"General meeting",sensitiveActionReview:"Sensitive action review"}
};
function tr(k){return T[lang][k]||k}
const PROJECT_STATUS_KEYS=Object.freeze({active:"activeStatus",study_in_progress:"studyInProgress",under_review:"underReview",study_partial:"studyPartial",approved_for_execution:"approvedForExecution",in_progress:"projectInProgress",completed:"projectExecuted",on_hold:"onHoldStatus"});
function projectStatusLabel(status){return tr(PROJECT_STATUS_KEYS[status]||"projectUnknownStatus")}
function applyLang(){document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const k=el.dataset.i18nPlaceholder;const value=T[lang][k];if(value)el.placeholder=value});document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(T[lang][k])el.textContent=tr(k)});$("langBtn").textContent=lang==="ar"?"EN":"عربي";$("pageTitle").textContent=tr(document.querySelector(".nav-item.active")?.dataset.page||"overview")}
function msg(el,text,ok=false){el.textContent=text;el.style.color=ok?"#5bd6b0":"#ff9b9b"}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function safeHttpUrl(value){try{const url=new URL(String(value??""));return url.protocol==="https:"?url.href:""}catch{return ""}}
function date(s){try{return new Date(s).toLocaleDateString(lang==="ar"?"ar-SA":"en-US")}catch{return "—"}}
function empty(){return `<div class="empty-state">${tr("noData")}</div>`}
function linkifyEvidence(value){
 const parts=String(value||"").split(/(https:\/\/[^\s|]+)/g);
 return parts.map(part=>{
  if(!part.startsWith("https://"))return esc(part);
  const url=part.replace(/[),.;]+$/,"");
  const tail=part.slice(url.length);
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>${esc(tail)}`;
 }).join("");
}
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
  ["projects",db.from("projects").select("id,name,description,status,created_at").eq("organization_id",org.id).order("created_at",{ascending:false})],
  ["meetings",db.from("meetings").select("id,title,meeting_type,status,created_at,agenda,minutes,decisions,action_items,ended_at").eq("organization_id",org.id).order("created_at",{ascending:false}).limit(100)]
 ];
 let failed=false;
 for(const [key,q] of queries){const {data,error}=await q;if(error){console.warn(key,error.message);cache[key]=[];failed=true}else cache[key]=data||[]}
 if(["owner","admin"].includes(role)){
  const [reports,learning]=await Promise.all([
   db.from("workforce_daily_reports").select("id,report_date,title,content,metrics,status,created_at").eq("organization_id",org.id).order("report_date",{ascending:false}).limit(30),
   db.from("agent_learning").select("id,agent_id,report_date,skill_name,skill_category,learning_type,evidence,recommended_action,confidence,status,created_at,ai_agents(name,agent_role)").eq("organization_id",org.id).order("created_at",{ascending:false}).limit(100)
  ]);
  if(reports.error||learning.error){console.warn("workforce data",reports.error?.message,learning.error?.message);cache.workforceReports=[];cache.learning=[];failed=true}
  else{cache.workforceReports=reports.data||[];cache.learning=learning.data||[]}
 }else{cache.workforceReports=[];cache.learning=[]}
 if(["owner","admin"].includes(role)){
  const {data:studyResponse,error:studyError}=await db.functions.invoke("hq-project-study",{body:{action:"list"}});
  if(studyError){console.warn("project studies",studyError.message);cache.studies=[];failed=true}
  else cache.studies=studyResponse?.studies||[];
 }else cache.studies=[];
 if(failed)showNotice(tr("loadError"));
 const live=document.querySelector(".live-dot");if(live)live.textContent=tr(failed?"connectionIssue":"connectionOk");
 render();
}
function render(){
 $("statAgents").textContent=cache.agents.filter(a=>a.enabled).length;
 $("statTasks").textContent=cache.tasks.filter(t=>t.status==="in_progress").length;
 $("statApprovals").textContent=cache.approvals.filter(a=>a.status==="pending").length;
 $("statProjects").textContent=cache.projects.length;
 const statuses=[["قيد التنفيذ","in_progress"],["مكتملة","completed"],["معلّقة","blocked"],["جديدة","pending"]];
 const total=cache.tasks.length||0;
 $("homeTaskBreakdown").innerHTML=total?statuses.map(([label,key])=>{const count=cache.tasks.filter(t=>t.status===key).length;const pct=Math.round(count/total*100);return `<div class="break-row"><div><span>${label}</span><b>${count}</b></div><div class="break-track"><i style="width:${pct}%"></i></div></div>`}).join(""):`<div class="empty-state">لا توجد مهام مسجلة حتى الآن.</div>`;
 $("today").textContent=new Date().toLocaleDateString(lang==="ar"?"ar-SA":"en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
 $("recentTasks").innerHTML=cache.tasks.slice(0,5).map(t=>`<div class="row"><div><b>${esc(t.title)}</b><small>${date(t.created_at)} · ${esc(t.priority||"normal")}</small></div><span class="badge">${esc(tr(t.status)||t.status)}</span></div>`).join("")||empty();
 $("leadership").innerHTML=cache.agents.filter(a=>/CEO|CFO|COO|CTO|CHRO|CMO/i.test(a.agent_role+" "+a.name)).slice(0,6).map(a=>`<div class="row"><div><b>${esc(a.name)}</b><small>${esc(a.agent_role)}</small></div><span class="badge ${a.enabled?"":"off"}">${a.enabled?tr("online"):tr("offline")}</span></div>`).join("")||empty();
 $("agentsList").innerHTML=cache.agents.map(a=>`<article class="agent-card"><h3>${esc(a.name)}</h3><p>${esc(a.agent_role||"AI Agent")}</p><span class="badge ${a.enabled?"":"off"}">${a.enabled?tr("online"):tr("offline")}</span></article>`).join("")||empty();
 renderTasksList();
 $("approvalsList").innerHTML=cache.approvals.length?`<div class="approval-records">${cache.approvals.map(a=>`<article class="approval-record"><div class="approval-info"><b>${esc(tr(a.action_type)||a.action_type)}</b><p>${esc(a.description)}</p><small>${date(a.created_at)} · ${esc(tr(a.status)||a.status)}</small></div><div class="approval-actions"><span class="badge ${a.status==="pending"?"off":""}">${esc(tr(a.status)||a.status)}</span>${a.status==="pending"&&["owner","admin"].includes(role)?`<button class="primary approval-decision" data-approval-id="${esc(a.id)}" data-decision="approved">${tr("approveRequest")}</button><button class="ghost approval-decision" data-approval-id="${esc(a.id)}" data-decision="rejected">${tr("rejectRequest")}</button>`:""}</div></article>`).join("")}</div>`:empty();
 $("meetingsList").innerHTML=cache.meetings.length?`<div class="meeting-records">${cache.meetings.map(m=>{const parsed=parseMeetingMinutes(m.minutes);return `<article class="meeting-record"><div class="meeting-record-main"><b>${esc(m.title)}</b><small>${esc(tr(m.meeting_type==="voice"?"voiceMeetingType":"generalMeetingType")||m.meeting_type||"general")} · ${date(m.created_at)} · ${esc(tr(m.status)||m.status)}</small>${m.agenda?`<p class="meeting-agenda-preview">${esc(m.agenda)}</p>`:""}${parsed.summary?`<p class="meeting-summary-preview">${esc(parsed.summary.slice(0,170))}${parsed.summary.length>170?"…":""}</p>`:""}</div><span class="badge ${parsed.summary?"summary-badge":""}">${parsed.summary?tr("summaryReady"):esc(tr(m.status)||m.status)}</span><button class="text-btn" data-minutes-id="${esc(m.id)}">${tr("viewMeeting")}</button></article>`}).join("")}</div>`:empty();
 const projectStatusOptions=Object.entries(PROJECT_STATUS_KEYS);
 const projectStatusLabels=Object.fromEntries(projectStatusOptions.map(([value])=>[value,projectStatusLabel(value)]));
 const projectCounts=projectStatusOptions.map(([value,key])=>({value,label:tr(key),count:cache.projects.filter(p=>p.status===value).length})).filter(x=>x.count>0);
 const projectSummary='<div class="project-status-summary">'+projectCounts.map(x=>'<span class="project-status-chip"><b>'+x.count+'</b> '+esc(x.label)+'</span>').join("")+'</div>';
 $("projectsList").innerHTML=cache.projects.length?projectSummary+'<div class="table-wrap"><table class="data-table projects-data-table"><thead><tr><th>'+tr("projectColumn")+'</th><th>'+tr("projectDetails")+'</th><th>'+tr("currentStatus")+'</th><th>'+tr("updateStatus")+'</th><th>'+tr("created")+'</th></tr></thead><tbody>'+cache.projects.map(p=>'<tr><td><strong>'+esc(p.name)+'</strong></td><td><details class="project-details"><summary>'+tr("viewDetails")+'</summary><p>'+esc(p.description||tr("noProjectDescription"))+'</p><small>'+tr("projectNumber")+": "+esc(p.id)+'</small></details></td><td><span class="project-status-badge status-'+esc(p.status||"unknown")+'">'+esc(projectStatusLabel(p.status))+'</span></td><td>'+(["owner","admin"].includes(role)?'<label class="sr-only" for="project-status-'+esc(p.id)+'">'+tr("changeProjectStatus")+" "+esc(p.name)+'</label><select id="project-status-'+esc(p.id)+'" class="project-status-select" data-project-status="'+esc(p.id)+'" aria-label="'+tr("changeProjectStatus")+" "+esc(p.name)+'">'+projectStatusOptions.map(([value,key])=>'<option value="'+value+'" '+(p.status===value?"selected":"")+'">'+tr(key)+'</option>').join("")+'</select>':'<span class="muted">'+tr("readOnly")+'</span>')+'</td><td>'+date(p.created_at)+'</td></tr>').join("")+'</tbody></table></div>':empty();
 renderWorkforce();
 window.dispatchEvent(new CustomEvent("adhq:render",{detail:{agents:cache.agents,tasks:cache.tasks,approvals:cache.approvals,projects:cache.projects,meetings:cache.meetings,lang}}));
}
function renderWorkforce(){
 const latest=cache.workforceReports[0];
 const proposed=cache.learning.filter(x=>x.status==="proposed").length;
 const approved=cache.learning.filter(x=>x.status==="approved").length;
 $("workforceStatSkills").textContent=proposed;
 $("workforceStatApproved").textContent=approved;
 $("workforceStatRuns").textContent=latest?.metrics?.runs_reviewed??0;
 $("workforceStatAgents").textContent=latest?.metrics?.agents_reviewed??cache.agents.filter(a=>a.enabled&&a.authorized).length;
 $("workforceReportDate").textContent=latest?.report_date||"—";
 $("workforceSummary").textContent=latest?.content?.executive_summary||tr("noWorkforceReport");
 const trends=Array.isArray(latest?.content?.ai_trends)?latest.content.ai_trends:[];
 $("workforceTrendRadar").innerHTML=trends.length?'<div class="trend-radar-head"><b>AI TREND RADAR · '+trends.length+' اتجاهات</b><small>رصد يومي عبر مصادر RSS عامة · مقترحات بانتظار مراجعتك</small></div>'+trends.map(t=>'<article class="trend-signal"><div class="trend-signal-head"><b>'+esc(t.title||"اتجاه جديد")+'</b><span class="badge">'+Math.round(Number(t.relevance_score||0)*100)+'% صلة</span></div><p>'+esc(t.summary||"")+'</p><div class="trend-signal-meta"><span>'+esc(t.category||"AI")+'</span><span>'+esc((t.affected_agent_roles||[]).join(" · "))+'</span></div><p><b>المهارة المقترحة:</b> '+esc(t.suggested_skill||"—")+'</p><p><b>الإجراء المقترح:</b> '+esc(t.recommended_action||"—")+'</p>'+(safeHttpUrl(t.source_url)?'<a href="'+esc(safeHttpUrl(t.source_url))+'" target="_blank" rel="noopener noreferrer">فتح المصدر الأصلي ↗</a>':"")+'</article>').join(""):latest?.content?.trend_radar_error?'<div class="empty-state">تعذر إكمال رصد الترندات في آخر دورة: '+esc(latest.content.trend_radar_error)+'</div>':'<div class="empty-state">لم تُسجل اتجاهات جديدة في آخر تقرير. سيعاد البحث في دورة الرصد اليومية التالية.</div>';

 const items=(arr,key)=>Array.isArray(arr)&&arr.length?`<ul>${arr.slice(0,8).map(x=>`<li>${esc(typeof x==="string"?x:(x[key]||x.title||x.achievement||x.area||""))}</li>`).join("")}</ul>`:`<p class="muted">—</p>`;
 $("workforceReportsList").innerHTML=cache.workforceReports.map(r=>{const c=r.content||{};return `<details class="workforce-report"><summary><span>${esc(r.report_date)}</span><small>${esc(r.title)}</small></summary><p>${esc(c.executive_summary||"")}</p><h4>${tr("achievements")}</h4>${items(c.achievements,"achievement")}<h4>${tr("improvements")}</h4>${items(c.improvements,"observation")}<h4>${tr("risks")}</h4>${items(c.risks,"title")}<h4>${tr("recommendations")}</h4>${items(c.recommendations,"title")}<h4>مصادر المعرفة المستخدمة / Research sources</h4>${Array.isArray(c.research_sources)&&c.research_sources.length?`<ul>${c.research_sources.map(s=>{const url=safeHttpUrl(s.url);return url?`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`:`<li>${esc(s.title)}: رابط غير صالح</li>`}).join("")}</ul>`:`<p class="muted">—</p>`}</details>`}).join("")||`<div class="empty-state">${tr("noReports")}</div>`;
 $("learningList").innerHTML=cache.learning.map(x=>`<article class="learning-card"><div class="learning-card-head"><div><b>${esc(x.skill_name)}</b><small>${esc(x.ai_agents?.name||"Agent")} · ${esc(x.skill_category||"general")} · ${date(x.report_date)}</small></div><span class="badge learning-${esc(x.status)}">${tr(x.status)||esc(x.status)}</span></div><p><b>${tr("learningEvidence")}:</b> ${linkifyEvidence(x.evidence||"—")}</p><div class="learning-playbook"><b>${tr("recommendedAction")}:</b><p>${esc(x.recommended_action||"—")}</p></div><small>${tr("confidence")}: ${Math.round(Number(x.confidence||0)*100)}%</small>${x.status==="proposed"?`<div class="learning-actions"><button class="primary" data-learning-id="${esc(x.id)}" data-learning-decision="approved">${tr("approveLearning")}</button><button class="ghost" data-learning-id="${esc(x.id)}" data-learning-decision="rejected">${tr("rejectLearning")}</button></div>`:""}</article>`).join("")||`<div class="empty-state">${tr("noLearning")}</div>`;
}
function table(keys,rows){if(!rows.length)return empty();return `<table class="data-table"><thead><tr>${keys.map(k=>`<th>${esc(tr(k))}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`}
function renderTasksList(){
 const query=String($("taskSearch")?.value||"").trim().toLocaleLowerCase();
 const status=$("taskStatusFilter")?.value||"all";
 const rows=cache.tasks.filter(task=>{
  const matchesStatus=status==="all"||task.status===status;
  const haystack=[task.title,task.description,task.priority,task.status].map(x=>String(x||"").toLocaleLowerCase()).join(" ");
  return matchesStatus&&(!query||haystack.includes(query));
 });
 const count=$("taskCount");
 if(count)count.textContent=tr("showingTasks").replace("{count}",String(rows.length)).replace("{total}",String(cache.tasks.length));
 const taskTable=table(["taskTitle","status","priority","created"],rows.map(task=>[
  '<details class="task-details"><summary>'+esc(task.title)+'</summary><p>'+esc(task.description||tr("noTaskDescription"))+'</p></details>',
  '<span class="badge '+(task.status==="blocked"?"off":"")+'">'+esc(tr(task.status)||task.status)+'</span>',
  esc(tr(task.priority)||task.priority||"—"),
  date(task.created_at)
 ]));
 $("tasksList").innerHTML=rows.length
  ?'<div class="table-wrap">'+taskTable+'</div>'
  :'<div class="empty-state">'+esc(tr("noTaskMatch"))+'</div>';
}


/* Public reference-rate converter. No API key, account, database write, or paid service. */
const CURRENCY_API="https://api.frankfurter.dev/v2";
let currencyListLoaded=false,currencyRateCache=new Map(),currencyCurrentRate=null,currencyPairKey="";
function currencyFormat(value,code){
 try{return new Intl.NumberFormat(lang==="ar"?"ar-SA":"en-US",{maximumFractionDigits:6,minimumFractionDigits:2}).format(value)+" "+code}catch{return String(value)+" "+code}
}
function currencyMessage(text,isError=false){const el=$("currencyMessage");if(el){el.textContent=text||"";el.classList.toggle("is-error",!!isError)}}
function setupCurrencyPicker(selectId,searchId){
 const select=$(selectId),search=$(searchId);
 const prefix=selectId==="currencyFrom"?"currencyFrom":"currencyTo";
 const trigger=$(prefix+"Trigger"),menu=$(prefix+"Menu"),list=$(prefix+"Options"),valueLabel=$(prefix+"Value"),wrap=$(prefix+"Picker");
 if(!select||!search||!trigger||!menu||!list||!valueLabel||!wrap||wrap.dataset.ready==="true")return;
 wrap.dataset.ready="true";
 const close=()=>{menu.classList.add("hidden");trigger.setAttribute("aria-expanded","false")};
 const render=(query="")=>{
  const q=query.trim().toLocaleLowerCase();
  const options=Array.from(select.options).filter(o=>(o.textContent+" "+o.value).toLocaleLowerCase().includes(q));
  list.replaceChildren();
  if(!options.length){const empty=document.createElement("div");empty.className="currency-picker-empty";empty.textContent=tr("currencyNoMatch");list.append(empty);return}
  for(const option of options){
   const item=document.createElement("button");item.type="button";item.className="currency-picker-option"+(option.value===select.value?" is-selected":"");item.setAttribute("role","option");item.setAttribute("aria-selected",String(option.value===select.value));item.textContent=option.textContent;
   item.addEventListener("click",()=>{select.value=option.value;select.dispatchEvent(new Event("change",{bubbles:true}));close();search.value="";render();trigger.focus()});
   list.append(item);
  }
 };
 const sync=()=>{const option=select.selectedOptions[0];valueLabel.textContent=option?option.textContent:select.value;render(search.value)};
 trigger.addEventListener("click",()=>{const opening=menu.classList.contains("hidden");document.querySelectorAll(".currency-picker-menu").forEach(m=>m.classList.add("hidden"));document.querySelectorAll(".currency-picker-trigger").forEach(b=>b.setAttribute("aria-expanded","false"));if(opening){menu.classList.remove("hidden");trigger.setAttribute("aria-expanded","true");search.value="";render();search.focus()}});
 search.addEventListener("input",()=>render(search.value));
 search.addEventListener("keydown",event=>{if(event.key==="Escape"){close();trigger.focus()}else if(event.key==="Enter"){const first=list.querySelector(".currency-picker-option");if(first){event.preventDefault();first.click()}}});
 document.addEventListener("pointerdown",event=>{if(!wrap.contains(event.target))close()});
 select.addEventListener("change",sync);
 sync();
}
async function loadCurrencyTools(){
 if(!currencyListLoaded){
  currencyMessage(tr("currencyLoading"));
  try{
   const response=await fetch(CURRENCY_API+"/currencies",{headers:{Accept:"application/json"},cache:"no-store"});
   if(!response.ok)throw new Error("Currency list request failed");
   const data=await response.json();
   const currencies=data.filter(item=>item.type==="currency"&&/^[A-Z]{3}$/.test(item.iso_code)).sort((a,b)=>a.iso_code.localeCompare(b.iso_code));
   if(!currencies.length)throw new Error("No currencies returned");
   const options=currencies.map(item=>'<option value="'+esc(item.iso_code)+'">'+esc(item.iso_code)+' · '+esc(item.name)+'</option>').join("");
   $("currencyFrom").innerHTML=options;$("currencyTo").innerHTML=options;
   setupCurrencyPicker("currencyFrom","currencyFromSearch");setupCurrencyPicker("currencyTo","currencyToSearch");
   $("currencyFrom").value=currencies.some(x=>x.iso_code==="SAR")?"SAR":"USD";
   $("currencyTo").value=currencies.some(x=>x.iso_code==="USD")?"USD":currencies.find(x=>x.iso_code!==$("currencyFrom").value)?.iso_code||"EUR";
   currencyListLoaded=true;
  }catch(error){currencyMessage(tr("currencyLoadError"),true);return}
 }
 await updateCurrencyRate(true);
}
async function updateCurrencyRate(force=false){
 const from=$("currencyFrom").value,to=$("currencyTo").value;
 const amount=Number($("currencyAmount").value);
 if(!Number.isFinite(amount)||amount<=0){currencyCurrentRate=null;$("currencyOutput").textContent="—";currencyMessage(tr("currencyInvalidAmount"),true);return}
 if(from===to){currencyCurrentRate=1;currencyPairKey=from+"/"+to;$("currencyRate").textContent=tr("currencyRateLabel")+": 1";$("currencyUpdated").textContent="";$("currencyPair").textContent=currencyPairKey;$("currencyOutput").textContent=currencyFormat(amount,to);currencyMessage("");return}
 const key=from+"/"+to;
 $("currencyPair").textContent=key;
 if(force)currencyRateCache.delete(key);
 const cached=currencyRateCache.get(key);
 if(cached&&Date.now()-cached.fetchedAt<15*60*1000){currencyCurrentRate=cached.rate;currencyPairKey=key;renderCurrencyAmount(amount,to);$("currencyRate").textContent=tr("currencyRateLabel")+": 1 "+from+" = "+currencyFormat(cached.rate,to);$("currencyUpdated").textContent=tr("currencyLastUpdated")+": "+cached.date;currencyMessage("");return}
 currencyMessage(tr("currencyLoading"));
 try{
  const response=await fetch(CURRENCY_API+"/rate/"+encodeURIComponent(from)+"/"+encodeURIComponent(to),{headers:{Accept:"application/json"},cache:"no-store"});
  if(!response.ok)throw new Error("Rate unavailable");
  const data=await response.json();
  if(!Number.isFinite(data.rate)||data.rate<=0||data.base!==from||data.quote!==to||!data.date)throw new Error("Invalid rate response");
  const record={rate:data.rate,date:data.date,fetchedAt:Date.now()};
  currencyRateCache.set(key,record);currencyCurrentRate=record.rate;currencyPairKey=key;
  renderCurrencyAmount(amount,to);
  $("currencyRate").textContent=tr("currencyRateLabel")+": 1 "+from+" = "+currencyFormat(record.rate,to);
  $("currencyUpdated").textContent=tr("currencyLastUpdated")+": "+record.date;
  currencyMessage("");
 }catch(error){currencyCurrentRate=null;$("currencyOutput").textContent="—";$("currencyRate").textContent="";$("currencyUpdated").textContent="";currencyMessage(tr("currencyLoadError"),true)}
}
function renderCurrencyAmount(amount,to){
 if(currencyCurrentRate===null)return;
 $("currencyOutput").textContent=currencyFormat(amount*currencyCurrentRate,to);
}
$("currencyAmount").addEventListener("input",()=>{
 const amount=Number($("currencyAmount").value);
 if(!Number.isFinite(amount)||amount<=0){$("currencyOutput").textContent="—";currencyMessage(tr("currencyInvalidAmount"),true);return}
 currencyMessage("");
 if(currencyPairKey===$("currencyFrom").value+"/"+$("currencyTo").value)renderCurrencyAmount(amount,$("currencyTo").value);
});
$("currencyFrom").addEventListener("change",()=>{ $("currencyFromValue").textContent=$("currencyFrom").selectedOptions[0]?.textContent||$("currencyFrom").value;updateCurrencyRate(false) });
$("currencyTo").addEventListener("change",()=>{ $("currencyToValue").textContent=$("currencyTo").selectedOptions[0]?.textContent||$("currencyTo").value;updateCurrencyRate(false) });
$("currencyRefresh").addEventListener("click",()=>updateCurrencyRate(true));
$("currencySwap").addEventListener("click",()=>{
 const from=$("currencyFrom").value;$("currencyFrom").value=$("currencyTo").value;$("currencyTo").value=from;updateCurrencyRate(false);
});

let portfolioEntries=null;
async function loadProjectPortfolio(){
 const root=$("hqProjectPortfolio");if(!root)return;
 if(!portfolioEntries){
  try{
   const response=await fetch("./projects/registry.json",{headers:{Accept:"application/json"},cache:"no-store"});
   if(!response.ok)throw new Error("Project registry request failed");
   const entries=await response.json();
   if(!Array.isArray(entries))throw new Error("Invalid project registry");
   portfolioEntries=entries.filter(p=>p&&typeof p.name==="string"&&typeof p.url==="string"&&(p.url.startsWith("./")||/^https:\/\//i.test(p.url)));
  }catch(error){
   root.innerHTML='<div class="empty-state">تعذر تحميل سجل المشاريع. أعد تحديث الصفحة للمحاولة مرة أخرى.</div>';
   return;
  }
 }
 root.innerHTML=portfolioEntries.map(p=>{
  const external=/^https:\/\//i.test(p.url);
  const title=lang==="ar"?(p.name_ar||p.name):p.name;
  const description=lang==="ar"?(p.description_ar||p.description_en||""):(p.description_en||p.description_ar||"");
  const status=lang==="ar"?(p.status==="live"?"مباشر":p.status==="active"?"نشط":"قيد التطوير"):(p.status==="live"?"Live":p.status==="active"?"Active":"In development");
  return '<article class="hq-project-card"><div class="hq-project-card-top"><span class="hq-project-kind">'+esc(p.category||"PROJECT")+'</span><span class="hq-project-status">'+esc(status)+'</span></div><h3>'+esc(title)+'</h3><p>'+esc(description)+'</p><a href="'+esc(p.url)+'"'+(external?' target="_blank" rel="noopener noreferrer"':'')+'>'+ (lang==="ar"?"فتح المشروع":"Open project") +' ↗</a></article>';
 }).join("")||'<div class="empty-state">لا توجد مشاريع في السجل حتى الآن.</div>';
}
function goto(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
 const target=$("page-"+page);if(!target)return;
 target.classList.remove("hidden");
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 const projectsOpen=page==="projects"||page==="currency";
 $("projectsSubnav")?.classList.toggle("hidden",!projectsOpen);
 $("projectsNavGroup")?.classList.toggle("is-expanded",projectsOpen);
 $("projectsNavGroup")?.querySelector("[data-projects-toggle]")?.setAttribute("aria-expanded",String(projectsOpen));
 $("pageTitle").textContent=tr(page==="currency"?"currencyTitle":page);
 if(page==="projects")loadProjectPortfolio();
 if(page==="currency")loadCurrencyTools();if(page==="security")refreshMfaStatus();
}
async function enterApp(s, mfaVerified=false){
 session=s;
 if(!mfaVerified){
  try{
   const {data:aal,error:aalError}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
   if(aalError)throw aalError;
   if(aal?.nextLevel==="aal2"&&aal?.currentLevel!=="aal2"){
    const {data:factors,error:factorsError}=await db.auth.mfa.listFactors();
    if(factorsError)throw factorsError;
    const factor=(factors?.totp||[]).find(item=>item.status==="verified");
    if(!factor)throw new Error("MFA_FACTOR_NOT_FOUND");
    const {data:challenge,error:challengeError}=await db.auth.mfa.challenge({factorId:factor.id});
    if(challengeError)throw challengeError;
    pendingMfa={factorId:factor.id,challengeId:challenge.id};
    $("loginForm").classList.add("hidden");
    $("loginMfaForm").classList.remove("hidden");
    $("login").classList.remove("hidden");
    $("app").classList.add("hidden");
    $("loginMfaCode").value="";
    $("loginMfaCode").focus();
    msg($("loginMsg"),"");
    return;
   }
  }catch(error){
   msg($("loginMsg"),tr("mfaLoginError")+" "+(error.message||""));
   $("login").classList.remove("hidden");
   $("app").classList.add("hidden");
   return;
  }
 }
 pendingMfa=null;
 $("loginMfaForm").classList.add("hidden");
 $("loginForm").classList.remove("hidden");
 const {data:mem,error}=await db.from("organization_members").select("organization_id,role,organizations(name)").eq("user_id",s.user.id).limit(1).maybeSingle();
 if(error||!mem){msg($("loginMsg"),tr("noOrg"));await db.auth.signOut();return}
 org={id:mem.organization_id,name:mem.organizations?.name||"Company Workspace"};role=mem.role||"member";applyRoleAccess();
 $("orgName").textContent=org.name;$("userEmail").textContent=s.user.email||"Account";$("userRole").textContent=tr(role)||role;
 $("login").classList.add("hidden");$("app").classList.remove("hidden");goto("overview");await loadData();
}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();const btn=$("loginBtn");btn.disabled=true;btn.textContent=tr("loading");msg($("loginMsg"),"");try{const {data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error)throw error;await enterApp(data.session)}catch(err){msg($("loginMsg"),`${tr("signinError")} ${err.message||""}`)}finally{btn.disabled=false;btn.textContent=tr("signIn")}});
$("loginMfaForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!pendingMfa)return;
 const btn=$("loginMfaVerify");btn.disabled=true;msg($("loginMsg"),"");
 try{
  const code=$("loginMfaCode").value.replace(/\s/g,"");
  if(!/^\d{6,8}$/.test(code))throw new Error("Enter a valid authenticator code.");
  const {error}=await db.auth.mfa.verify({factorId:pendingMfa.factorId,challengeId:pendingMfa.challengeId,code});
  if(error)throw error;
  const {data}=await db.auth.getSession();
  if(!data.session)throw new Error("Session refresh failed.");
  await enterApp(data.session,true);
 }catch(error){msg($("loginMsg"),tr("mfaVerifyError")+(error.message||""))}
 finally{btn.disabled=false}
});
$("loginMfaCancel").addEventListener("click",async()=>{pendingMfa=null;await db.auth.signOut();$("loginMfaForm").classList.add("hidden");$("loginForm").classList.remove("hidden");location.reload()});
async function refreshMfaStatus(){
 $("mfaStatus").textContent=tr("mfaStatusLoading");$("mfaFactors").textContent="";
 const {data,error}=await db.auth.mfa.listFactors();
 if(error){$("mfaStatus").textContent="—";msg($("mfaMsg"),tr("mfaEnrollError")+error.message);return}
 const factors=data?.totp||[];
 const verified=factors.filter(f=>f.status==="verified");
 $("mfaStatus").textContent=verified.length?tr("mfaEnabled"):tr("mfaNotEnabled");
 $("mfaFactors").textContent=verified.length?verified.map(f=>tr("mfaFactorLabel")+": "+(f.friendly_name||"Authenticator")).join(" · "):tr("mfaNoFactors");
 $("mfaEnrollStart").disabled=false;
 $("mfaEnrollStart").textContent=verified.length?tr("mfaAddBackup"):tr("mfaEnroll");
}
async function startMfaEnrollment(){
 msg($("mfaMsg"),"");$("mfaEnrollStart").disabled=true;
 try{
  const {data,error}=await db.auth.mfa.enroll({factorType:"totp",friendlyName:"Abdullah HQ Authenticator "+new Date().toISOString().replace(/[-:.TZ]/g,"")+"-"+crypto.randomUUID().slice(0,8)});
  if(error)throw error;
  mfaEnrollFactorId=data.id;
  $("mfaQr").src=data.totp.qr_code;
  $("mfaSecret").textContent=data.totp.secret;
  $("mfaEnrollBox").classList.remove("hidden");
  msg($("mfaMsg"),tr("mfaSetupStarted"),true);
 }catch(error){msg($("mfaMsg"),tr("mfaEnrollError")+(error.message||""))}
 finally{$("mfaEnrollStart").disabled=false}
}
$("mfaEnrollStart").addEventListener("click",startMfaEnrollment);
$("mfaEnrollCancel").addEventListener("click",()=>{
 $("mfaEnrollBox").classList.add("hidden");$("mfaQr").removeAttribute("src");$("mfaSecret").textContent="";$("mfaEnrollCode").value="";mfaEnrollFactorId=null;refreshMfaStatus();
});
$("mfaEnrollForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!mfaEnrollFactorId)return;
 const btn=$("mfaEnrollVerify");btn.disabled=true;
 try{
  const {data:challenge,error:challengeError}=await db.auth.mfa.challenge({factorId:mfaEnrollFactorId});
  if(challengeError)throw challengeError;
  const code=$("mfaEnrollCode").value.replace(/\s/g,"");
  const {error}=await db.auth.mfa.verify({factorId:mfaEnrollFactorId,challengeId:challenge.id,code});
  if(error)throw error;
  const {error:refreshError}=await db.auth.refreshSession();if(refreshError)throw refreshError;
  $("mfaEnrollBox").classList.add("hidden");$("mfaQr").removeAttribute("src");$("mfaSecret").textContent="";$("mfaEnrollCode").value="";mfaEnrollFactorId=null;
  msg($("mfaMsg"),tr("mfaSetupSuccess"),true);await refreshMfaStatus();
 }catch(error){msg($("mfaMsg"),tr("mfaVerifyError")+(error.message||""))}
 finally{btn.disabled=false}
});

$("signOut").addEventListener("click",async()=>{await db.auth.signOut();location.reload()});
$("nav").addEventListener("click",e=>{
 const toggle=e.target.closest("[data-projects-toggle]");
 if(toggle){
  const submenu=$("projectsSubnav"),isProjectsPage=!$("page-projects").classList.contains("hidden");
  if(isProjectsPage&&!submenu.classList.contains("hidden")){
   submenu.classList.add("hidden");$("projectsNavGroup").classList.remove("is-expanded");toggle.setAttribute("aria-expanded","false");
  }else goto("projects");
  return;
 }
 const b=e.target.closest("[data-page]");if(b)goto(b.dataset.page);
});
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>goto(b.dataset.goto)));
$("refreshBtn").addEventListener("click",loadData);
$("generateWorkforceBtn").addEventListener("click",async()=>{
 if(!["owner","admin"].includes(role)){msg($("workforceMsg"),tr("workforceAccess"));return}
 const btn=$("generateWorkforceBtn");btn.disabled=true;btn.textContent=tr("generatingWorkforce");$("workforceMsg").textContent="";
 try{
  const {data,error}=await db.functions.invoke("hq-workforce-learning",{body:{mode:"manual"}});
  if(error)throw new Error(error.message||"Request failed");
  if(!data?.ok)throw new Error(data?.error||"No report returned");
  msg($("workforceMsg"),tr("workforceSaved"),true);
  await loadData();
 }catch(err){msg($("workforceMsg"),tr("workforceFailed")+(err.message||"Unknown error"))}
 finally{btn.disabled=false;btn.textContent=tr("generateWorkforce")}
});
$("learningList").addEventListener("click",async e=>{
 const b=e.target.closest("[data-learning-id]");if(!b)return;
 if(!["owner","admin"].includes(role))return;
 const id=b.dataset.learningId,decision=b.dataset.learningDecision;
 if(!confirm((decision==="approved"?tr("approveLearning"):tr("rejectLearning"))+"?"))return;
 b.disabled=true;
 const {error}=await db.from("agent_learning").update({status:decision,reviewed_by:session.user.id,reviewed_at:new Date().toISOString()}).eq("id",id).eq("organization_id",org.id).eq("status","proposed");
 if(error){b.disabled=false;msg($("workforceMsg"),tr("failed")+error.message);return}
 msg($("workforceMsg"),tr("reviewSaved"),true);await loadData();
});
$("langBtn").addEventListener("click",()=>{lang=lang==="ar"?"en":"ar";applyLang();render()});
$("newTaskBtn").addEventListener("click",()=>{$("taskMsg").textContent="";$("taskDialog").showModal()});
$("taskSearch").addEventListener("input",renderTasksList);
$("taskStatusFilter").addEventListener("change",renderTasksList);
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
});// ADHQ Live Voice Meetings
let activeMeetingId=null, liveSocket=null, micStream=null, micContext=null, micProcessor=null, micSource=null;
let playbackContext=null, playbackCursor=0, transcriptLines=[], voiceMuted=false, lastTranscriptSpeaker=null;
const activePlaybackSources=new Set();
function stopVoicePlayback(){for(const source of activePlaybackSources){try{source.stop()}catch{}}activePlaybackSources.clear();playbackCursor=playbackContext?.currentTime||0;}
function voiceText(text,speaker){
 const clean=String(text||"").trim();if(!clean)return;
 const box=$("voiceTranscript");box.querySelector(".transcript-empty")?.remove();
 const previous=transcriptLines.length-1;
 if(lastTranscriptSpeaker===speaker&&previous>=0){
  transcriptLines[previous]+=" "+clean;
  const body=box.lastElementChild?.querySelector("span");
  if(body)body.textContent=transcriptLines[previous].slice(speaker.length+2);
 }else{
  const line=document.createElement("div");line.className="transcript-line "+(speaker===tr("you")?"user-line":"ai-line");
  const label=document.createElement("b");label.textContent=speaker;
  const body=document.createElement("span");body.textContent=clean;line.append(label,body);box.append(line);
  transcriptLines.push(speaker+": "+clean);
 }
 lastTranscriptSpeaker=speaker;box.scrollTop=box.scrollHeight;
}
function voiceState(text,connected=false){$("voiceStatus").textContent=text;$("voiceWave").classList.toggle("active",connected)}
function bytesToBase64(bytes){let binary="";for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary)}
function floatToPCM(data){const out=new Int16Array(data.length);for(let i=0;i<data.length;i++){const s=Math.max(-1,Math.min(1,data[i]));out[i]=s<0?s*32768:s*32767}return new Uint8Array(out.buffer)}
function resample16k(input,rate){if(rate===16000)return input;const ratio=rate/16000,n=Math.floor(input.length/ratio),out=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.floor(i*ratio),b=Math.min(Math.floor((i+1)*ratio),input.length);let sum=0;for(let j=a;j<b;j++)sum+=input[j];out[i]=sum/Math.max(1,b-a)}return out}
function playPCM(base64){
 try{if(!playbackContext)playbackContext=new AudioContext({sampleRate:24000});const raw=atob(base64),pcm=new Int16Array(raw.length/2);for(let i=0;i<pcm.length;i++)pcm[i]=(raw.charCodeAt(i*2)&255)|(raw.charCodeAt(i*2+1)<<8);const buffer=playbackContext.createBuffer(1,pcm.length,24000),channel=buffer.getChannelData(0);for(let i=0;i<pcm.length;i++)channel[i]=pcm[i]/32768;const src=playbackContext.createBufferSource();src.buffer=buffer;src.connect(playbackContext.destination);activePlaybackSources.add(src);src.onended=()=>activePlaybackSources.delete(src);playbackCursor=Math.max(playbackCursor,playbackContext.currentTime+.04);src.start(playbackCursor);playbackCursor+=buffer.duration}catch(e){console.warn("PCM playback error",e)}
}
async function startMic(){
 micStream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
 micContext=new AudioContext({sampleRate:16000});await micContext.resume();micSource=micContext.createMediaStreamSource(micStream);micProcessor=micContext.createScriptProcessor(2048,1,1);const silent=micContext.createGain();silent.gain.value=0;
 micProcessor.onaudioprocess=e=>{if(voiceMuted||!liveSocket||liveSocket.readyState!==WebSocket.OPEN)return;const pcm=floatToPCM(resample16k(e.inputBuffer.getChannelData(0),micContext.sampleRate));liveSocket.send(JSON.stringify({realtimeInput:{audio:{mimeType:"audio/pcm;rate=16000",data:bytesToBase64(pcm)}}}))};
 micSource.connect(micProcessor);micProcessor.connect(silent);silent.connect(micContext.destination);
}
async function connectLiveVoice(){
 voiceState(tr("voicePreparing"));
 const {data,error}=await db.functions.invoke("hq-voice-token",{body:{}});
 if(error||!data?.token)throw new Error(data?.error||error?.message||tr("voiceTokenError"));
 const voiceModel=data.model||"models/gemini-4-live";
 const url="wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token="+encodeURIComponent(data.token);
 liveSocket=new WebSocket(url);
 await new Promise((resolve,reject)=>{
  let ready=false;
  const timer=setTimeout(()=>reject(new Error(tr("voiceConnectTimeout"))),15000);
  liveSocket.onopen=()=>liveSocket.send(JSON.stringify({setup:{model:voiceModel,generationConfig:{responseModalities:["AUDIO"],temperature:0.6,speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:"Kore"}}}},systemInstruction:{parts:[{text:lang==="ar"?"أنت المدير التنفيذي وميسر اجتماعات الشركة. تحدث بالعربية الواضحة. كن موجزاً وعملياً واسأل سؤالاً واحداً في كل مرة. استشر فريق القيادة المتاح واذكر اسم المختص ودوره عند الحاجة. لا تدّع تنفيذ أعمال أو الاتصال بخدمات خارجية. لا تنفذ إجراءات حساسة أو خارجية. لا تخترع بيانات الشركة ولا تكشف المفاتيح أو بيانات الأعضاء. ساعد المستخدم على صياغة ملخص وقرارات وعناصر متابعة.":"You are the company CEO and executive meeting facilitator. Speak clear professional English. Be concise and practical, and ask one question at a time. Consult the available leadership team and name the relevant specialist and role when useful. Never claim to have performed work or contacted external services. Do not execute sensitive or external actions. Do not invent company data or disclose keys or member information. Help the user formulate summaries, decisions, and follow-up actions."}]},inputAudioTranscription:{},outputAudioTranscription:{},sessionResumption:{}}}));
  liveSocket.onerror=()=>{clearTimeout(timer);reject(new Error(tr("voiceConnectError")))};
  liveSocket.onmessage=async e=>{
   let raw=e.data;if(raw instanceof Blob)raw=await raw.text();let p;try{p=JSON.parse(raw)}catch{return}
   if(p.error){clearTimeout(timer);reject(new Error(p.error.message||tr("voiceSetupRejected")));return}
   if(p.setupComplete){ready=true;clearTimeout(timer);resolve()}
   const c=p.serverContent||{};
   const it=c.inputTranscription?.text||c.input_transcription?.text,ot=c.outputTranscription?.text||c.output_transcription?.text;
   if(it)voiceText(it,tr("you"));if(ot)voiceText(ot,tr("ceoVoice"));
   if(c.interrupted){stopVoicePlayback();lastTranscriptSpeaker=null}if(c.turnComplete)lastTranscriptSpeaker=null;
   for(const part of c.modelTurn?.parts||[]){const audio=part.inlineData||part.inline_data;if(audio?.data&&(audio.mimeType||audio.mime_type||"").startsWith("audio/pcm"))playPCM(audio.data);else if(part.text)voiceText(part.text,tr("ceoVoice"))}
  };
  liveSocket.onclose=e=>{clearTimeout(timer);if(!ready)reject(new Error(tr("voiceClosed")+" ("+e.code+")"));if(activeMeetingId)voiceState(tr("voiceDisconnected")+" ("+e.code+")")};
 });
 await startMic();voiceState(tr("voiceConnected"),true);
}
async function beginVoiceMeeting(){
 if(!["owner","admin"].includes(role))throw new Error(tr("voiceAccess"));
 if(!navigator.mediaDevices?.getUserMedia)throw new Error(tr("micUnsupported"));
 const title=$("meetingTitle").value.trim()||tr("voiceMeetingDefault"),agenda=$("meetingAgenda").value.trim()||null;
 const {data:row,error}=await db.from("meetings").insert({organization_id:org.id,created_by:session.user.id,title,meeting_type:"voice",agenda,status:"in_progress",started_at:new Date().toISOString()}).select("id").single();
 if(error)throw error;activeMeetingId=row.id;transcriptLines=[];voiceMuted=false;
 $("voiceMeetingName").textContent=title;$("voiceTranscript").innerHTML='<div class="transcript-empty">'+esc(tr("voiceStarting"))+'</div>';$("voiceRoom").classList.remove("hidden");$("stopVoiceMeetingBtn").disabled=false;$("muteVoiceBtn").disabled=false;
 $("meetingDialog").close();$("meetingForm").reset();$("meetingForm").dataset.mode="";goto("meetings");
 try{await connectLiveVoice()}catch(e){await finishVoiceMeeting(true);throw e}
}
async function finishVoiceMeeting(failed=false){
 const id=activeMeetingId;if(!id)return;
 if(liveSocket){try{liveSocket.close(1000,"meeting ended")}catch{}liveSocket=null}
 if(micProcessor){micProcessor.disconnect();micProcessor.onaudioprocess=null;micProcessor=null}if(micSource){micSource.disconnect();micSource=null}
 if(micStream){micStream.getTracks().forEach(t=>t.stop());micStream=null}if(micContext){await micContext.close().catch(()=>{});micContext=null}
 stopVoicePlayback();lastTranscriptSpeaker=null;if(playbackContext){await playbackContext.close().catch(()=>{});playbackContext=null;playbackCursor=0}
 const minutes=transcriptLines.join("\n").slice(0,60000);
 const {error}=await db.from("meetings").update({status:failed?"cancelled":"completed",minutes:minutes||tr("voiceNoTranscript"),decisions:[],action_items:[],ended_at:new Date().toISOString()}).eq("id",id).eq("organization_id",org.id);
 activeMeetingId=null;$("stopVoiceMeetingBtn").disabled=true;$("muteVoiceBtn").disabled=true;$("voiceRoom").classList.add("hidden");
 if(error)showNotice(tr("voiceSaveError")+error.message);else voiceState(failed?tr("voiceFailed"):tr("voiceSaved"));
 await loadData();
}
$("startVoiceMeetingBtn").addEventListener("click",()=>{$("meetingForm").dataset.mode="voice";$("meetingTitle").value=tr("voiceMeetingDefault");$("meetingAgenda").value="";$("meetingDialog").showModal()});
$("newMeetingBtn").addEventListener("click",()=>{$("meetingForm").dataset.mode="scheduled";$("meetingMsg").textContent="";$("meetingDialog").showModal()});
$("meetingForm").addEventListener("submit",async e=>{
 if(e.submitter?.value==="cancel")return;e.preventDefault();
 if($("meetingForm").dataset.mode==="voice"){try{await beginVoiceMeeting()}catch(err){msg($("meetingMsg"),tr("voiceStartError")+(err.message||tr("voiceUnknownError")) )}return}
 const title=$("meetingTitle").value.trim();if(!title)return;const b=$("saveMeeting");b.disabled=true;
 const {error}=await db.from("meetings").insert({organization_id:org.id,created_by:session.user.id,title,meeting_type:"general",agenda:$("meetingAgenda").value.trim()||null,status:"scheduled"});
 b.disabled=false;if(error){msg($("meetingMsg"),tr("failed")+error.message);return}msg($("meetingMsg"),tr("saved"),true);$("meetingDialog").close();$("meetingForm").reset();$("meetingForm").dataset.mode="";await loadData();
});
$("muteVoiceBtn").addEventListener("click",()=>{voiceMuted=!voiceMuted;$("muteVoiceBtn").textContent=voiceMuted?tr("unmuteMic"):tr("muteMic");voiceState(voiceMuted?tr("micMuted"):tr("voiceConnected"),!voiceMuted)});
$("stopVoiceMeetingBtn").addEventListener("click",()=>finishVoiceMeeting(false));

$("homeTaskBtn").addEventListener("click",()=>{$("taskMsg").textContent="";$("taskDialog").showModal()});
$("homeVoiceBtn").addEventListener("click",()=>{$("meetingForm").dataset.mode="voice";$("meetingTitle").value=tr("voiceMeetingDefault");$("meetingAgenda").value="";$("meetingDialog").showModal()});
$("homeRunBtn").addEventListener("click",()=>{goto("tasks");$("agentTaskInput").focus()});
const SUMMARY_MARKER="[[ADHQ_EXECUTIVE_SUMMARY]]";
const TRANSCRIPT_MARKER="[[ADHQ_FULL_TRANSCRIPT]]";
function parseMeetingMinutes(value){
 const raw=String(value||"");
 const a=raw.indexOf(SUMMARY_MARKER),b=raw.indexOf(TRANSCRIPT_MARKER);
 if(a<0||b<a)return {summary:"",transcript:raw};
 return {summary:raw.slice(a+SUMMARY_MARKER.length,b).trim(),transcript:raw.slice(b+TRANSCRIPT_MARKER.length).trim()};
}
function readableMeetingItems(value){
 if(value==null||value==="")return "—";
 if(Array.isArray(value))return value.map(x=>typeof x==="string"?("• "+x):("• "+JSON.stringify(x))).join("\n")||"—";
 if(typeof value==="object")return JSON.stringify(value,null,2);
 return String(value);
}
let openedMeetingId=null;
function showMeetingDetails(m){
 openedMeetingId=m.id;
 const parsed=parseMeetingMinutes(m.minutes);
 $("minutesTitle").textContent=m.title||tr("meetings");
 $("minutesSummary").textContent=parsed.summary||tr("noSummary");
 $("minutesAgenda").textContent=m.agenda||"—";
 $("minutesDecisions").textContent=readableMeetingItems(m.decisions);
 $("minutesActions").textContent=readableMeetingItems(m.action_items);
 $("minutesContent").textContent=parsed.transcript||"—";
 $("minutesMsg").textContent="";
 const canGenerate=["owner","admin"].includes(role);
 $("generateMeetingSummary").hidden=Boolean(parsed.summary)||!canGenerate;
 $("generateMeetingSummary").disabled=!parsed.transcript.trim();
 $("generateMeetingSummary").title=parsed.transcript.trim()?"":tr("noTranscript");
 $("minutesDialog").showModal();
}
$("meetingsList").addEventListener("click",e=>{
 const b=e.target.closest("[data-minutes-id]");if(!b)return;
 const m=cache.meetings.find(x=>x.id===b.dataset.minutesId);if(m)showMeetingDetails(m);
});
$("generateMeetingSummary").addEventListener("click",async()=>{
 const m=cache.meetings.find(x=>x.id===openedMeetingId);if(!m)return;
 const parsed=parseMeetingMinutes(m.minutes);
 if(!parsed.transcript.trim()){msg($("minutesMsg"),tr("noTranscript"));return}
 const btn=$("generateMeetingSummary");btn.disabled=true;btn.textContent=tr("generatingSummary");$("minutesMsg").textContent="";
 try{
  const transcriptForSummary=parsed.transcript.slice(0,9000);
  const task="أنت سكرتير تنفيذي محترف. أعد ملخصاً تنفيذياً منظماً للاجتماع التالي باللغة العربية. استخدم عناوين واضحة: 1) الملخص التنفيذي 2) أبرز النقاط 3) القرارات المؤكدة فقط 4) مهام المتابعة مع المسؤول والموعد إن ذُكرا 5) المسائل المفتوحة والمخاطر. لا تخترع قرارات أو أسماء أو مواعيد أو أرقاماً. إذا لم يرد بند في النص فاكتب (لم يذكر). لا حاجة لتوزيع المهمة على مختصين، يكفي CEO. لا تنفذ أي إجراء خارجي.\nعنوان الاجتماع: "+m.title+"\nجدول الأعمال: "+(m.agenda||"غير محدد")+"\nنص الاجتماع:"+(parsed.transcript.length>9000?" (مقتطف من بداية النص بسبب حد حجم الطلب)":"")+"\n"+transcriptForSummary
  const {data,error}=await db.functions.invoke("hq-core-v2",{body:{mode:"meeting_summary",task}});
  if(error)throw new Error(error.message||"Request failed");
  if(!data||data.requires_approval||!data.final_report)throw new Error(data?.error||"لم يرجع CEO ملخصاً صالحاً.");
  const saved=SUMMARY_MARKER+"\n"+data.final_report+"\n"+TRANSCRIPT_MARKER+"\n"+parsed.transcript;
  const {error:saveError}=await db.from("meetings").update({minutes:saved}).eq("id",m.id).eq("organization_id",org.id);
  if(saveError)throw saveError;
  m.minutes=saved;
  $("minutesSummary").textContent=data.final_report;
  $("generateMeetingSummary").hidden=true;
  msg($("minutesMsg"),tr("summarySaved"),true);
  render();
 }catch(err){msg($("minutesMsg"),tr("summaryFailed")+(err.message||"Unknown error"))}
 finally{btn.disabled=false;btn.textContent=tr("generateSummary")}
});
$("closeMinutes").addEventListener("click",()=> $("minutesDialog").close());

$("newProjectBtn").addEventListener("click",()=>{$("projectMsg").textContent="";$("projectDialog").showModal()});
$("newStudyBtn").addEventListener("click",()=>{
 $("studyMsg").textContent="";$("studyForm").reset();$("studyCity").value=lang==="ar"?"الرياض":"Riyadh";
 $("studyProjectId").innerHTML='<option value="">دراسة مستقلة غير مرتبطة</option>'+cache.projects.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join("");
 $("studyDialog").showModal()
});
$("studyProjectId").addEventListener("change",()=>{
 const p=cache.projects.find(x=>x.id===$("studyProjectId").value);
 if(p)$("studyTitle").value=p.name;
});
$("studyForm").addEventListener("submit",async e=>{
 if(e.submitter?.value==="cancel")return;e.preventDefault();
 const title=$("studyTitle").value.trim();if(!title)return;
 const btn=$("launchStudyBtn");btn.disabled=true;btn.textContent=tr("studyStarting");
 msg($("studyMsg"),tr("studyStartedMessage"),true);
 try{
  const payload={action:"create",title,project_id:$("studyProjectId").value||null,business_type:$("studyBusinessType").value.trim()||title,city:$("studyCity").value.trim()||"الرياض",initial_budget_sar:$("studyBudget").value||null,target_customer:$("studyCustomers").value.trim(),business_model:$("studyModel").value.trim(),constraints:$("studyConstraints").value.trim()};
  const {data,error}=await db.functions.invoke("hq-project-study",{body:payload});
  if(error){let detail=error.message||"Request failed";try{if(error.context instanceof Response){const x=await error.context.json();detail=x.error||detail}}catch{}throw new Error(detail)}
  if(!data?.study_id)throw new Error(data?.error||tr("studyMissingId"));
  window.location.href="./study.html?id="+encodeURIComponent(data.study_id);
 }catch(err){msg($("studyMsg"),tr("studyFailed")+(err.message||tr("unknownError")))}
 finally{btn.disabled=false;btn.textContent=tr("startResearch")}
});
$("projectsList").addEventListener("change",async e=>{
 const select=e.target.closest("[data-project-status]");if(!select)return;
 if(!["owner","admin"].includes(role)){await loadData();return}
 const projectId=select.dataset.projectStatus,newStatus=select.value;
 const confirmText=newStatus==="completed"?tr("confirmProjectCompleted"):newStatus==="approved_for_execution"?tr("confirmProjectApproved"):tr("confirmProjectStatus").replace("{status}",projectStatusLabel(newStatus));
 if(!confirm(confirmText)){await loadData();return}
 select.disabled=true;
 const {data,error}=await db.from("projects").update({status:newStatus}).eq("id",projectId).eq("organization_id",org.id).select("id").maybeSingle();
 if(error||!data){showNotice(tr("projectUpdateError")+(error?.message||tr("projectNoRowsUpdated")));await loadData();return}
 await loadData();
});
$("projectForm").addEventListener("submit",async e=>{if(e.submitter?.value==="cancel")return;e.preventDefault();const name=$("projectName").value.trim();if(!name)return;const b=$("saveProject");b.disabled=true;const {error}=await db.from("projects").insert({organization_id:org.id,name,description:$("projectDescription").value.trim()||null,status:$("projectStatus").value});b.disabled=false;if(error){msg($("projectMsg"),tr("failed")+error.message);return}$("projectDialog").close();$("projectForm").reset();await loadData()});
$("approvalsList").addEventListener("click",async e=>{const b=e.target.closest("[data-approval-id]");if(!b)return;const decision=b.dataset.decision;const id=b.dataset.approvalId;const action=decision==="approved"?tr("approveRequest"):tr("rejectRequest");if(!confirm(tr("approvalConfirm").replace("{action}",action)))return;const notes=prompt(tr("decisionNotesPrompt"),"")||"";b.disabled=true;const {error}=await db.from("approvals").update({status:decision,reviewed_by:session.user.id,reviewed_at:new Date().toISOString(),decision_notes:notes}).eq("id",id).eq("organization_id",org.id).eq("status","pending");if(error){b.disabled=false;showNotice(tr("approvalSaveError")+error.message);return}showNotice(tr("approvalSaved"));await loadData()});



applyLang();db.auth.getSession().then(async({data})=>{if(data.session)await enterApp(data.session)});db.auth.onAuthStateChange((event,s)=>{if(event==="SIGNED_OUT"){session=null;org=null;$("app").classList.add("hidden");$("login").classList.remove("hidden")}});
window.__ADHQ_APP_READY__ = true;
