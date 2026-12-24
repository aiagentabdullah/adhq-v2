const sensitiveEnglish = /\b(?:delete|send|publish|deploy|purchase|buy|pay|sign)\b|\b(?:bank\s+transfer|wire\s+transfer|transfer\s+(?:(?:the|some|a)\s+)?(?:funds|money|payment|ownership|account|amount|to\b|[\$€£]?\d+)|wire\s+(?:the\s+)?(?:funds|money|payment|account|[\$€£]?\d+))\b|\bgrant\s+access\b|\bchange\s+permissions\b/i;
const sensitiveArabic = /(?:^|[\s،؛,.])(?:حذف|إرسال|ارسال|نشر|شراء|دفع|توقيع|صلاحيات|إلغاء\s+حساب|تحويل\s+(?:مبلغ|أموال|اموال|بنكي|ملكية|رصيد|حساب|مستحقات|رواتب|للمورد|لشخص|للمستفيد|إلى\s+(?:حساب|البنك|المستفيد|المورد)|الى\s+(?:حساب|البنك|المستفيد|المورد)))(?=$|[\s،؛,.])/i;

/** True only for explicit sensitive actions, not incidental substrings or generic conversion language. */
export function requiresHumanApproval(taskText: string): boolean {
  const text = String(taskText || "");
  return sensitiveEnglish.test(text) || sensitiveArabic.test(text);
}
