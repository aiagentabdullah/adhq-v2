const sensitiveEnglish = /\b(?:delete|send|publish|deploy|purchase|buy|pay|sign)\b|\b(?:bank\s+transfer|transfer\s+(?:funds|money|payment|ownership|account))\b|\bgrant\s+access\b|\bchange\s+permissions\b/i;
const sensitiveArabic = /(?:^|[\s،؛,.])(?:حذف|إرسال|ارسال|نشر|شراء|دفع|توقيع|صلاحيات|إلغاء\s+حساب|تحويل\s+(?:مبلغ|أموال|اموال|بنكي|ملكية|رصيد))(?=$|[\s،؛,.])/i;

/** True only for explicit sensitive actions, not incidental substrings or generic conversion language. */
export function requiresHumanApproval(taskText: string): boolean {
  const text = String(taskText || "");
  return sensitiveEnglish.test(text) || sensitiveArabic.test(text);
}
