import { getStore } from "@netlify/blobs";

// Two separate race OSes share this site. Each has its own store and racer key.
// Anyone with a racer link (?k=KEY) can log check-ins for that runner.
// Override the keys with RACER_KEY / RACER_KEY_MIKE in Netlify environment variables.
const RUNNERS = {
  mb: { blob: "events", key: process.env.RACER_KEY || "nD_CHTWtlIBB" },
  mike: { blob: "events-mike", key: process.env.RACER_KEY_MIKE || "z6_NkUFZDvsA" },
};
// Settings the team view may post without a racer key (race tracker link, pacer route notes)
const OPEN_CFG = { tracker: 400, pacernotes: 2000 };
const isOpenCfg = (e) => e && e.type === "cfg" && e.key in OPEN_CFG && typeof e.value === "string" && e.value.length <= OPEN_CFG[e.key]
  && (e.key !== "tracker" || e.value === "" || /^https?:\/\//.test(e.value));

export default async (req) => {
  const r = RUNNERS[new URL(req.url).searchParams.get("r")] || RUNNERS.mb;
  const store = getStore({ name: "lofer", consistency: "strong" });
  const all = (await store.get(r.blob, { type: "json" })) || {};
  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return new Response("bad json", { status: 400 }); }
    const racer = body.key === r.key;
    const evs = (body.events || []).filter((e) => e && e.id && (racer || isOpenCfg(e)));
    if (!racer && !evs.length) return new Response("forbidden", { status: 403 });
    for (const e of evs) {
      const cur = all[e.id];
      if (!cur || (e.u || 0) >= (cur.u || 0)) all[e.id] = { ...e, srv: Date.now() };
    }
    await store.setJSON(r.blob, all);
  }
  return Response.json({ events: Object.values(all), now: Date.now() },
    { headers: { "cache-control": "no-store" } });
};

export const config = { path: "/api/events" };
