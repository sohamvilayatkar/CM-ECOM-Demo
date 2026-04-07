import { getUser } from "./auth.js";

function baseHeaders() {
  const u = getUser();
  return {
    "Content-Type": "application/json",
    ...(u ? { "x-demo-role": u.role, "x-demo-email": u.email } : {})
  };
}

async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(path, {
    method,
    headers: baseHeaders(),
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  // Products
  listProducts: () => request("/products"),
  getProduct: (id) => request(`/products/${encodeURIComponent(id)}`),
  addProduct: (p) => request("/products", { method: "POST", body: p }),
  updateProduct: (id, patch) => request(`/products/${encodeURIComponent(id)}`, { method: "PUT", body: patch }),
  deleteProduct: (id) => request(`/products/${encodeURIComponent(id)}`, { method: "DELETE" }),

  // Orders
  listOrders: () => request("/orders"),
  createOrder: (o) => request("/orders", { method: "POST", body: o }),
  updateOrder: (id, patch) => request(`/orders/${encodeURIComponent(id)}`, { method: "PUT", body: patch })
};

