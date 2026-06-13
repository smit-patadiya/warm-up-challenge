// Vercel serverless function. Holds the Gemini key server-side (env var) — never shipped to client.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'Server missing GEMINI_API_KEY' });

  try {
    const c = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const people = Math.min(Math.max(parseInt(c.people, 10) || 1, 1), 20);
    const budget = Math.min(Math.max(parseInt(c.budget, 10) || 200, 1), 100000);
    const profileLabel = String(c.profileLabel || 'person').slice(0, 60);
    const profileRule = String(c.profileRule || 'simple meals').slice(0, 200);
    const diet = String(c.diet || 'none').slice(0, 120);
    const day = String(c.day || 'normal').slice(0, 20);
    const pantry = String(c.pantry || 'none').slice(0, 300);

    const prompt = `You are an Indian home-cooking assistant. Plan Breakfast, Lunch and Dinner for ${people} person(s) for one day in India. Use common, affordable Indian dishes. All costs in INR.
Eater: ${profileLabel} — ${profileRule}.
Budget: ${budget} rupees total for the day. Day mood: ${day} (hectic = quicker meals).
Dietary rules (HARD, never violate): ${diet}. (jain = no onion/garlic/potato/root veg and no honey; halal = no pork or alcohol; vegan = no dairy/egg/honey; vegetarian = no meat/egg; gluten-free = no wheat.)
Pantry already available (prefer these, cost them 0): ${pantry}.
Return ONLY valid JSON, no markdown, exactly:
{"plan":{"breakfast":M,"lunch":M,"dinner":M},"substitutions":[{"ingredient":"","alt":"","reason":"missing|dietary|cheaper"}],"summary":""}
M = {"name":"","timeMins":0,"ingredients":[{"name":"","qty":"","approxCost":0}],"steps":["step1","step2"],"rationale":"one short reason this fits the eater and day"}
approxCost = estimated INR for the quantity used; 0 if it is a pantry item. Keep the day within budget.`;

    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(key);
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.6 },
      }),
    });

    if (!r.ok) {
      const t = await r.text();
      return res.status(502).json({ error: 'Gemini ' + r.status, detail: t.slice(0, 200) });
    }
    const j = await r.json();
    const txt = j.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!txt) return res.status(502).json({ error: 'Empty model response' });

    let data;
    try { data = JSON.parse(txt); }
    catch { return res.status(502).json({ error: 'Model returned non-JSON' }); }

    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}
