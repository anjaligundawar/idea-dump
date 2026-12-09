// Serverless function on Vercel: POST /api/tidy
// Turns a raw idea into { title, category, points } with Google Gemini.
// Needs GEMINI_API_KEY. Optional APP_PASSCODE keeps strangers from using your key.
// Optional GEMINI_MODEL to pick a different model.

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function askGemini(key, model, prompt, schema) {
  const body = { contents: [{ parts: [{ text: prompt }] }] };
  if (schema) {
    body.generationConfig = {
      responseFormat: { text: { mimeType: "APPLICATION_JSON", schema } },
    };
  }
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.message || `Gemini error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Gemini returned no JSON");
  return JSON.parse(match[0]);
}

export async function POST(request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return json({ error: "AI is not set up yet" }, 503);
  const code = process.env.APP_PASSCODE;
  if (code && request.headers.get("x-app-code") !== code) return json({ error: "Wrong passcode" }, 401);

  let raw, categories;
  try {
    ({ raw, categories } = await request.json());
  } catch {
    return json({ error: "Bad request" }, 400);
  }
  if (typeof raw !== "string" || !raw.trim()) return json({ error: "Nothing to tidy" }, 400);
  raw = raw.slice(0, 2000);
  categories = (Array.isArray(categories) ? categories : [])
    .filter((c) => typeof c === "string" && c.trim())
    .map((c) => c.slice(0, 24))
    .slice(0, 6);
  if (!categories.length) categories = ["Recipe", "Decoration", "Tech", "Fitness", "Custom"];

  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const prompt = `You tidy a raw idea someone dumped into an ideas app. Do not change its meaning or add new ideas.
Return JSON only: {"title": string of at most 6 words, "category": one of ${JSON.stringify(categories)}, "points": array of 2 to 5 short points (max 10 words each) that restate what they said}.
Raw idea: """${raw.replace(/"""/g, "")}"""`;
  const schema = {
    type: "object",
    properties: {
      title: { type: "string" },
      category: { type: "string", enum: categories },
      points: { type: "array", items: { type: "string" } },
    },
    required: ["title", "category", "points"],
  };

  try {
    let out;
    try {
      out = await askGemini(key, model, prompt, schema);
    } catch (err) {
      // If this model or API version rejects the schema settings, ask again with the prompt alone.
      if (err.status !== 400) throw err;
      out = await askGemini(key, model, prompt, null);
    }
    return json(out);
  } catch (err) {
    console.error(err);
    return json({ error: "Tidy failed" }, 502);
  }
}
