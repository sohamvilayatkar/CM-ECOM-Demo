/**
 * In-memory demo data store (NO database).
 * This resets when the server restarts (perfect for hackathon demos).
 */

import { newId } from "../utils/ids.js";
import { money } from "../utils/money.js";

export const users = [
  { id: "u_customer", role: "customer", email: "customer@example.com", password: "1234", name: "Demo Customer" },
  { id: "u_supplier", role: "supplier", email: "supplier@example.com", password: "1234", name: "Demo Supplier" }
];

export const products = [
  {
    id: "p_cement_50kg",
    name: "Portland Cement (50kg bag)",
    unit: "bag",
    pricePerUnit: 12.5,
    imageUrl: "https://5.imimg.com/data5/ZZ/ZZ/STDPRD-427/ultratech-super-cement-opc-53-grade-50-kg.jpg",
    description: "General-purpose Portland cement suitable for most concrete works.",
    specifications: ["Grade: OPC 43", "Net weight: 50kg", "Storage: keep dry"]
  },
  {
    id: "p_sand_1ton",
    name: "River Sand (1 ton)",
    unit: "ton",
    pricePerUnit: 28.0,
    imageUrl: "https://5.imimg.com/data5/SELLER/Default/2024/7/437623739/IW/OT/KF/218184155/river-sand-500x500.jpg",
    description: "Washed river sand for plastering and concrete mixing.",
    specifications: ["Moisture: low", "Use: plastering, RCC", "Delivery: bulk"]
  },
  {
    id: "p_bricks_100",
    name: "Clay Bricks (Pack of 100)",
    unit: "pack",
    pricePerUnit: 9.99,
    imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhE8HjUeFn-uHwYcCKGaHRpiSmXKm2pp6j8Q&s",
    description: "Standard fired clay bricks. Consistent size for easy masonry work.",
    specifications: ["Size: 190×90×90mm", "Compressive strength: standard", "Color: red"]
  },
  {
    id: "p_steel_12mm",
    name: "Steel Rods TMT (12mm, 1 ton)",
    unit: "ton",
    pricePerUnit: 720.0,
    imageUrl: "https://5.imimg.com/data5/SELLER/Default/2021/1/VF/SU/FF/113309011/ms-square-rod-500x500.jpg",
    description: "High-strength TMT steel rods for reinforced concrete structures.",
    specifications: ["Diameter: 12mm", "Grade: Fe500", "Certification: mill-tested"]
  }
];

export const orders = [];

function seedDemoOrders() {
  const cement = products.find((p) => p.id === "p_cement_50kg");
  const bricks = products.find((p) => p.id === "p_bricks_100");
  if (!cement || !bricks) return;

  const order1 = createOrder({
    customer: { id: "u_customer", name: "Demo Customer", email: "customer@example.com", phone: "+1 555 0100", address: "123 Demo Street" },
    items: [
      { productId: cement.id, qty: 20, unitPrice: cement.pricePerUnit },
      { productId: bricks.id, qty: 5, unitPrice: bricks.pricePerUnit }
    ],
    advancePercent: 26
  });
  order1.status = "Shipped";

  const order2 = createOrder({
    customer: { id: "u_customer", name: "Demo Customer", email: "customer@example.com", phone: "+1 555 0100", address: "123 Demo Street" },
    items: [{ productId: bricks.id, qty: 10, unitPrice: bricks.pricePerUnit }],
    advancePercent: 25
  });
  order2.status = "Delivered";

  orders.push(order1, order2);
}

export function getAllProducts() {
  return products;
}

export function getProductById(id) {
  return products.find((p) => p.id === id) || null;
}

export function addProduct(input) {
  const p = {
    id: newId("p"),
    name: input.name,
    unit: input.unit,
    pricePerUnit: Number(input.pricePerUnit),
    imageUrl: input.imageUrl,
    description: input.description,
    specifications: Array.isArray(input.specifications) ? input.specifications : []
  };
  products.unshift(p);
  return p;
}

export function updateProduct(id, patch) {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const current = products[idx];
  const next = {
    ...current,
    ...patch
  };
  if (patch.pricePerUnit !== undefined) next.pricePerUnit = Number(patch.pricePerUnit);
  if (patch.specifications !== undefined && !Array.isArray(patch.specifications)) next.specifications = [];
  products[idx] = next;
  return next;
}

export function deleteProduct(id) {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  products.splice(idx, 1);
  return true;
}

export function getAllOrders() {
  return orders;
}

export function getOrderById(id) {
  return orders.find((o) => o.id === id) || null;
}

export function createOrder({ customer, items, advancePercent }) {
  const total = items.reduce((sum, it) => sum + Number(it.unitPrice) * Number(it.qty), 0);
  const advPct = Number(advancePercent);
  const advanceAmount = money((total * advPct) / 100);
  const remainingAmount = money(total - advanceAmount);

  return {
    id: newId("o"),
    createdAt: new Date().toISOString(),
    status: "Pending",
    customer,
    items,
    totals: {
      totalAmount: money(total),
      currency: "USD"
    },
    payment: {
      advancePercent: advPct,
      advanceAmount,
      remainingAmount,
      paidAdvance: true,
      paidRemaining: false
    }
  };
}

export function addOrder(order) {
  orders.unshift(order);
  return order;
}

export function updateOrder(id, patch) {
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  const current = orders[idx];
  orders[idx] = { ...current, ...patch };
  return orders[idx];
}

export function completeRemainingPayment(id) {
  const o = getOrderById(id);
  if (!o) return null;
  o.payment.paidRemaining = true;
  o.status = "Payment Completed";
  return o;
}

seedDemoOrders();

