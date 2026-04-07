import { getUser, logout } from "./auth.js";
import { getCartCount } from "./cart.js";

export function money(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return "$0.00";
  return `$${num.toFixed(2)}`;
}

export function setAlert(container, { type = "info", message }) {
  container.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

export function renderNavbar(active) {
  const u = getUser();
  const cartCount = getCartCount();

  const nav = document.getElementById("app-navbar");
  if (!nav) return;

  const isSupplier = u?.role === "supplier";
  const dashboardLink = isSupplier
    ? `<li class="nav-item"><a class="nav-link ${active === "dashboard" ? "active" : ""}" href="/dashboard.html">Dashboard</a></li>`
    : "";

  nav.innerHTML = `
  <nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top">
    <div class="container">
      <a class="navbar-brand" href="/">BuildMart</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMain" aria-controls="navMain" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navMain">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
          <li class="nav-item"><a class="nav-link ${active === "home" ? "active" : ""}" href="/">Home</a></li>
          <li class="nav-item"><a class="nav-link ${active === "cart" ? "active" : ""}" href="/cart.html">Cart <span class="badge text-bg-primary ms-1">${cartCount}</span></a></li>
          ${dashboardLink}
        </ul>
        <div class="d-flex align-items-center gap-2">
          ${
            u
              ? `<span class="small muted">Signed in as <strong>${u.name}</strong> (${u.role})</span>
                 <button id="btnLogout" class="btn btn-outline-secondary btn-sm">Logout</button>`
              : `<a class="btn btn-primary btn-sm" href="/login.html">Login</a>`
          }
        </div>
      </div>
    </div>
  </nav>
  `;

  const btn = document.getElementById("btnLogout");
  if (btn) {
    btn.addEventListener("click", () => {
      logout();
      window.location.href = "/";
    });
  }
}

export function requireRole(role) {
  const u = getUser();
  if (!u) {
    window.location.href = "/login.html";
    return null;
  }
  if (role && u.role !== role) {
    window.location.href = "/";
    return null;
  }
  return u;
}

export function qs(name) {
  return new URLSearchParams(window.location.search).get(name);
}

