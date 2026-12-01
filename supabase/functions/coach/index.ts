// AETHER Gym coach: signed-in users chat with Claude about their own training.
// The Anthropic key lives only here, as the ANTHROPIC_API_KEY secret. It never reaches the browser.
import { createClient } from "npm:@supabase/supabase-js@2";

const MODEL = "claude-haiku-5-5";
const DAILY_LIMIT = 30; // messages per person per day, keeps the bill predictable
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return json({ error: "The coach isn't switched on yet." }, 503);

  const auth = req.headers.get("Authorization") || "";
  const userClient = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: u, error: ue } = await userClient.auth.getUser();
  if (ue || !u?.user) return json({ error: "Please sign in again." }, 401);
  const uid = u.user.id;

  // daily limit (table is only reachable with the service role)
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const day = new Date().toISOString().slice(0, 10);
  const { data: used } = await admin.from("coach_usage").select("n").eq("user_id", uid).eq("day", day).maybeSingle();
  const n = used?.n ?? 0;
  if (n >= DAILY_LIMIT) return json({ error: `Daily limit of ${DAILY_LIMIT} coach messages reached. Back tomorrow.` }, 429);

  let body: { messages?: { role: string; content: string }[] };
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const msgs = (body.messages || [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return json({ error: "Say something first." }, 400);

  // the person's own training data, read with their own sign-in so row-level security applies
  const [planR, sessR, cardR] = await Promise.all([
    userClient.from("gym_docs").select("data").eq("path", "gym").maybeSingle(),
    userClient.from("gym_docs").select("path,data").like("path", "gym/sessions/%").order("path", { ascending: false }).limit(14),
    userClient.from("gym_docs").select("path,data").like("path", "gym/cardio/%").order("path", { ascending: false }).limit(7),
  ]);
  const plan = planR.data?.data ?? null;
  const sessions = (sessR.data || []).map((r) => {
    const ex = (r.data?.ex || {}) as Record<string, { n: string; p: string; sets: { w: number; r: number }[] }>;
    return {
      date: r.path.split("/").pop(),
      exercises: Object.values(ex).map((e) => ({ name: e.n, part: e.p, sets: (e.sets || []).map((s) => `${s.w}x${s.r}`).join(", ") })),
    };
  });
  const cardio = (cardR.data || []).map((r) => ({ date: r.path.split("/").pop(), entries: r.data?.b }));

  const ctx = JSON.stringify({ unit: plan?.unit || "kg", weeklySetGoalPerPart: plan?.goal, plan: plan?.sched, recentSessions: sessions, recentCardio: cardio }).slice(0, 14000);
  const system =
    `You are the coach inside AETHER Gym, a phone gym log. You talk to one person about their own training.\n` +
    `Be friendly, practical and brief (this is read on a phone: short paragraphs, 120 words or less unless they ask for more). ` +
    `Use plain words, no jargon without explaining it. Use their unit (${plan?.unit || "kg"}). ` +
    `Base advice on their logged data below when it helps; if the data is empty or thin, say so and give sensible general guidance. ` +
    `You are not a doctor: for pain, injury or medical conditions, suggest seeing a professional and don't diagnose. ` +
    `Stay on training, exercise technique, recovery, cardio, steps and basic gym nutrition; politely decline unrelated requests. ` +
    `You can explain how to use the app: Plan the days ahead, choose exercises, log sets with weight and reps, Cardio tab, steps, progress photos.\n\n` +
    `Their data (JSON, newest first):\n${ctx}`;

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 600, system, messages: msgs }),
  });
  if (!r.ok) {
    console.error("anthropic", r.status, await r.text());
    return json({ error: "The coach is unavailable right now. Try again in a moment." }, 502);
  }
  const out = await r.json();
  const text = (out.content || []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("\n").trim();

  await admin.from("coach_usage").upsert({ user_id: uid, day, n: n + 1 }, { onConflict: "user_id,day" });
  return json({ reply: text || "Sorry, I didn't get that. Try asking another way.", left: DAILY_LIMIT - n - 1 });
});
