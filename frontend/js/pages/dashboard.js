import { api } from "../api.js";
import { money, renderNavbar, requireRole, setAlert } from "../ui.js";

requireRole("supplier");
renderNavbar("dashboard");

const alertBox = document.getElementById("alert");

const refreshBtn = document.getElementById("refresh");
const addProductBtn = document.getElementById("addProductBtn");

const productsTbody = document.getElementById("productsTbody");
const ordersTbody = document.getElementById("ordersTbody");

const modalEl = document.getElementById("productModal");
const modal = new bootstrap.Modal(modalEl);
const productModalTitle = document.getElementById("productModalTitle");
const productForm = document.getElementById("productForm");

const f_id = document.getElementById("p_id");
const f_name = document.getElementById("p_name");
const f_unit = document.getElementById("p_unit");
const f_price = document.getElementById("p_price");
const f_image = document.getElementById("p_image");
const f_desc = document.getElementById("p_desc");
const f_specs = document.getElementById("p_specs");
const saveProductBtn = document.getElementById("saveProduct");

let products = [];
let orders = [];

function openProductModal(p) {
  if (!p) {
    productModalTitle.textContent = "Add product";
    f_id.value = "";
    f_name.value = "";
    f_unit.value = "";
    f_price.value = "";
    f_image.value = "https://placehold.co/640x420/EEE/333?text=Product";
    f_desc.value = "";
    f_specs.value = "";
  } else {
    productModalTitle.textContent = "Edit product";
    f_id.value = p.id;
    f_name.value = p.name || "";
    f_unit.value = p.unit || "";
    f_price.value = String(p.pricePerUnit ?? "");
    f_image.value = p.imageUrl || "";
    f_desc.value = p.description || "";
    f_specs.value = (p.specifications || []).join("\n");
  }
  modal.show();
}

function renderProducts() {
  productsTbody.innerHTML = products
    .map(
      (p) => `
    <tr>
      <td>
        <div class="d-flex gap-2 align-items-center">
          <img src="${p.imageUrl}" alt="${p.name}" style="width: 44px; height: 44px; object-fit: cover" class="rounded border" />
          <div>
            <div class="fw-semibold">${p.name}</div>
            <div class="small muted">${(p.description || "").slice(0, 70)}${(p.description || "").length > 70 ? "…" : ""}</div>
          </div>
        </div>
      </td>
      <td>${p.unit}</td>
      <td class="text-end">${money(p.pricePerUnit)}</td>
      <td>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-primary btn-sm" data-edit="${p.id}">Edit</button>
          <button class="btn btn-outline-danger btn-sm" data-del="${p.id}">Delete</button>
        </div>
      </td>
    </tr>
  `
    )
    .join("");

  productsTbody.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = products.find((x) => x.id === btn.getAttribute("data-edit"));
      openProductModal(p);
    });
  });

  productsTbody.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-del");
      const p = products.find((x) => x.id === id);
      if (!confirm(`Delete "${p?.name || id}"?`)) return;
      try {
        await api.deleteProduct(id);
        setAlert(alertBox, { type: "success", message: "Product deleted." });
        await load();
      } catch (e) {
        setAlert(alertBox, { type: "danger", message: e.message });
      }
    });
  });
}

function orderItemsSummary(o) {
  const n = (o.items || []).reduce((sum, it) => sum + Number(it.qty || 0), 0);
  return `${n} item(s)`;
}

function renderOrders() {
  ordersTbody.innerHTML = orders
    .map((o) => {
      const canComplete = o.status === "Delivered" && !o.payment?.paidRemaining;
      return `
      <tr>
        <td>
          <div class="fw-semibold">${o.id}</div>
          <div class="small muted">${new Date(o.createdAt).toLocaleString()} · ${orderItemsSummary(o)}</div>
        </td>
        <td>
          <div class="fw-semibold">${o.customer?.name || "—"}</div>
          <div class="small muted">${o.customer?.email || ""}</div>
        </td>
        <td class="text-end">${money(o.totals?.totalAmount)}</td>
        <td class="text-end">${money(o.payment?.advanceAmount)} <span class="badge text-bg-success ms-1">Paid</span></td>
        <td class="text-end">${money(o.payment?.remainingAmount)} ${
          o.payment?.paidRemaining ? `<span class="badge text-bg-success ms-1">Paid</span>` : `<span class="badge text-bg-warning ms-1">Pending</span>`
        }</td>
        <td style="min-width: 160px">
          <select class="form-select form-select-sm" data-status="${o.id}">
            ${["Pending", "Shipped", "Delivered", "Payment Completed"]
              .map((s) => `<option value="${s}" ${s === o.status ? "selected" : ""}>${s}</option>`)
              .join("")}
          </select>
        </td>
        <td>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-primary btn-sm" data-save-status="${o.id}">Update status</button>
            <button class="btn btn-success btn-sm" data-complete="${o.id}" ${canComplete ? "" : "disabled"}>Complete payment</button>
          </div>
        </td>
      </tr>
      `;
    })
    .join("");

  ordersTbody.querySelectorAll("[data-save-status]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-save-status");
      const select = ordersTbody.querySelector(`[data-status="${id}"]`);
      const status = select?.value;
      try {
        await api.updateOrder(id, { status });
        setAlert(alertBox, { type: "success", message: "Order updated." });
        await load();
      } catch (e) {
        setAlert(alertBox, { type: "danger", message: e.message });
      }
    });
  });

  ordersTbody.querySelectorAll("[data-complete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-complete");
      try {
        await api.updateOrder(id, { completePayment: true });
        setAlert(alertBox, { type: "success", message: "Remaining payment marked as paid." });
        await load();
      } catch (e) {
        setAlert(alertBox, { type: "danger", message: e.message });
      }
    });
  });
}

productForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    saveProductBtn.disabled = true;
    saveProductBtn.textContent = "Saving...";

    const payload = {
      name: String(f_name.value || "").trim(),
      unit: String(f_unit.value || "").trim(),
      pricePerUnit: Number(f_price.value),
      imageUrl: String(f_image.value || "").trim() || "https://placehold.co/640x420/EEE/333?text=Product",
      description: String(f_desc.value || "").trim(),
      specifications: String(f_specs.value || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
    };

    if (!payload.name || !payload.unit || !Number.isFinite(payload.pricePerUnit)) {
      setAlert(alertBox, { type: "warning", message: "Please provide name, unit, and a valid price." });
      return;
    }

    if (f_id.value) {
      await api.updateProduct(f_id.value, payload);
      setAlert(alertBox, { type: "success", message: "Product updated." });
    } else {
      await api.addProduct(payload);
      setAlert(alertBox, { type: "success", message: "Product added." });
    }
    modal.hide();
    await load();
  } catch (e2) {
    setAlert(alertBox, { type: "danger", message: e2.message });
  } finally {
    saveProductBtn.disabled = false;
    saveProductBtn.textContent = "Save";
  }
});

addProductBtn.addEventListener("click", () => openProductModal(null));
refreshBtn.addEventListener("click", () => load());

async function load() {
  try {
    productsTbody.innerHTML = `<tr><td colspan="4" class="muted">Loading products...</td></tr>`;
    ordersTbody.innerHTML = `<tr><td colspan="7" class="muted">Loading orders...</td></tr>`;

    const [pRes, oRes] = await Promise.all([api.listProducts(), api.listOrders()]);
    products = pRes.products || [];
    orders = oRes.orders || [];

    renderProducts();
    renderOrders();
  } catch (e) {
    setAlert(alertBox, { type: "danger", message: e.message });
  }
}

load();

