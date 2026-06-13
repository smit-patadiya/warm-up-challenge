# 🍳 PlatePilot

An AI **cooking to-do list** — tell it about your day, get a personalised meal plan you can actually act on.

Built for the PromptWars warm-up challenge (vertical: *a cooking to-do list*). Made for India 🇮🇳 — Indian dishes, rupee budgets.

> **Live demo:** _add your Vercel URL here after deploy_

---

## Chosen vertical
**A cooking to-do list** — a simple AI micro-app that helps a user generate a personal, structured cooking plan based on **who is eating** and **what their day looks like**.

It produces all four required outputs:
1. **Breakfast / Lunch / Dinner plan** — each with ingredients, time, steps and a one-line *"why this fits you"* rationale.
2. **Grocery list** — derived from the plan, de-duplicated, marking what you already have vs. need to buy.
3. **Substitutions** — per-ingredient swaps (missing / dietary / cheaper).
4. **Budget feasibility** — estimated cost vs. your budget, with a verdict and trim suggestions if you're over.

Everything is rendered as a checkable **to-do** (Shop → Cook), not a chat transcript — it's a tool, not a chatbot.

## Approach & logic
The intelligence is in **context-driven decisions**, made visible.

**Eater profile** is the main signal. Each profile applies a two-layer rule set:
- **Hard rules** (enforced/validated in code) — e.g. **Baby**: no salt, sugar or honey; **Jain**: no onion/garlic/root veg.
- **Soft bias** (sent to the model) — e.g. **Student**: cheapest & quick; **Working**: fast/one-pot; **Elderly**: soft & low-salt; **Sick**: light & hydrating.

**Dietary choices** (vegetarian / vegan / halal / jain / gluten-free) are **hard filters** — never violated.

**Division of labour (why it's reliable):**
- 🤖 **Gemini** does the creative + contextual planning (meals, substitutions, cost estimates) and returns strict JSON.
- ⚙️ **Deterministic app code** does the maths — derives the grocery list and computes budget feasibility (`sum → compare → over-by → trims`). The "feasible ✅ / over ⚠️" verdict is real arithmetic, not model guesswork.

For **elderly / baby / sick** profiles the app shows a safety disclaimer (*not medical advice*).

## How it works
```
Profile + day inputs
      │  POST /api/generate   (serverless — holds the Gemini key)
      ▼
   Gemini  ──strict JSON──►  { plan(B/L/D + rationale + costs), substitutions, summary }
      │
      ▼
   Browser (deterministic JS)
      ├─ derive grocery list (dedup, pantry-match)
      ├─ compute budget feasibility (+ trim suggestions)
      └─ render: budget meter · to-do · meal cards · grocery · substitutions
```
- `index.html` — the mobile-first app (UI + rendering + grocery/budget logic).
- `api/generate.js` — Vercel serverless function. Reads the Gemini key from `process.env.GEMINI_API_KEY` and calls Gemini. **The key never reaches the browser.**

## Tech stack
- Vanilla **HTML/CSS/JS** front-end (mobile-first, zero build, accessible)
- **Vercel serverless function** as a secure proxy
- **Google Gemini** (`gemini-2.5-flash`) for structured JSON planning

## Run locally
```bash
# 1. put your Gemini API key (starts AIza...) in a gitignored .env
echo "GEMINI_API_KEY=YOUR_AIza_KEY" > .env

# 2. run with the live serverless function
npx vercel dev          # http://localhost:3000
```
No key? Open `index.html` on any static server (e.g. `python3 -m http.server`) — it runs in **demo mode** with a sample plan.

## Deploy (Vercel)
```bash
npx vercel                                   # deploy → preview URL
npx vercel env add GEMINI_API_KEY production # paste your AIza… key (stored server-side)
npx vercel --prod                            # live URL
```
Get a Gemini key at <https://aistudio.google.com/apikey>.

## Security
- The Gemini key lives **only** in a server-side environment variable — never in client code or this repo.
- `.env` and `.vercel` are git-ignored. `.env.example` documents the variable with no secret.
- User input is validated/bounded server-side; model output is escaped on render.

## Accessibility
Mobile-first, keyboard-navigable, labelled controls, budget status shown by **text + colour** (not colour alone), readable contrast.

## Assumptions
- Cost figures are **estimates** in INR, intended for rough budgeting — not live market prices.
- Plans cover a single day; pantry items are treated as already-owned (cost 0).
- Profile suggestions for baby/elderly/sick are **general guidance, not medical or nutritional advice**.
