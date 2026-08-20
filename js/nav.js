/* =====================================================================
   nav.js — shared chrome behavior for every app page (pages/*.html)
   Nav markup itself is static HTML in each page (plain multi-page site,
   no templating engine); this script only handles the interactive bits:
   - gate the page behind login (redirect to login.html if logged out)
   - highlight the current page in sidebar + mobile tab bar
   - show the logged-in user's name + points balance in the sidebar footer
   - wire the language toggle
   - wire the sidebar/profile "Log out" buttons
   - wire the mobile nav drawer (menu button opens the sidebar as an
     off-canvas panel; backdrop / close button / Escape / any nav link
     closes it) — below 980px the sidebar isn't in-flow, so this is the
     only way to reach the 7 destinations not on the 5-item tab bar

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

  function wireMobileDrawer() {
    const sidebar = document.querySelector(".sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const openBtn = document.getElementById("menu-toggle");
    const closeBtn = document.getElementById("sidebar-close");
    if (!sidebar || !backdrop || !openBtn) return;

    function openDrawer() {
      sidebar.classList.add("open");
      backdrop.classList.add("open");
      openBtn.setAttribute("aria-expanded", "true");
    }
    function closeDrawer() {
      sidebar.classList.remove("open");
      backdrop.classList.remove("open");
      openBtn.setAttribute("aria-expanded", "false");
    }

    openBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });
    // Navigating via a drawer link unloads the page anyway, but close it
    // first so a bfcache/back-navigation doesn't restore it mid-open.
    sidebar.querySelectorAll(".nav-link, .back-to-site").forEach(link => {
      link.addEventListener("click", closeDrawer);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof requireAuth === "function" && requireAuth()) return; // redirecting to login.html
    highlightActiveNav();
    fillUserInfo();
    wireLangToggle();
    wireLogoutButtons();
    wireMobileDrawer();
  });
})();
