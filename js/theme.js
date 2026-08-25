/* =====================================================================
   theme.js — light/dark mode toggle, shared by every page.

   Applying a *saved* theme happens synchronously in a tiny inline script
   at the top of each page's <head> (before the stylesheets load), so
   there's no flash of the wrong theme on load. This file only has to:
   - wire up #theme-toggle's click handler
   - keep its icon + aria-pressed state in sync
   - persist the choice to localStorage so the inline snippet picks it
     up next visit

   With no saved preference at all, the CSS itself falls back to the OS
   `prefers-color-scheme` (see base.css) — this script doesn't need to
   know or care about that until the user actually clicks the toggle.
   ===================================================================== */

(function () {
  var STORAGE_KEY = "jac-theme";

  function currentTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  }

  function wireToggle(btn) {
    btn.setAttribute("aria-pressed", currentTheme() === "dark" ? "true" : "false");
    btn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* private mode, etc. */ }
      btn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("#theme-toggle, .theme-toggle").forEach(wireToggle);
  });
})();
