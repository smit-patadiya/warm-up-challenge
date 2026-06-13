# Problem Intake — Warm-up: "A cooking to-do list"

> Filled from [../PROBLEM-INTAKE.md](../PROBLEM-INTAKE.md) template. Scoring: [../EVALUATION.md](../EVALUATION.md).

## Raw statement
```
Challenge: A cooking to-do list
Build a simple AI micro-app that helps a user generate a personal cooking
to-do list based on their day. A structured meal planning flow that produces:
- Breakfast/Lunch/Dinner plan
- grocery list
- Substitutions
- budget feasibility logic
```

## ⭐ Restate in ONE sentence
The user has to figure out what to cook across the day, what to buy, what to swap if something's missing, and whether it fits their budget — tedious daily planning.

## ⭐ User
- Who: a busy person / student / home cook planning the day's meals.
- Pain: deciding B/L/D, building a shopping list, handling missing or pricey ingredients, staying in budget.
- Solved looks like: paste your day's context → get a ready plan + checkable grocery to-do + swaps + an "affordable?" verdict.

## ⭐ Core TASK — the verb
- Core task: **generate** a structured cooking to-do list / meal plan from the day's context.
- One line: `{day context: meals, budget, people, diet, time, pantry} → {plan + grocery list + substitutions + budget verdict}`

## ⭐ Anti-chatbot gate (PASS)
- [x] Output is a structured artifact (plan + checkable grocery to-do + swaps + budget verdict), not chat.
- [x] Genuinely does work the user wouldn't do by hand fast.
- This challenge is *inherently* tool-shaped. Don't let it drift into a chat. Render artifacts, not paragraphs.

## ⭐ 4 agentic actions = the 4 required outputs (function calls)
1. **generateMealPlan** → Breakfast / Lunch / Dinner (name, ingredients, time, steps).
2. **buildGroceryList** → from the plan; dedup, quantities, mark pantry-have vs to-buy. (The "to-do list".)
3. **suggestSubstitutions** → per ingredient: missing / dietary / cheaper alternative + reason.
4. **checkBudgetFeasibility** → estimate total cost vs budget → feasible? if over, by how much + trim suggestions.

## Domain
- Productivity (+ lifestyle/health). Favored ✓.

## Inputs (the "based on their day")
- Text inputs: meals needed, **budget** (₹/local), # of people, dietary restrictions/prefs, time available, pantry/ingredients on hand, cuisine pref.
- Multimodal? No — keep warm-up text-only. (Optional stretch: photo of fridge → pantry list.)
- Demo input: "2 people, ₹500 budget, vegetarian, ~30 min per meal, have rice + onions + eggs."

## ⭐ Output artifact
- A meal-plan card: B/L/D sections → grocery **to-do checklist** → substitutions → **budget verdict** (feasible/over + trims) → 2-line plain summary.

## ⭐ Strict output schema (single source of truth — Zod)
```
Meal      = { name, timeMins, ingredients: Ingredient[], steps: string[] }
Ingredient= { name, qty, approxCost }            // cost = estimate, show as such
Plan      = { breakfast: Meal, lunch: Meal, dinner: Meal }
Grocery   = { item, qty, approxCost, havePantry: boolean }   // havePantry=true => already owned
Sub       = { ingredient, alt, reason }          // reason: missing | dietary | cheaper
Budget    = { estimatedTotal, budgetLimit, currency, feasible: boolean, overBy, trimSuggestions: string[] }
Result    = { plan: Plan, groceryList: Grocery[], substitutions: Sub[], budget: Budget, summary }
```
Runtime-validate model JSON against this. Mismatch → throw (fail loud).

## ⭐ MVP slice (deployable end-to-end)
Form (budget, people, diet, time, pantry) → **one Gemini call, strict JSON** → render plan + grocery checklist + subs + budget verdict. No auth, no DB needed for warm-up. Key via tiny proxy (Security points). Deployable fast, well under 10 MB.

## Stretch (only if time)
- Check-off grocery items (local state) → live "remaining cost".
- Export grocery list (CSV / copy).
- Photo of fridge → pantry autofill (multimodal).
- Swap a meal → re-plan that slot only.

## Scoring map
| Param | How earned here |
|-------|-----------------|
| Problem Alignment 🟢 | Hits all 4 required outputs; artifact not chat; productivity domain |
| Code Quality 🟢 | One Gemini wrapper, Zod single-source schema, small components |
| Security 🟡 | Key behind proxy, validate inputs, escape rendered output |
| Efficiency 🟡 | One model call, live URL, fast load |
| Testing 🔵 | parse() unit test good+bad output; budget-over case |
| Accessibility 🔵 | Contrast, keyboard, responsive, checklist labels |

## ⭐ Pitch one-liner
"**{NAME}** turns your day + budget into a meal plan, a grocery to-do list, smart swaps, and an instant 'can I afford it?' check — in seconds."
> Name ideas: DayPlate · CookCart · PantryPlan · MealMate.

## Risks / unknowns
- Cost estimates are approximate → label as estimates, fix currency, don't over-claim precision.
- Keep it a TOOL — resist chat UI. Budget "feasibility logic" must be visible + explained (judges asked for it explicitly).
