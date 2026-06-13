// App entry: wires the DOM, manages view state, calls the serverless API, renders the plan.
import { ic, PROFILES, DEMO } from './data.js';
import { esc, deriveGrocery, computeBudget } from './logic.js';

let profile = 'student';
let diets = ['vegetarian'];
let dayv = 'normal';
let view = 'home';

const $ = (id) => document.getElementById(id);

// --- one-time UI setup ---
$('mark').innerHTML = ic('hat', 20);
$('back').innerHTML = ic('back', 20);
$('profrow').innerHTML = Object.entries(PROFILES)
  .map(([k, p]) => `<button class="prof${k === 'student' ? ' on' : ''}" data-p="${k}">${ic(p.icon, 22)}<span>${p.short}</span></button>`)
  .join('');

// --- input handlers ---
$('profrow').onclick = (e) => {
  const b = e.target.closest('.prof');
  if (!b) return;
  [...$('profrow').children].forEach((x) => x.classList.remove('on'));
  b.classList.add('on');
  profile = b.dataset.p;
  $('budget').value = PROFILES[profile].budget;
};
$('diet').onclick = (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  b.classList.toggle('on');
  diets = [...document.querySelectorAll('#diet .chip.on')].map((x) => x.dataset.d);
};
$('day').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  [...$('day').children].forEach((x) => x.classList.remove('on'));
  b.classList.add('on');
  dayv = b.dataset.v;
};

// --- view navigation (home <-> result) ---
function setView(v) {
  view = v;
  $('home').classList.toggle('hidden', v === 'result');
  $('result').classList.toggle('hidden', v === 'home');
  $('back').classList.toggle('hidden', v === 'home');
  $('barcap').textContent = v === 'home' ? 'Cooking to-do, by your day' : 'Your plan for today';
  $('go').innerHTML = v === 'home' ? ic('spark') + ' Generate plan' : ic('edit') + ' Edit inputs';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
$('back').onclick = () => setView('home');
$('go').onclick = () => (view === 'home' ? generate() : setView('home'));

// --- rendering ---
function tItem(t) {
  return `<li><input type="checkbox" onchange="this.nextElementSibling.classList.toggle('done',this.checked)"><span>${esc(t)}</span></li>`;
}

function render(data, errMsg) {
  const grocery = deriveGrocery(data.plan, $('pantry').value);
  const budget = +$('budget').value || 200;
  const b = computeBudget(grocery, budget);
  const p = PROFILES[profile];
  const meals = [['Breakfast', 'breakfast'], ['Lunch', 'lunch'], ['Dinner', 'dinner']];
  const buy = grocery.filter((g) => !g.have);
  const pct = Math.min(100, Math.round((b.total / Math.max(b.limit, 1)) * 100));
  const cls = b.feasible ? 'ok' : 'over';

  const shop = buy.length
    ? buy.map((g) => tItem('Buy ' + g.item + (g.approxCost ? ' — ₹' + g.approxCost : ''))).join('')
    : tItem('Nothing to buy — pantry covers it');
  const cook = meals.map(([l, k]) => { const m = data.plan[k]; return m ? tItem(l + ': cook ' + m.name + ' (' + m.timeMins + ' min)') : ''; }).join('');
  const mealCards = meals.map(([l, k]) => {
    const m = data.plan[k];
    if (!m) return '';
    return `<div class="meal"><div><div class="nm">${l} · ${esc(m.name)}</div><div class="why">${esc(m.rationale || '')}</div></div><div class="tm">${esc(m.timeMins)} min</div></div>`;
  }).join('');
  const groc = grocery.map((g) => `<div class="gline"><span>${esc(g.item)} <span class="qty">${esc(g.qty)}</span></span>${g.have ? '<span class="tg have">have</span>' : '<span class="tg buy">₹' + g.approxCost + '</span>'}</div>`).join('');
  const subs = (data.substitutions || []).map((s) => `<div class="subr"><span>${esc(s.ingredient)}</span> → <b>${esc(s.alt)}</b><span class="r">${esc(s.reason)}</span></div>`).join('');

  $('result').innerHTML =
    (errMsg ? `<div class="err">${esc(errMsg)}</div>` : '') +
    `<div class="card"><p class="sum" style="margin:0">${esc(data.summary || '')}</p></div>` +
    `<div class="card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><div class="bignum">₹${b.total}</div><div style="font-size:13px;color:#71717a;margin-top:3px">of ₹${b.limit} budget</div></div><span class="statpill ${cls}">${b.feasible ? 'Within budget' : 'Over by ₹' + b.overBy}</span></div><div class="meter"><div class="mfill ${cls}" style="width:${pct}%"></div></div></div>` +
    `<div class="card"><div class="sec">${ic('shop', 15)} Shop</div><ul class="todo">${shop}</ul><div class="sec" style="margin-top:16px">${ic('flame', 15)} Cook</div><ul class="todo">${cook}</ul></div>` +
    `<div class="card"><div class="sec">Meal plan</div>${mealCards}</div>` +
    `<div class="card"><div class="sec">Grocery list</div>${groc}</div>` +
    (subs ? `<div class="card"><div class="sec">Substitutions</div>${subs}</div>` : '') +
    (p.safe && p.disc ? `<div class="disc">${ic('edit', 16)}<span>${esc(p.disc)}</span></div>` : '');
}

// --- generate: POST context to the serverless function, fall back to demo on failure ---
async function generate() {
  const go = $('go');
  go.disabled = true;
  const body = {
    profileLabel: PROFILES[profile].label,
    profileRule: PROFILES[profile].rule,
    budget: +$('budget').value || 200,
    people: +$('people').value || 1,
    pantry: $('pantry').value.trim(),
    diet: diets.join(', '),
    day: dayv,
  };
  setView('result');
  $('result').innerHTML = '<div class="load"><div class="spin"></div>Cooking up your plan…</div>';
  try {
    const r = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.error || 'HTTP ' + r.status); }
    render(await r.json());
  } catch (err) {
    render(DEMO, 'Live AI unavailable (' + err.message + ') — showing demo plan.');
  } finally {
    go.disabled = false;
  }
}

setView('home');
