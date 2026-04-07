export function newId(prefix) {
  // Good enough for a demo (no collisions in typical hackathon usage).
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

