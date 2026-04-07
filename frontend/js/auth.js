import { readJson, writeJson } from "./storage.js";

const KEY = "demoUser";

const HARD_CODED_USERS = [
  { role: "customer", email: "customer@example.com", password: "1234", name: "Demo Customer" },
  { role: "supplier", email: "supplier@example.com", password: "1234", name: "Demo Supplier" }
];

export function getUser() {
  return readJson(KEY, null);
}

export function isLoggedIn() {
  return !!getUser();
}

export function login(email, password) {
  const e = String(email || "").toLowerCase().trim();
  const p = String(password || "").trim();

  const u = HARD_CODED_USERS.find((x) => x.email === e && x.password === p);
  if (!u) return { ok: false, error: "Invalid credentials. Try the demo accounts." };

  const user = { email: u.email, role: u.role, name: u.name };
  writeJson(KEY, user);
  return { ok: true, user };
}

export function logout() {
  localStorage.removeItem(KEY);
}

