/* =====================================================================
   nav.js — shared chrome behavior for every app page (pages/*.html)
   Nav markup itself is static HTML in each page (plain multi-page site,
   no templating engine); this script only handles the interactive bits:
   - gate the page behind login (redirect to login.html if logged out)
   - highlight the current page in sidebar + mobile tab bar
   - show the logged-in user's name + points balance in the sidebar footer
   - wire the language toggle
   - wire the sidebar/profile "Log out" buttons

   Note: this runs on DOMContentLoaded, same as every other script on the
   page (interactions.js included) — the auth redirect below happens after
   the page has already painted, so there's a brief flash of the page
   before an unauthenticated visitor is bounced to login.html. Fine for a
   front-end demo; a real app would gate this earlier (e.g. server-side).
   ===================================================================== */

(function () {
  function highlightActiveNav() {
    const page = document.body.dataset.page;
    if (!page) return;
    document.querySelectorAll("[data-route]").forEach(el => {
      el.classList.toggle("active", el.dataset.route === page);
    });
  }

  function fillUserInfo() {
    if (typeof getCurrentUser !== "function") return;
    const user = getCurrentUser();

    const nameEl = document.getElementById("sidebar-user-name");
    if (nameEl) nameEl.textContent = user ? user.name : "Guest";

    const ptsEl = document.getElementById("sidebar-points");
    if (ptsEl && typeof DB !== "undefined") {
      ptsEl.textContent = DB.user.points.toLocaleString() + " pts";
    }
  }

  function wireLangToggle() {
    document.querySelectorAll(".lang-toggle button").forEach(btn => {
      btn.addEventListener("click", () => {
        btn.parentElement.querySelectorAll("button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });
  }

  function wireLogoutButtons() {
    document.querySelectorAll("#sidebar-logout, #profile-logout").forEach(btn => {
      btn.addEventListener("click", () => {
        if (typeof logout === "function") logout();
        window.location.href = "login.html";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof requireAuth === "function" && requireAuth()) return; // redirecting to login.html
    highlightActiveNav();
    fillUserInfo();
    wireLangToggle();
    wireLogoutButtons();
  });
})();
