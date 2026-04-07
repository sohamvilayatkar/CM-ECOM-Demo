import { api } from "../api.js";
import { getUser } from "../auth.js";
import { clearCart, getCart, removeFromCart, updateQty } from "../cart.js";
import { money, renderNavbar, setAlert } from "../ui.js";

renderNavbar("cart");

const alertBox = document.getElementById("alert");
const cartItems = document.getElementById("cartItems");
const empty = document.getElementById("empty");

const totalEl = document.getElementById("total");
const advPct = document.getElementById("advPct");
const advPctLabel = document.getElementById("advPctLabel");
const advanceEl = document.getElementById("advance");
const remainingEl = document.getElementById("remaining");

const nameEl = document.getElementById("name");
const phoneEl = document.getElementById("phone");
const addressEl = document.getElementById("address");
const placeOrderBtn = document.getElementById("placeOrder");

const u = getUser();
if (u?.role === "customer") {
  nameEl.value = u.name || "";
}

let productsById = new Map();

function computeTotal(cart) {
  return cart.reduce((sum, it) => {
    const p = productsById.get(it.productId);
    return sum + (p ? Number(p.pricePerUnit) * Number(it.qty) : 0);
  }, 0);
}

function updateCheckout(cart) {
  const total = computeTotal(cart);
  const pct = Number(advPct.value);
  advPctLabel.textContent = `${pct}%`;
  const advance = (total * pct) / 100;
  const remaining = total - advance;

  totalEl.textContent = money(total);
  advanceEl.textContent = money(advance);
  remainingEl.textContent = money(remaining);

  const canPlace = cart.length > 0 && String(nameEl.value || "").trim() && u?.role === "customer";
  placeOrderBtn.disabled = !canPlace;
}

function render(cart) {
  if (cart.length === 0) {
    cartItems.innerHTML = "";
    empty.style.display = "block";
  } else {
    empty.style.display = "none";
  }

  cartItems.innerHTML = cart
    .map((it) => {
      const p = productsById.get(it.productId);
      if (!p) return "";
      const line = Number(p.pricePerUnit) * Number(it.qty);
      return `
        <div class="d-flex gap-3 align-items-center border rounded p-2 bg-white">
          <img src="${p.imageUrl}" alt="${p.name}" style="width: 72px; height: 72px; object-fit: cover" class="rounded" />
          <div class="flex-grow-1">
            <div class="fw-semibold">${p.name}</div>
            <div class="small muted">${money(p.pricePerUnit)}/${p.unit}</div>
            <div class="small">Line total: <strong>${money(line)}</strong></div>
          </div>
          <div style="width: 120px">
            <input class="form-control" type="number" min="1" value="${it.qty}" data-qty="${p.id}" />
          </div>
          <button class="btn btn-outline-danger" data-remove="${p.id}">Remove</button>
        </div>
      `;
    })
    .join("");

  cartItems.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      removeFromCart(btn.getAttribute("data-remove"));
      renderNavbar("cart");
      sync();
    });
  });

  cartItems.querySelectorAll("[data-qty]").forEach((input) => {
    input.addEventListener("input", () => {
      updateQty(input.getAttribute("data-qty"), input.value);
      renderNavbar("cart");
      sync();
    });
  });

  updateCheckout(cart);
}

async function sync() {
  const cart = getCart();
  render(cart);
}

advPct.addEventListener("input", () => sync());
nameEl.addEventListener("input", () => sync());

placeOrderBtn.addEventListener("click", async () => {
  const cart = getCart();
  if (!u || u.role !== "customer") {
    setAlert(alertBox, { type: "warning", message: `Please <a href="/login.html">login</a> as a customer to place an order.` });
    return;
  }

  try {
    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = "Placing order...";

    const items = cart
      .map((it) => {
        const p = productsById.get(it.productId);
        if (!p) return null;
        return { productId: p.id, qty: it.qty, unitPrice: p.pricePerUnit };
      })
      .filter(Boolean);

    const advancePercent = Number(advPct.value);

    const { order } = await api.createOrder({
      customer: {
        id: u.email,
        name: String(nameEl.value || "").trim(),
        email: u.email,
        phone: String(phoneEl.value || "").trim(),
        address: String(addressEl.value || "").trim()
      },
      items,
      advancePercent
    });

    clearCart();
    renderNavbar("cart");
    setAlert(alertBox, {
      type: "success",
      message: `Order placed successfully. <strong>${money(order.payment.advanceAmount)}</strong> advance paid.`
    });
    await sync();
  } catch (e) {
    setAlert(alertBox, { type: "danger", message: e.message });
  } finally {
    placeOrderBtn.textContent = "Place order (pay advance)";
    await sync();
  }
});

async function load() {
  try {
    const { products } = await api.listProducts();
    productsById = new Map((products || []).map((p) => [p.id, p]));
    await sync();
  } catch (e) {
    setAlert(alertBox, { type: "danger", message: e.message });
  }
}

load();

