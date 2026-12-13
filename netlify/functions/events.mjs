import { getStore } from "@netlify/blobs";

// Racer key: anyone with the racer link (?k=KEY) can log check-ins.
// Override by setting RACER_KEY in Netlify environment variables.
const KEY = process.env.RACER_KEY || "nD_CHTWtlIBB";

export default async (req) => {
  const store = getStore({ name: "lofer", consistency: "strong" });
  const all = (await store.get("events", { type: "json" })) || {};
  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return new Response("bad json", { status: 400 }); }
    if (body.key !== KEY) return new Response("forbidden", { status: 403 });
    for (const e of body.events || []) {
      if (!e || !e.id) continue;
      const cur = all[e.id];
      if (!cur || (e.u || 0) >= (cur.u || 0)) all[e.id] = { ...e, srv: Date.now() };
    }
    await store.setJSON("events", all);
  }
  return Response.json({ events: Object.values(all), now: Date.now() },
    { headers: { "cache-control": "no-store" } });
};

export const config = { path: "/api/events" };
