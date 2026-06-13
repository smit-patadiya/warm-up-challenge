# Cooking To-Do Assistant — Plan & Ideation

> Warm-up vertical: **a cooking to-do list**. Micro-app that turns a user's day into a
> structured meal plan. Planning doc — no code yet. Companion: [PROBLEM-INTAKE.md](PROBLEM-INTAKE.md).

## 1. Concept (one-liner)
Tell it about your day (budget, time, who's eating, what's in the kitchen) → it returns a
ready **cooking to-do list**: Breakfast/Lunch/Dinner plan, a grocery shopping list, smart
substitutions, and a "can you afford it?" budget check — in one shot.

## 2. The one principle
**It's a tool that produces artifacts, not a chatbot.** "Based on their day" = the app makes
*visible, logical decisions* from the user's context. That visible reasoning is the part judges
reward most (they explicitly named "logical decision making based on user context").

## 3. Inputs — what "their day" means
| Input | Required? | Drives |
|-------|:--------:|--------|
| Budget (amount + currency) | ✅ | Budget feasibility, substitutions |
| People count | ✅ | Quantities + total cost |
| Time available per meal | ✅ | Recipe complexity (quick vs elaborate) |
| Dietary restrictions/prefs | ✅ | Hard filter on every meal |
| Pantry / what's on hand | ✅ | Use-what-you-have → less spend + waste |
| Cuisine preference | optional | Flavor of suggestions |
| "Kind of day" (tired/normal/busy) | optional | Nudge toward comfort/simple |

Keep inputs to a single short form. Fast to fill = real-world usable.

## 4. The 4 outputs (the deliverable)
1. **Breakfast / Lunch / Dinner plan** — each: name, time, ingredients, short steps, and a
   one-line **rationale** ("why this, given your day").
2. **Grocery list (the to-do)** — derived from all meal ingredients: deduped, quantities,
   each marked *have-in-pantry* vs *to-buy*. Checkable checklist.
3. **Substitutions** — per ingredient: an alternative + reason tag (`missing` / `dietary` /
   `cheaper`).
4. **Budget feasibility logic** — estimated total (to-buy only) vs budget → **feasible?** if
   over: by how much + concrete trim suggestions. Computed by real math, not model guesswork.

## 5. The flow (UX)
```
[ Form: day context ]  →  Generate  →  [ Loading ]  →  [ Result ]
                                                         ├─ Summary (2 lines)
                                                         ├─ Budget verdict banner (✅/⚠️)
                                                         ├─ B / L / D cards (+ why)
                                                         ├─ Grocery to-do checklist
                                                         └─ Substitutions list
```
One screen in, one screen out. No chat thread.

## 6. Smart logic — context → decisions (the High-impact core)
This is what separates a winner from "an AI that lists 3 meals."

| Signal | Decision rule |
|--------|---------------|
| Budget cap | Choose meals whose to-buy total ≤ cap. Pantry items cost 0. If over → auto-trim via cheaper subs. |
| Time/meal | Low time → quick / one-pot / no-cook. High time → can be elaborate. |
| Pantry | Prefer recipes that consume what's already owned (cost + waste win). |
| Dietary | Hard constraint — never violated, even if pantry conflicts (e.g. vegan + has eggs → skip eggs, note it). |
| People | Scale ingredient quantities and cost. |

**Make the reasoning visible** → a short `rationale` on each meal. Cheapest feature, biggest
"logical decision-making" signal. Pitch line: "notice it tells you *why* each choice fits your day."

## 7. Structured schema (the "structured flow")
```
UserContext = { budget, currency, people, timePerMealMins, dietary[], pantry[], cuisine?, kindOfDay? }

Meal       = { name, timeMins, ingredients:[{name, qty, approxCost}], steps[], rationale }
Plan       = { breakfast:Meal, lunch:Meal, dinner:Meal }
GroceryItem= { item, qty, approxCost, havePantry }
Sub        = { ingredient, alt, reason: missing|dietary|cheaper }
Budget     = { estimatedTotal, budgetLimit, currency, feasible, overBy, trimSuggestions[] }

Result     = { plan, groceryList, substitutions, budget, summary }
```
Split of labor: **model** plans meals + subs + summary (+ per-item cost estimate). **App code**
derives the grocery list and computes the budget (pure, deterministic, testable). Keeping budget
math in code = real "logic" + a clean unit test + reliability.

## 8. Persona options (ideate — pick one to design around)
| Persona | Why it works | Risk |
|---------|-------------|------|
| **Budget student** (lean rec) | Budget-feasibility = the named hard part; relatable demo; lowest scope risk | — |
| Busy professional | Time-driven decisions feel smart | budget logic less central |
| Family cook | Headcount scaling + leftovers carry-forward | more moving parts |
| Fitness / macros | Highest "smart" ceiling | nutrition data = one-shot risk |
> Designing for budget-student keeps the *named* "budget feasibility logic" front and center.

## 9. Feature ideas (MoSCoW)
- **Must:** the 4 outputs, context form, strict schema, budget math, tool-not-chat UI.
- **Should:** per-meal rationale, impossible-budget graceful handling, checkable grocery list, input validation.
- **Could:** leftovers carry-forward, "kind of day" mood, copy/export grocery list, swap-one-meal re-plan.
- **Won't (this round):** accounts/persistence, multi-day, real price API, fridge-photo (multimodal), nutrition macros.

## 10. Scope — MVP vs stretch
- **MVP (ship this):** form → one model call (strict JSON) → derive grocery + budget in code → render all 4 outputs + summary. Local run + README. Tests on the pure logic.
- **Stretch (only if time):** rationale (cheap, do early), impossible-budget handling, export, leftovers.

## 11. Edge cases (real-world usability)
- Budget too low → return cheapest feasible plan + "minimum needed ≈ X", never crash.
- Empty pantry → everything is to-buy.
- Diet vs pantry conflict → respect diet, note the skipped item.
- Model returns junk/invalid JSON → fail loud (typed error), friendly UI message.
- Currency → default INR, configurable; costs labeled "estimates".

## 12. Architecture (lightweight, for later)
- Stack leaning: small SPA/app + **one server route holding the Gemini key** (security) + Zod
  schema (one source of truth) + pure logic module. No DB/auth needed for warm-up.
- One Gemini wrapper module = only place that calls the model.
- Full detail when we build: [../ARCHITECTURE.md](../ARCHITECTURE.md).

## 13. How it scores (map to the 6 params)
| Param | Earned by |
|-------|-----------|
| Problem Alignment 🟢 | All 4 outputs; artifact not chat; visible context-driven logic; productivity domain |
| Code Quality 🟢 | One wrapper, Zod single-source schema, pure logic, small components |
| Security 🟡 | Key server-side, input validation, escaped output |
| Efficiency 🟡 | One model call, fast, light repo (< 10 MB) |
| Testing 🔵 | Unit tests: schema-parse good/bad, budget feasible/over, grocery dedup |
| Accessibility 🔵 | Contrast, keyboard, labels, color-not-alone on budget verdict, responsive |

## 14. Open decisions (your call — answer in chat)
1. **Persona** to design around? (lean: budget student)
2. **Include per-meal rationale?** (cheap, strong signal — lean yes)
3. **Impossible-budget graceful handling?** (lean yes)
4. **Currency default** — INR? Configurable field?
5. **Name** — pick one below.

## 15. Name ideas
DayPlate · CookCart · PantryPlan · MealMate · PlanMyPlate · KitchenDay · BudgetBite

---

# 16. LOCKED DESIGN (supersedes §3 inputs, §8 persona, §14 decisions)

**Name:** PlatePilot (placeholder, changeable).
**Vertical:** cooking to-do list. **AI engine:** Gemini. **Currency:** INR default.

## 16.1 Output reframe — it's a TO-DO LIST
The challenge says "cooking **to-do list**." Output is rendered as a checkable, time-ordered
to-do (shop → prep → cook), NOT static cards only. The 4 required structured outputs are all
still produced — the to-do is a view on top of the plan + grocery.

## 16.2 The structured flow (confirmed produces all 4 outputs, AI-driven)
```
[ Profile + Day inputs ]
        │  POST /api/plan (server, holds Gemini key)
        ▼
   GEMINI ── strict JSON ──► { plan(B/L/D + rationale + ingredient costs), substitutions, summary }
        │
        ▼
   APP LOGIC (deterministic, unit-tested)
        ├─ derive grocery list (dedup, pantry-mark)
        ├─ compute budget feasibility (sum to-buy, compare, overBy, trims)
        └─ validate hard profile rules (baby: no salt/sugar/honey)
        │
        ▼
   RENDER: TO-DO list (shop→prep→cook, checkable) + structured cards (B/L/D · grocery · subs · budget)
```
| Required output | Source |
|-----------------|--------|
| B/L/D plan | Gemini |
| Grocery list | App (derived from plan) |
| Substitutions | Gemini |
| Budget feasibility | App (math on Gemini's cost estimates) |

Gemini = planner/reasoner. App = math + safety. Both required, both present.

## 16.3 Profiles — LOCKED at 5 (scope freeze; "simple")
The selected profile is the key context signal driving the logic.

| Profile | Trigger | Hard avoid (validated in code) | Soft bias (prompt) | Safety |
|---------|---------|-------------------------------|--------------------|:------:|
| Student | budget-first | — | cheap, quick ≤20min, pantry-max, filling | — |
| Working | time-first | — | fast / one-pot / batch, lunch portable | — |
| Elderly | easy-digest | deep-fried, very spicy | soft, low-salt, low-oil, well-cooked | ⚠️ |
| Baby (6–12mo) | age-safe | salt, sugar, honey, whole nuts, hard chunks | puree/mashed, single simple ingredients | ⚠️⚠️ |
| Sick | gentle recovery | oily, fried, heavy, very spicy | light, hydrating, bland, warm | ⚠️ |

- **Two-layer logic** = the scorable "decision-making": hard avoids enforced/validated in code
  (testable), soft biases injected into the Gemini prompt.
- **Safety:** elderly/baby/sick render a disclaimer — "general suggestions, not medical/infant
  advice; consult a professional." (scores safe & responsible implementation)
- Stretch profiles (NOT this round): pregnant, diabetic, athlete.

## 16.4 Input form (simple; profile pre-fills smart defaults)
| Field | Req | Type | Default | Drives |
|-------|:---:|------|---------|--------|
| Profile | ✅ | select (5) | Student | whole ruleset |
| Budget | ✅ | number + ₹ | ₹200 (per profile) | budget logic, subs |
| People | ✅ | number | 1 | quantities, cost |
| How's your day? | ✅ | relaxed / normal / hectic | normal | complexity/time ("their day") |
| Meals | — | multi B/L/D | all 3 | what to plan |
| Dietary | — | multi (veg/vegan/jain/GF) | veg | hard filter |
| Pantry | — | text (comma) | empty | use-what-you-have |
| Allergies | — | text | empty | hard avoid (key for baby) |

Selecting a profile pre-fills sane defaults → near one-tap = real-world usability.

## 16.5 Rubric note (warm-up specific)
Warm-up is graded on **Code Quality · Security · Efficiency · Testing · Accessibility** (no
"Problem Alignment" headline). → engineering rigor (tests, a11y, security, key-safety) weighs
heavily. Don't skip them. README must document: vertical, approach, **logic**, assumptions.

## 16.6 Decisions still open
- Per-meal rationale: ✅ yes. Impossible-budget handling: ✅ yes.
- Next step: **D — build + Vercel deploy workflow.**
