import { requiresHumanApproval } from "./approval.ts";

Deno.test("ordinary English wording does not trigger approval", () => {
  for (const value of [
    "Design a new dashboard",
    "assign this task to the analyst",
    "payroll report for December",
    "Analyze the payment trends",
    "Build a deployment readiness dashboard",
    "Create a wireframe for the new app"
  ]) {
    if (requiresHumanApproval(value)) throw new Error("Unexpected approval for: " + value);
  }
});

Deno.test("ordinary Arabic conversion language does not trigger approval", () => {
  for (const value of ["معدل التحويل اليومي", "تحويل العملات", "تحليل عمليات التحويل"]) {
    if (requiresHumanApproval(value)) throw new Error("Unexpected approval for: " + value);
  }
});

Deno.test("explicit sensitive actions require human approval", () => {
  for (const value of [
    "Please pay the invoice",
    "Send the final report",
    "Transfer funds to the supplier",
    "Transfer $500 to the supplier",
    "Transfer to the supplier account",
    "Wire the money to the beneficiary",
    "Publish the final release",
    "Grant access to the contractor",
    "Change permissions for this user",
    "تحويل مبلغ للمورد",
    "تحويل إلى حساب المستفيد",
    "تحويل مستحقات المورد",
    "إرسال التقرير النهائي",
    "نشر التقرير",
    "حذف حساب المستخدم"
  ]) {
    if (!requiresHumanApproval(value)) throw new Error("Approval not required for: " + value);
  }
});
