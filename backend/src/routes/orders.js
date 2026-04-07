import express from "express";
import { addOrder, completeRemainingPayment, createOrder, getAllOrders, getOrderById, updateOrder } from "../data/store.js";
import { getRole, requireSupplier } from "../utils/auth.js";

export const ordersRouter = express.Router();

const ALLOWED_STATUSES = ["Pending", "Shipped", "Delivered", "Payment Completed"];

// GET /orders
// - supplier: sees all orders
// - customer: sees only own orders (matched by email)
ordersRouter.get("/", (req, res) => {
  const role = getRole(req);
  const email = String(req.header("x-demo-email") || "").toLowerCase();

  const all = getAllOrders();
  const visible =
    role === "supplier"
      ? all
      : role === "customer"
        ? all.filter((o) => String(o.customer?.email || "").toLowerCase() === email)
        : [];

  res.json({ orders: visible });
});

// GET /orders/:id
ordersRouter.get("/:id", (req, res) => {
  const role = getRole(req);
  const email = String(req.header("x-demo-email") || "").toLowerCase();
  const o = getOrderById(req.params.id);
  if (!o) return res.status(404).json({ error: "Order not found." });

  if (role === "supplier") return res.json({ order: o });
  if (role === "customer" && String(o.customer?.email || "").toLowerCase() === email) return res.json({ order: o });

  return res.status(403).json({ error: "Not allowed." });
});

// POST /orders
ordersRouter.post("/", (req, res) => {
  const role = getRole(req);
  if (role !== "customer" && role !== "supplier") {
    return res.status(403).json({ error: "Login required." });
  }

  const { customer, items, advancePercent } = req.body || {};
  if (!customer?.name || !customer?.email || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "customer (name,email) and items[] are required." });
  }

  const adv = Number(advancePercent);
  if (!Number.isFinite(adv) || adv < 25 || adv > 28) {
    return res.status(400).json({ error: "advancePercent must be between 25 and 28 (demo rule)." });
  }

  const normalizedItems = items.map((it) => ({
    productId: String(it.productId),
    qty: Number(it.qty),
    unitPrice: Number(it.unitPrice)
  }));

  if (normalizedItems.some((it) => !it.productId || !Number.isFinite(it.qty) || it.qty <= 0 || !Number.isFinite(it.unitPrice) || it.unitPrice < 0)) {
    return res.status(400).json({ error: "Invalid items: productId, qty (>0), unitPrice (>=0) required." });
  }

  const o = createOrder({
    customer: {
      id: customer.id ? String(customer.id) : undefined,
      name: String(customer.name),
      email: String(customer.email),
      phone: customer.phone ? String(customer.phone) : "",
      address: customer.address ? String(customer.address) : ""
    },
    items: normalizedItems,
    advancePercent: adv
  });

  addOrder(o);
  res.status(201).json({ order: o });
});

// PUT /orders/:id
// Supplier-only updates:
// - update status
// - complete remaining payment (only after Delivered)
ordersRouter.put("/:id", requireSupplier, (req, res) => {
  const { status, completePayment } = req.body || {};
  const o = getOrderById(req.params.id);
  if (!o) return res.status(404).json({ error: "Order not found." });

  // Complete payment flow (only after Delivered)
  if (completePayment === true) {
    if (o.status !== "Delivered") {
      return res.status(400).json({ error: "Remaining payment can only be completed after status is Delivered." });
    }
    const updated = completeRemainingPayment(o.id);
    return res.json({ order: updated });
  }

  // Status update flow
  if (status !== undefined) {
    const nextStatus = String(status);
    if (!ALLOWED_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${ALLOWED_STATUSES.join(", ")}.` });
    }
    // Prevent moving away from Payment Completed (demo simplification).
    if (o.status === "Payment Completed" && nextStatus !== "Payment Completed") {
      return res.status(400).json({ error: "Cannot change status after Payment Completed." });
    }
    // If supplier sets Delivered, it only unlocks the payment button; it doesn't auto-pay remaining.
    const updated = updateOrder(o.id, { status: nextStatus });
    return res.json({ order: updated });
  }

  return res.status(400).json({ error: "Nothing to update. Provide status or completePayment." });
});

