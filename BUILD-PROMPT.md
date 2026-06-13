# Antigravity Build Prompts — Cooking To-Do List (warm-up)

> Paste these into Antigravity, in order. One-shot rules baked in: clean code, key server-side, single branch, < 10 MB.
> Vertical chosen: **Cooking to-do list / personal meal planner**.
> Stack: **Next.js (App Router) + TypeScript + Zod + Gemini**. No Firebase (no auth/DB needed).
> Why Next.js: its API route holds the Gemini key server-side (Security points) with no extra infra, one deployable repo.

---

## STEP 0 — GitHub first (do by hand, before Antigravity)
1. github.com → **New repo** → name e.g. `cooking-todo-assistant` → **Public** → create empty (no template).
2. In Antigravity: **clone** that repo. Build inside it.
3. Work on **`main` only**. Single branch. Commit + push regularly.

---

## MASTER PROMPT (paste this whole block first)
```
You are building a one-shot hackathon submission. Follow EVERY rule — there are no retries.

CHALLENGE (vertical: cooking to-do list):
Build a smart AI micro-app that generates a personal cooking to-do list from the user's
day. Given their context (meals needed, budget, number of people, dietary restrictions,
time available, and pantry items on hand) it produces a STRUCTURED result:
  1. Breakfast / Lunch / Dinner plan (each: name, time, ingredients, steps)
  2. A grocery to-do list (deduped, quantities, mark what they already have)
  3. Substitutions (per ingredient: a missing / dietary / cheaper alternative + reason)
  4. Budget feasibility (estimated total vs budget -> feasible? if over, by how much + trims)

HARD RULES:
- It is a TOOL that produces artifacts, NOT a chatbot. No chat UI. Render structured cards.
- Decisions must be logical and driven by the user's context (diet, budget, pantry, time).
- Repo must stay UNDER 10 MB: gitignore node_modules/.next/.env*; commit no binaries.
- Single branch (main). Clean, readable, maintainable code.

STACK: Next.js (App Router) + TypeScript + Zod. Gemini via the latest Flash model
(e.g. gemini-2.5-flash) using the @google/genai SDK.

ARCHITECTURE (non-negotiable):
- ONE Gemini wrapper module is the only place that calls Gemini. Model name is one constant.
- The Gemini API key is read server-side only (process.env.GEMINI_API_KEY) inside a Next.js
  route handler (app/api/plan/route.ts). It must NEVER reach the browser. Never NEXT_PUBLIC_.
- Define the output schema ONCE in Zod (lib/schema.ts) and derive the TS type with z.infer.
- The model returns JSON; validate it against the Zod schema at runtime. On mismatch, THROW
  a typed error — fail loud, never silently accept bad output.
- Budget feasibility is computed by a PURE deterministic function in TS (sum estimated item
  costs, compare to budget, compute overBy) — not left to the model. The model supplies
  per-item cost estimates; the app does the math. Keep this function pure and unit-testable.
- Grocery list dedup/quantity-merge is also a pure TS function.

Build it in phases. After scaffolding, confirm `npm run dev` works before adding features.
Start now with the scaffold and the Zod schema.
```

---

## PHASE PROMPTS (paste one at a time, verify each)

### P1 — Scaffold + git hygiene
```
Scaffold a Next.js App Router + TypeScript app in this repo. Add Tailwind for styling.
Create .gitignore covering node_modules, .next, .env*, build output. Create .env.example
with a single line: GEMINI_API_KEY=. Add @google/genai and zod. Confirm `npm run dev` runs
and shows a placeholder home page. Keep the repo small — do not commit node_modules or .next.
```

### P2 — Strict schema (single source of truth)
```
Create lib/schema.ts with Zod schemas and derived types (z.infer), exactly:
  Ingredient = { name: string, qty: string, approxCost: number }
  Meal       = { name: string, timeMins: number, ingredients: Ingredient[], steps: string[] }
  Plan       = { breakfast: Meal, lunch: Meal, dinner: Meal }
  GroceryItem= { item: string, qty: string, approxCost: number, havePantry: boolean }
  Substitution = { ingredient: string, alt: string, reason: enum['missing','dietary','cheaper'] }
  Budget     = { estimatedTotal: number, budgetLimit: number, currency: string,
                 feasible: boolean, overBy: number, trimSuggestions: string[] }
  PlanResult = { plan: Plan, groceryList: GroceryItem[], substitutions: Substitution[],
                 budget: Budget, summary: string }
Also a UserContext schema for the form inputs: mealsNeeded, budget, people, dietary[],
timeAvailableMins, pantry[], currency. Export a parsePlanResult(rawJson: string): PlanResult
that JSON.parses then Zod-validates and THROWS a typed error on mismatch.
```

### P3 — Gemini wrapper (server route, key hidden)
```
Create lib/gemini.ts: the ONLY module that imports @google/genai. Export
generatePlan(ctx: UserContext): Promise<string> that builds a clear prompt from ctx,
calls the latest Gemini Flash model requesting JSON output matching the schema shape,
and returns the raw JSON text. Read the key from process.env.GEMINI_API_KEY (server only).
Then create app/api/plan/route.ts (POST): validate the incoming UserContext with Zod,
call generatePlan, pass the result through parsePlanResult, then through the budget +
grocery logic from P4, and return the validated PlanResult as JSON. Handle errors with
proper status codes and a safe message (never leak the key or stack).
```

### P4 — Deterministic logic (the "decision making" + testable)
```
Create lib/logic.ts with PURE functions:
- mergeGrocery(items): dedup grocery items by name, summing/merging quantities and costs.
- computeBudget(groceryList, budgetLimit, currency): sum approxCost of items where
  havePantry is false, set estimatedTotal, feasible = total <= limit, overBy = max(0, total-limit),
  and if over budget, generate trimSuggestions (e.g. swap priciest non-essential items to the
  cheaper substitutions). Return the Budget object.
These run server-side after the model output is validated. No Gemini calls here. Keep pure.
```

### P5 — UI (tool, not chat)
```
Build the UI: a form for UserContext (budget, people, dietary checkboxes, time, pantry list,
currency) and a "Generate plan" button. On submit, POST to /api/plan, show a loading state,
then render the PlanResult as structured cards:
- Plan: three cards (Breakfast/Lunch/Dinner) with name, time, ingredients, steps.
- Grocery to-do: a CHECKABLE checklist; items already in pantry shown as done/owned.
- Substitutions: a list with ingredient -> alt and the reason tag.
- Budget: a clear verdict banner (feasible vs over by X), plus trim suggestions if over.
- Summary: 2-line plain-language summary on top.
No chat interface. Escape all rendered text. Handle the error state with a friendly message.
```

### P6 — Security pass
```
Security hardening:
- Confirm GEMINI_API_KEY is only used server-side; grep the client bundle to ensure the key
  and the word GEMINI_API_KEY do not appear. No NEXT_PUBLIC_ secrets.
- Validate and bound all form inputs server-side (budget > 0, people 1..20, sane string lengths).
- Treat model output as untrusted: it is already Zod-validated; ensure no raw HTML injection
  (React escapes by default — verify no dangerouslySetInnerHTML).
- Ensure .env.local is gitignored and not committed; .env.example has no real key.
```

### P7 — Tests (Vitest)
```
Add Vitest. Write unit tests for the pure logic (no network):
- parsePlanResult: passes on a known-good JSON sample, THROWS on a malformed one.
- computeBudget: feasible case (total <= limit) and over-budget case (overBy > 0, trims present).
- mergeGrocery: duplicate items merge into one with summed quantity/cost.
Add an npm test script. All tests must pass.
```

### P8 — Accessibility
```
Accessibility pass: WCAG AA contrast (especially the budget verdict colors), full keyboard
navigation of the form and checklist, visible labels on every input, aria/alt on icons and
buttons, do not signal feasible/over by color alone (add a text label + icon), and a layout
that works at 375px width. Report what changed.
```

### P9 — README + ship
```
Write README.md covering: the chosen vertical (cooking to-do list), the approach and decision
logic (how context drives the plan, how budget feasibility is computed deterministically), how
the solution works (architecture + data flow), how to run locally (npm install, set
GEMINI_API_KEY in .env.local, npm run dev), and any assumptions (cost estimates are approximate,
single currency, etc.). Then verify repo size: `git archive --format=tar.gz HEAD | wc -c`
(must be < 10485760 bytes). Commit everything to main and push.
```

---

## Final gate before you submit
- [ ] `npm run dev` works; full flow renders artifacts (not chat).
- [ ] Key absent from client bundle. Inputs validated. No `dangerouslySetInnerHTML`.
- [ ] `npm test` green (parse, budget, grocery).
- [ ] README has: vertical, approach/logic, how it works, assumptions.
- [ ] Repo **public**, **single branch (main)**, **< 10 MB**, pushed.
