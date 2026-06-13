// Static data + icons. No DOM, no logic — just constants the UI consumes.

export const ICONS = {
  student: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12.5V17c3 2.4 9 2.4 12 0v-4.5"/>',
  working: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect x="3" y="7" width="18" height="13" rx="1.5"/>',
  elderly: '<circle cx="12" cy="6" r="2.5"/><path d="M7 21v-1a5 5 0 0 1 10 0v1"/>',
  baby: '<circle cx="12" cy="12" r="9"/><path d="M9 12h.01M15 12h.01"/><path d="M9.5 15.8c1.5 1.2 3.5 1.2 5 0"/>',
  sick: '<path d="M12 4a2 2 0 0 0-2 2v8.2a4 4 0 1 0 4 0V6a2 2 0 0 0-2-2Z"/>',
  hat: '<path d="M6 13.9A4 4 0 0 1 7.4 6a5 5 0 0 1 9.2 0 4 4 0 0 1 1.4 7.9V21H6Z"/><path d="M6 17h12"/>',
  back: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  spark: '<path d="M12 3l1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3Z"/>',
  shop: '<path d="M6 2 4 6v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6l-2-4Z"/><path d="M4 6h16"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  flame: '<path d="M12 2C9 5.5 7 8.5 7 12a5 5 0 0 0 10 0c0-2-1-3.8-2.5-5.5C13.5 7.5 13 7 12 6 11.7 4.8 12 3 12 2Z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
};

/** Render an inline SVG icon by name. Inherits color via currentColor. */
export function ic(name, size) {
  return `<svg viewBox="0 0 24 24" width="${size || 18}" height="${size || 18}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

// Eater profiles. `rule` (soft bias) is sent to the model; hard rules are enforced via the prompt + dietary filters.
export const PROFILES = {
  student: { label: 'Student', short: 'Student', icon: 'student', budget: 200, rule: 'cheapest, quick, filling student meals', safe: false },
  working: { label: 'Working professional', short: 'Working', icon: 'working', budget: 300, rule: 'fast / prep-ahead / one-pot, lunch portable', safe: false },
  elderly: { label: 'Elderly person', short: 'Elderly', icon: 'elderly', budget: 300, rule: 'soft, low-salt, low-oil, well-cooked, easy to digest', safe: true, disc: 'General food suggestions, not medical advice — consult a professional.' },
  baby: { label: 'Baby (6-12 months)', short: 'Baby', icon: 'baby', budget: 200, rule: 'soft/mashed, single simple ingredients, NO salt, NO sugar, NO honey, no whole nuts', safe: true, disc: 'Not infant-nutrition advice — consult a pediatrician. No salt, sugar or honey.' },
  sick: { label: 'Sick / recovering person', short: 'Sick', icon: 'sick', budget: 250, rule: 'light, bland, hydrating, warm, easy to digest like khichdi or soup', safe: true, disc: 'General suggestions, not medical advice — see a doctor if symptoms persist.' },
};

// Offline sample plan — shown when no API key / function is available, so the UI never blanks.
export const DEMO = {
  plan: {
    breakfast: { name: 'Poha', timeMins: 10, ingredients: [{ name: 'Poha', qty: '1 cup', approxCost: 12 }, { name: 'Onion', qty: '1', approxCost: 0 }, { name: 'Peanuts', qty: '2 tbsp', approxCost: 8 }], steps: ['Rinse poha', 'Temper peanuts + onion', 'Toss in poha'], rationale: 'Cheap, quick, uses pantry onions' },
    lunch: { name: 'Veg pulao', timeMins: 20, ingredients: [{ name: 'Rice', qty: '1 cup', approxCost: 0 }, { name: 'Mixed vegetables', qty: '1 cup', approxCost: 25 }, { name: 'Onion', qty: '1', approxCost: 0 }], steps: ['Saute onion + veg', 'Add rice + water', 'Pressure cook 2 whistles'], rationale: 'One-pot, filling, about ₹35' },
    dinner: { name: 'Dal khichdi', timeMins: 25, ingredients: [{ name: 'Rice', qty: '1/2 cup', approxCost: 0 }, { name: 'Moong dal', qty: '1/2 cup', approxCost: 18 }, { name: 'Tomato', qty: '1', approxCost: 8 }], steps: ['Wash rice + dal', 'Add tomato + spices', 'Pressure cook 3 whistles'], rationale: 'High protein, low cost, comforting' },
  },
  substitutions: [{ ingredient: 'Paneer', alt: 'Tofu', reason: 'cheaper' }, { ingredient: 'Ghee', alt: 'Refined oil', reason: 'cheaper' }],
  summary: 'Demo plan — a budget-friendly vegetarian day for one. Deploy with a Gemini key for live AI plans.',
};
