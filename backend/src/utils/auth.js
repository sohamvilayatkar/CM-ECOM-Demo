/**
 * Demo-only authorization.
 *
 * The frontend sends a role via the `x-demo-role` header after a hardcoded login.
 * This is NOT secure and is intentionally simplified for a prototype.
 */

export function getRole(req) {
  const role = String(req.header("x-demo-role") || "").toLowerCase();
  if (role === "supplier" || role === "customer") return role;
  return "anonymous";
}

export function requireSupplier(req, res, next) {
  const role = getRole(req);
  if (role !== "supplier") {
    return res.status(403).json({ error: "Supplier role required." });
  }
  next();
}

