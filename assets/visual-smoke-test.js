/* ADHQ authenticated visual smoke test.
   Opt in with ?adhq-visual-qa=1. Read-only: no task, approval, meeting, or account writes. */
(() => {
  const params = new URLSearchParams(location.search);
  if (params.get("adhq-visual-qa") !== "1") return;

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const results = [];
  let panel;

  function report(name, ok, detail = "") {
    results.push({ name, ok: Boolean(ok), detail: String(detail || "") });
    render();
  }

  function render() {
    if (!panel) return;
    const passed = results.filter(item => item.ok).length;
    const failed = results.length - passed;
    panel.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px">
        <strong style="font-size:13px">ADHQ Visual QA</strong>
        <span style="font-size:11px">${passed} passed · ${failed} failed</span>
      </div>
      <div style="font-size:11px;line-height:1.8;margin-bottom:8px">Authenticated session · Read-only checks</div>
      <ol style="margin:0;padding-inline-start:20px;max-height:220px;overflow:auto">
        ${results.map(item => `<li style="color:${item.ok ? "#087A55" : "#B94343"}">${item.ok ? "✓" : "✕"} ${item.name}${item.detail ? ` <small style="color:#68768A">(${item.detail})</small>` : ""}</li>`).join("")}
      </ol>
      <div style="margin-top:8px;font-size:10px;color:#68768A">No business data was created, changed, approved, or deleted.</div>`;
  }

  function createPanel() {
    panel = document.createElement("section");
    panel.id = "adhq-visual-qa-panel";
    panel.setAttribute("role", "status");
    panel.setAttribute("aria-live", "polite");
    Object.assign(panel.style, {
      position: "fixed", insetInlineEnd: "14px", bottom: "14px", zIndex: "2147483000",
      width: "min(360px, calc(100vw - 28px))", maxHeight: "min(360px, 70vh)",
      overflow: "hidden", padding: "13px 15px", border: "1px solid #D3D8D4",
      borderRadius: "12px", background: "#FFFFFF", color: "#172438",
      boxShadow: "0 14px 40px rgba(16,33,61,.2)", fontFamily: "Arial,sans-serif"
    });
    document.body.appendChild(panel);
    render();
  }

  async function waitForAuthenticatedApp() {
    createPanel();
    const deadline = Date.now() + 120000;
    while (Date.now() < deadline) {
      const app = document.getElementById("app");
      const login = document.getElementById("login");
      if (app && login && !app.classList.contains("hidden") && login.classList.contains("hidden")) {
        report("Authenticated workspace is visible", true);
        return true;
      }
      panel.querySelector("div:nth-child(2)").textContent =
        "Waiting for sign-in and MFA completion. Sign in normally; this panel will continue automatically.";
      await wait(500);
    }
    report("Authenticated workspace is visible", false, "Timed out waiting for sign-in");
    return false;
  }

  async function run() {
    if (!await waitForAuthenticatedApp()) return;

    const app = document.getElementById("app");
    const root = document.documentElement;
    const initialDir = root.dir;
    const initialPage = document.querySelector(".nav-item.active")?.dataset.page || "overview";
    const sidebar = app.querySelector(".sidebar");
    const welcome = app.querySelector(".welcome");
    const stat = app.querySelector(".stat");

    report("Stitch sidebar theme applied",
      Boolean(sidebar) && (getComputedStyle(sidebar).backgroundImage.includes("linear-gradient") || getComputedStyle(sidebar).backgroundColor !== "rgba(0, 0, 0, 0)"),
      sidebar ? getComputedStyle(sidebar).backgroundColor : "sidebar missing");
    report("Executive hero and KPI cards rendered",
      Boolean(welcome && stat && app.querySelectorAll(".stat").length >= 2));
    report("Navigation and main content are present",
      Boolean(app.querySelector("#nav") && app.querySelector("#mainContent") && app.querySelector("#pageTitle")));

    const navButtons = [...app.querySelectorAll("#nav button[data-page]")].filter(button =>
      !button.hidden && button.dataset.page !== "security" && button.dataset.page !== "currency"
    );
    let navigationPassed = 0;
    for (const button of navButtons) {
      const page = button.dataset.page;
      const target = document.getElementById("page-" + page);
      if (!target) continue;
      button.click();
      await wait(45);
      if (!target.classList.contains("hidden") &&
          document.querySelector('.nav-item.active[data-page="' + page + '"]')) navigationPassed++;
    }
    report("Read-only section navigation", navButtons.length > 0 && navigationPassed === navButtons.filter(b => document.getElementById("page-" + b.dataset.page)).length,
      navigationPassed + "/" + navButtons.filter(b => document.getElementById("page-" + b.dataset.page)).length + " sections");

    const langButton = document.getElementById("langBtn");
    if (langButton) {
      langButton.click();
      await wait(40);
      const toggled = root.dir !== initialDir;
      langButton.click();
      await wait(40);
      report("Arabic / English direction toggle", toggled && root.dir === initialDir, root.dir.toUpperCase());
    } else {
      report("Arabic / English direction toggle", false, "language control missing");
    }

    const overflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
    report("No page-level horizontal overflow", overflow <= 2, overflow + "px");

    const activeButton = app.querySelector('.nav-item[data-page="' + initialPage + '"]');
    if (activeButton) activeButton.click();
    else app.querySelector('.nav-item[data-page="overview"]')?.click();

    const summary = {
      authenticated: true,
      passed: results.filter(item => item.ok).length,
      failed: results.filter(item => !item.ok).length,
      results: results.map(({name, ok, detail}) => ({name, ok, detail})),
      readOnly: true,
      completedAt: new Date().toISOString()
    };
    window.__ADHQ_VISUAL_QA__ = summary;
    panel.dataset.completed = "true";
    panel.insertAdjacentHTML("beforeend",
      '<button type="button" id="adhqQaCopy" style="margin-top:9px;padding:7px 10px;border:1px solid #D3D8D4;border-radius:7px;background:#F7F6F1;color:#172438;cursor:pointer">Copy QA report</button>');
    document.getElementById("adhqQaCopy").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(JSON.stringify(window.__ADHQ_VISUAL_QA__, null, 2));
        document.getElementById("adhqQaCopy").textContent = "Copied";
      } catch {
        document.getElementById("adhqQaCopy").textContent = "Copy unavailable";
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
})();