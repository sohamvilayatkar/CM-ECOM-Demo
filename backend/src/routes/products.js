import express from "express";
import { addProduct, deleteProduct, getAllProducts, getProductById, updateProduct } from "../data/store.js";
import { requireSupplier } from "../utils/auth.js";

export const productsRouter = express.Router();

// GET /products
productsRouter.get("/", (req, res) => {
  res.json({ products: getAllProducts() });
});

// GET /products/:id
productsRouter.get("/:id", (req, res) => {
  const p = getProductById(req.params.id);
  if (!p) return res.status(404).json({ error: "Product not found." });
  res.json({ product: p });
});

// POST /products (supplier only)
productsRouter.post("/", requireSupplier, (req, res) => {
  const { name, unit, pricePerUnit, imageUrl, description, specifications } = req.body || {};

  if (!name || !unit || pricePerUnit === undefined) {
    return res.status(400).json({ error: "name, unit, pricePerUnit are required." });
  }

  const created = addProduct({
    name: String(name),
    unit: String(unit),
    pricePerUnit: Number(pricePerUnit),
    imageUrl: imageUrl ? String(imageUrl) : "https://placehold.co/640x420/EEE/333?text=Product",
    description: description ? String(description) : "",
    specifications: Array.isArray(specifications) ? specifications.map(String) : []
  });

  res.status(201).json({ product: created });
});

// PUT /products/:id (supplier only)
productsRouter.put("/:id", requireSupplier, (req, res) => {
  const patch = req.body || {};
  const updated = updateProduct(req.params.id, patch);
  if (!updated) return res.status(404).json({ error: "Product not found." });
  res.json({ product: updated });
});

// DELETE /products/:id (supplier only)
productsRouter.delete("/:id", requireSupplier, (req, res) => {
  const ok = deleteProduct(req.params.id);
  if (!ok) return res.status(404).json({ error: "Product not found." });
  res.json({ ok: true });
});

