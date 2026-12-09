// Serverless function on Vercel: POST /api/tidy
// Turns a raw idea into { title, category, points } with Claude.
// Needs ANTHROPIC_API_KEY. Optional APP_PASSCODE keeps strangers from using your key.
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export async function POST(request) {
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: "AI is not set up yet" }, 503);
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

  try {
    const response = await client.beta.messages.create({
      model: process.env.CLAUDE_MODEL || "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "low",
        format: {
          type: "json_schema",
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              category: { type: "string", enum: categories },
              points: { type: "array", items: { type: "string" } },
            },
            required: ["title", "category", "points"],
            additionalProperties: false,
          },
        },
      },
      messages: [
        {
          role: "user",
          content: `You tidy a raw idea someone dumped into an ideas app. Do not change its meaning or add new ideas.
Give a title of at most 6 words, pick the best category, and write 2 to 5 short points (max 10 words each) that restate what they said.
Raw idea: """${raw.replace(/"""/g, "")}"""`,
        },
      ],
    });
    if (response.stop_reason === "refusal") return json({ error: "Claude declined" }, 422);
    const text = response.content.find((b) => b.type === "text")?.text;
    return json(JSON.parse(text));
  } catch (err) {
    console.error(err);
    return json({ error: "Tidy failed" }, 502);
  }
}
