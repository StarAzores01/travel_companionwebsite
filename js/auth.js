/* =====================================================================
   auth.js — minimal mock authentication for the front-end demo.
   Plaintext passwords in localStorage — fine for a UI/UX case study,
   NOT how real credentials should ever be handled.

   Storage:
     jacgo_users   — JSON array of {name,email,password}. Seeded once from
                     DB.users (data.js), then the source of truth from then
                     on, so signups survive a refresh even though data.js
                     itself is just a static file re-parsed on every load.
     jacgo_session — the logged-in user's email, or absent if logged out.

   requireAuth() is called from nav.js on every pages/*.html load (login.html
   and signup.html don't include nav.js, so they're exempt — as is index.html,
   which doesn't load auth.js at all).
   ===================================================================== */

const AUTH_USERS_KEY = "jacgo_users";
const AUTH_SESSION_KEY = "jacgo_session";

function seedUsers() {
  if (localStorage.getItem(AUTH_USERS_KEY)) return;
  const seed = (typeof DB !== "undefined" && DB.users) ? DB.users : [];
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(seed));
}

function getUsers() {
  seedUsers();
  try {
    return JSON.parse(localStorage.getItem(AUTH_USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

function login(email, password) {
  const users = getUsers();
  const match = users.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!match) return { ok: false, error: "Incorrect email or password." };
  localStorage.setItem(AUTH_SESSION_KEY, match.email);
  return { ok: true, user: match };
}

function signup(name, email, password) {
  const users = getUsers();
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, error: "An account with that email already exists." };
  }
  const user = { name, email, password };
  users.push(user);
  saveUsers(users);
  localStorage.setItem(AUTH_SESSION_KEY, user.email);
  return { ok: true, user };
}

function logout() {
  localStorage.removeItem(AUTH_SESSION_KEY);
}

function getCurrentUser() {
  const email = localStorage.getItem(AUTH_SESSION_KEY);
  if (!email) return null;
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

function requireAuth() {
  if (!getCurrentUser()) {
    const page = window.location.pathname.split("/").pop();
    window.location.href = `login.html?redirect=${encodeURIComponent(page)}`;
    return true; // redirecting — caller should stop doing further page setup
  }
  return false;
}
