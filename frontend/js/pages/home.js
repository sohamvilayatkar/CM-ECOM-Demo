import { api } from "../api.js";
import { addToCart } from "../cart.js";
import { renderNavbar, setAlert, money } from "../ui.js";

renderNavbar("home");

const grid = document.getElementById("grid");
const alertBox = document.getElementById("alert");
const search = document.getElementById("search");

let all = [];

function render(products) {
  grid.innerHTML = products
    .map(
      (p) => `
    <div class="col-12 col-sm-6 col-lg-4">
      <div class="card product-card h-100">
        <img src="${p.imageUrl}" class="card-img-top" alt="${p.name}" style="height: 200px; object-fit: cover" />
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <h5 class="card-title mb-1">${p.name}</h5>
            <span class="badge text-bg-light border">${money(p.pricePerUnit)}/${p.unit}</span>
          </div>
          <p class="card-text muted">${p.description || ""}</p>
          <div class="mt-auto d-flex gap-2">
            <a class="btn btn-outline-primary w-50" href="/product.html?id=${encodeURIComponent(p.id)}">Details</a>
            <button class="btn btn-primary w-50" data-add="${p.id}">Add to cart</button>
          </div>
        </div>
      </div>
    </div>
  `
    )
    .join("");

  grid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart(btn.getAttribute("data-add"), 1);
      renderNavbar("home");
      setAlert(alertBox, { type: "success", message: "Added to cart." });
    });
  });
}

async function load() {
  try {
    const { products } = await api.listProducts();
    all = products || [];
    render(all);
  } catch (e) {
    setAlert(alertBox, { type: "danger", message: e.message });
  }
}

search.addEventListener("input", () => {
  const q = String(search.value || "").toLowerCase().trim();
  const filtered = !q ? all : all.filter((p) => p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q));
  render(filtered);
});

load();

