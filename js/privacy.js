/* ==========================================================================
   AMR Privacy Policy — Language Toggle (EN / RU) & URL Sync (?lang=en|ru)
   ========================================================================== */

(function () {
  function setLanguage(lang) {
    const normalized = lang === "ru" ? "ru" : "en";
    document.documentElement.lang = normalized;

    document.querySelectorAll("[data-lang-pane]").forEach((el) => {
      el.hidden = el.getAttribute("data-lang-pane") !== normalized;
    });

    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      const isActive = btn.getAttribute("data-set-lang") === normalized;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    try {
      const url = new URL(window.location.href);
      if (normalized === "ru") {
        url.searchParams.set("lang", "ru");
      } else {
        url.searchParams.delete("lang");
      }
      window.history.replaceState({}, "", url.toString());
    } catch (_) {
      // Ignore file:// URL history errors
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("lang") === "ru" ? "ru" : "en";
    setLanguage(initial);

    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setLanguage(btn.getAttribute("data-set-lang") || "en");
      });
    });
  });
})();
