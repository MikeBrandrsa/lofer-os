# LoFER OS

Race-day app for the LoFER 200 Mile (16–20 Dec 2026), Mike & Bobby.

- **Racer link** (can log check-ins): `https://<site>.netlify.app/?k=nD_CHTWtlIBB`
- **Team / pacer link** (read-only): `https://<site>.netlify.app/`

Static site (`index.html`, `data.json`, `sw.js` for offline) + one Netlify Function (`netlify/functions/events.mjs`) that stores check-ins in Netlify Blobs.
Change the racer key by setting `RACER_KEY` in Netlify → Site configuration → Environment variables.

`data.json` holds the plan (target and latest-safe times per CP, built 13 Dec 2026: loop 2 planned 15% slower, India target Sun 01:00, sleep 20/90/90 + reserve) and the route.
