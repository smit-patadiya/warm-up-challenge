// Pure, deterministic logic — no DOM, no network. This is the testable "decision making":
// the grocery list and the budget verdict are computed here, not left to the model.

/** Escape user/model text before inserting into HTML. */
export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}

/**
 * Build the grocery list from the meal plan: flatten all ingredients, merge duplicates,
 * and mark items already in the pantry (cost 0).
 */
export function deriveGrocery(plan, pantryStr) {
  const have = String(pantryStr || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
  const map = {};
  ['breakfast', 'lunch', 'dinner'].forEach((k) => {
    (plan[k]?.ingredients || []).forEach((i) => {
      const key = (i.name || '').toLowerCase().trim();
      if (!key) return;
      const owned = have.some((h) => key.includes(h) || h.includes(key));
      if (map[key]) {
        map[key].qty += ' + ' + (i.qty || '');
        map[key].approxCost += owned ? 0 : (+i.approxCost || 0);
      } else {
        map[key] = { item: i.name, qty: i.qty || '', approxCost: owned ? 0 : (+i.approxCost || 0), have: owned };
      }
    });
  });
  return Object.values(map);
}

/** Sum the cost of to-buy items and decide budget feasibility. */
export function computeBudget(grocery, limit) {
  const total = Math.round(grocery.filter((x) => !x.have).reduce((s, x) => s + x.approxCost, 0));
  const feasible = total <= limit;
  return { total, limit, feasible, overBy: feasible ? 0 : total - limit };
}
