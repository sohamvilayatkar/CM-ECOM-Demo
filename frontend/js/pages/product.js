import { api } from "../api.js";
import { addToCart } from "../cart.js";
import { money, qs, renderNavbar, setAlert } from "../ui.js";

renderNavbar();

const alertBox = document.getElementById("alert");
const content = document.getElementById("content");

async function load() {
  const id = qs("id");
  if (!id) {
    setAlert(alertBox, { type: "danger", message: "Missing product id." });
    return;
  }

  try {
    const { product } = await api.getProduct(id);

    content.innerHTML = `
      <div class="row g-0">
        <div class="col-md-6">
          <img src="${product.imageUrl}" alt="${product.name}" class="img-fluid w-100" style="height: 100%; object-fit: cover; max-height: 420px" />
        </div>
        <div class="col-md-6">
          <div class="card-body">
            <h1 class="h4">${product.name}</h1>
            <div class="d-flex align-items-center gap-2 mb-2">
              <span class="price">${money(product.pricePerUnit)}</span>
              <span class="muted">/ ${product.unit}</span>
            </div>
            <p class="muted">${product.description || ""}</p>

            <div class="mb-3">
              <div class="fw-semibold mb-1">Specifications</div>
              <ul class="mb-0">
                ${(product.specifications || []).map((s) => `<li>${s}</li>`).join("") || "<li class='muted'>No specs provided.</li>"}
              </ul>
            </div>

            <div class="d-flex gap-2 align-items-end">
              <div style="max-width: 140px" class="w-100">
                <label class="form-label">Quantity</label>
                <input id="qty" class="form-control" type="number" min="1" value="1" />
              </div>
              <button id="add" class="btn btn-primary w-100">Add to Cart</button>
              <a class="btn btn-outline-secondary w-100" href="/cart.html">Go to Cart</a>
            </div>
          </div>
        </div>
      </div>
    `;

    content.querySelector("#add").addEventListener("click", () => {
      const qty = Number(content.querySelector("#qty").value || 1);
      addToCart(product.id, qty);
      renderNavbar();
      setAlert(alertBox, { type: "success", message: "Added to cart." });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  } catch (e) {
    setAlert(alertBox, { type: "danger", message: e.message });
  }
}

load();

