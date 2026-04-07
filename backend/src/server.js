import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { productsRouter } from "./routes/products.js";
import { ordersRouter } from "./routes/orders.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// API (spec routes)
app.get("/health", (req, res) => res.json({ ok: true, time: new Date().toISOString() }));
app.use("/products", productsRouter);
app.use("/orders", ordersRouter);

// API aliases (handy if you prefer a prefix)
app.get("/api/health", (req, res) => res.json({ ok: true, time: new Date().toISOString() }));
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);

// Serve frontend (static) from ../frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, "..", "..", "frontend");
app.use(express.static(frontendDir));

// SPA-ish fallback (keeps direct links working for this multi-page demo too)
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendDir, "index.html"));
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Demo server running on http://localhost:${PORT}`);
});

