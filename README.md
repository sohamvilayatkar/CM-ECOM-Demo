## Construction Material E‑Commerce (Demo Prototype)

Prototype e-commerce website for a construction material shop (cement, sand, bricks, steel, etc.) with:
- **No database** (in-memory backend state + localStorage cart/auth)
- **Two roles**: Customer and Supplier (Admin)
- **Products + Cart + Checkout** with configurable **25–28% advance payment**
- **Supplier dashboard** for product CRUD + order status/payment management

---

### Project structure

- `frontend/`: HTML + Bootstrap + modular JS (ES modules)
- `backend/`: Node.js + Express API (mock data in memory)

---

### Demo login accounts

- **Customer**: `customer@example.com` / `1234`
- **Supplier (Admin)**: `supplier@example.com` / `1234`

---

### Run locally (Windows / PowerShell)

Requirements: **Node.js 18+**

From the project root:

```powershell
cd .\backend
npm install
npm run dev
```

Then open:
- **Frontend + API**: `http://localhost:4000`

---

### API endpoints (no database)

The backend exposes the required endpoints:
- `GET /products`
- `POST /products`
- `PUT /products/:id`
- `DELETE /products/:id`
- `GET /orders`
- `POST /orders`
- `PUT /orders/:id`

Notes:
- Product & order updates are **supplier-only** (demo check via `x-demo-role` header sent by the frontend after login).
- The backend also provides `/api/*` aliases (same routes) if you prefer a prefix.

---

### Payment logic (demo)

- When an order is placed: **advance (25–28%) is paid**, remaining is **pending**
- When supplier marks an order as **Delivered**: dashboard enables **Complete payment**
- When supplier clicks **Complete payment**: remaining is marked **paid** and status becomes **Payment Completed**

