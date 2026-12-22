(function () {
  "use strict";
  function showStartupError(message) {
    const box = document.getElementById("loginMsg");
    if (!box) return;
    box.textContent = message;
    box.style.color = "#ff9b9b";
  }

  window.addEventListener("error", function (event) {
    if (event.target instanceof HTMLScriptElement) {
      const failed = event.target.src || "script";
      showStartupError("تعذر تحميل أحد ملفات التطبيق: " + failed.split("/").pop());
      return;
    }
    const where = event.filename ? " | " + event.filename.split("/").pop() : "";
    const line = event.lineno ? ":" + event.lineno : "";
    showStartupError("خطأ JavaScript: " + (event.message || "تعذر تشغيل التطبيق") + where + line);
  }, true);

  window.addEventListener("unhandledrejection", function (event) {
    const reason = event.reason && (event.reason.message || String(event.reason));
    showStartupError("خطأ أثناء بدء التطبيق: " + (reason || "رفض غير معروف"));
  });

  window.setTimeout(function () {
    if (!window.__ADHQ_APP_READY__) {
      const box = document.getElementById("loginMsg");
      if (box && !box.textContent) {
        showStartupError("تعذر تشغيل التطبيق. قد يكون ملف JavaScript محجوباً أو لم يتم تحميله. حدّث الصفحة.");
      }
    }
  }, 1800);
})();
