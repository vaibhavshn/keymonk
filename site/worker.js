// Counts how many people use Keymonk, and nothing about them. The files next to this one are served
// without it; only /keymonk/api/ and addresses that don't exist arrive here.
//
//   POST /keymonk/api/ping    one Keymonk was used today
//   GET  /keymonk/api/stats   the totals, behind the password in the STATS_KEY secret
//
// There's no ID, so nothing here can tell two people apart or follow one. The address a request comes
// from is never read, and wrangler.jsonc keeps this Worker's logs off.

const AGES = ["new", "week", "month", "older"];
const VERSION = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/;
const MOST_BYTES = 256;
const DAY = 86_400_000;
// Cloudflare keeps these counts for about three months.
const KEPT_DAYS = 92;

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/keymonk/api/ping") return request.method === "POST" ? ping(request, env) : no(405, { Allow: "POST" });
    if (path === "/keymonk/api/stats") return request.method === "GET" ? stats(request, env) : no(405, { Allow: "GET" });
    return no(404);
  },
};

const no = (status, headers = {}) => new Response(null, { status, headers: { "Cache-Control": "no-store", ...headers } });

// One limit for everybody, so that it needs nothing about who is asking.
const tooMany = async (env, key) => env.LIMIT ? !(await env.LIMIT.limit({ key })).success : false;

// ---- counting ----

async function ping(request, env) {
  // Keymonk sends neither of these. Web pages do, and they have no business here.
  if (request.headers.has("Origin") || request.headers.has("Sec-Fetch-Site")) return no(403);
  const said = read(await start(request));
  if (!said) return no(400);
  if (await tooMany(env, "ping")) return no(429);
  // Previews of other branches have nowhere to count, so they only check what arrived.
  env.USAGE?.writeDataPoint({
    indexes: ["ping"],
    blobs: [said.version, said.macos, said.age],
    doubles: [1, said.week ? 1 : 0, said.month ? 1 : 0],
  });
  return no(204);
}

/** The body as text, or "" when it's longer than a ping can be. */
async function start(request) {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MOST_BYTES) { await reader.cancel(); return ""; }
    parts.push(value);
  }
  return await new Blob(parts).text();
}

/** What a ping says, or null unless it's exactly what Keymonk sends. */
export function read(text) {
  let x;
  try { x = JSON.parse(text); } catch { return null; }
  if (x === null || typeof x !== "object" || Object.keys(x).sort().join() !== "age,macos,month,version,week") return null;
  if (typeof x.version !== "string" || !VERSION.test(x.version)) return null;
  if (!Number.isInteger(x.macos) || x.macos < 15 || x.macos > 99) return null;
  if (!AGES.includes(x.age) || typeof x.week !== "boolean" || typeof x.month !== "boolean") return null;
  return { version: x.version, macos: String(x.macos), age: x.age, week: x.week, month: x.month };
}

// ---- reading the counts ----

async function stats(request, env) {
  if (!env.STATS_KEY || !env.COUNTS) return new Response("Stats aren't set up here. See CONTRIBUTING.md.\n", { status: 503 });
  if (await tooMany(env, "stats")) return no(429);
  if (!(await allowed(request, env.STATS_KEY))) return no(401, { "WWW-Authenticate": 'Basic realm="Keymonk stats", charset="UTF-8"' });
  const ask = async (what, by) => (await env.COUNTS.query({
    query: `SELECT ${what}, SUM(double1) AS people, SUM(double2) AS weekly, SUM(double3) AS monthly `
      + `FROM events.analyticsEngine.keymonk_usage WHERE timestamp >= NOW() - INTERVAL '${by}' DAY GROUP BY ${what.split(" AS ")[0]}`,
  })).data;
  let found;
  try {
    const [days, versions, macos, ages] = await Promise.all([
      ask("toStartOfDay(timestamp) AS day", KEPT_DAYS), ask("blob1 AS name", 7), ask("blob2 AS name", 7), ask("blob3 AS name", 7),
    ]);
    found = totals(days, versions, macos, ages, Date.now());
  } catch {
    return new Response("Cloudflare couldn't answer. Before the first ping there is nothing to read; otherwise try again.\n", { status: 502 });
  }
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" };
  if (!(request.headers.get("Accept") ?? "").includes("text/html")) return Response.json(found, { headers });
  return new Response(page(found), { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}

/** Whether the password is right. Any user name will do. */
async function allowed(request, key) {
  const [kind, coded] = (request.headers.get("Authorization") ?? "").split(" ");
  if (kind !== "Basic" || !coded) return false;
  let given;
  try { given = atob(coded); } catch { return false; }
  const sum = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([sum(given.slice(given.indexOf(":") + 1)), sum(key)]);
  // Looks at every byte, so the time it takes says nothing.
  let differ = 0;
  for (let i = 0; i < a.length; i++) differ |= a[i] ^ b[i];
  return differ === 0;
}

const day = (ms) => new Date(ms).toISOString().slice(0, 10);
// Weeks start on Monday, as they do in Keymonk. 1 January 1970 was a Thursday.
const monday = (ms) => ms - ((Math.floor(ms / DAY) + 3) % 7) * DAY;

/** Adds the days up into weeks and months, which works because each Keymonk says when it's its first in one. */
export function totals(days, versions, macos, ages, now) {
  const seen = new Map(days.map((r) => [String(r.day).slice(0, 10), r]));
  const today = Math.floor(now / DAY) * DAY;
  const daily = [];
  const weekly = new Map();
  const monthly = new Map();
  for (let ms = today - (KEPT_DAYS - 1) * DAY; ms <= today; ms += DAY) {
    const r = seen.get(day(ms));
    if (!r && daily.length === 0) continue;       // before the first ping
    const count = (x) => Math.round(Number(x ?? 0));
    daily.push({ day: day(ms), people: count(r?.people) });
    const add = (to, key, n) => to.set(key, (to.get(key) ?? 0) + n);
    add(weekly, day(monday(ms)), count(r?.weekly));
    add(monthly, day(ms).slice(0, 7), count(r?.monthly));
  }
  const list = (map, name) => [...map].map(([key, people]) => ({ [name]: key, people }));
  // These count pings, so someone who used Keymonk on five of the days weighs five.
  const share = (rows) => rows.map((r) => ({ name: String(r.name), pings: Math.round(Number(r.people)) })).sort((a, b) => b.pings - a.pings);
  return {
    today: daily.at(-1)?.people ?? 0,
    this_week: list(weekly, "week").at(-1)?.people ?? 0,
    this_month: list(monthly, "month").at(-1)?.people ?? 0,
    daily, weekly: list(weekly, "week_from"), monthly: list(monthly, "month"),
    last_7_days: { versions: share(versions), macos: share(macos), installed: share(ages) },
  };
}

// ---- the page ----

const safe = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const INSTALLED = { new: "Today", week: "This past week", month: "This past month", older: "Longer ago" };

function page(t) {
  const most = Math.max(1, ...t.daily.map((d) => d.people));
  const figure = (n, what) => `<div><b>${n.toLocaleString("en")}</b><span>${what}</span></div>`;
  const bars = t.daily.map((d) => `<i style="height:${(d.people / most * 100).toFixed(1)}%" title="${d.day}: ${d.people}"></i>`).join("");
  const table = (title, rows) => `<section><h2>${title}</h2><table>${rows.map(([a, b]) => `<tr><td>${safe(a)}</td><td>${b}</td></tr>`).join("") || "<tr><td>Nothing yet</td></tr>"}</table></section>`;
  const parts = (rows, name) => {
    const all = rows.reduce((n, r) => n + r.pings, 0) || 1;
    return rows.slice(0, 8).map((r) => [name(r.name), `${Math.round(r.pings / all * 100)}%`]);
  };
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Keymonk stats</title>
<style>
:root{color-scheme:light dark;--line:light-dark(#e4e6ea,#2c2e33);--dim:light-dark(#5d636e,#9aa0ab);--bar:light-dark(#2060c8,#6aa2f7)}
body{font:15px/1.5 -apple-system,system-ui,sans-serif;max-width:760px;margin:0 auto;padding:32px 20px 64px}
h1{font-size:20px;margin:0 0 20px}h2{font-size:13px;margin:0 0 8px;color:var(--dim);font-weight:600}p{color:var(--dim);font-size:13px}
.now{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:28px}.now b{display:block;font-size:32px;line-height:1.2;font-variant-numeric:tabular-nums}.now span{color:var(--dim);font-size:13px}
.bars{display:flex;align-items:flex-end;gap:2px;height:140px;border-bottom:1px solid var(--line);margin-bottom:6px}.bars i{flex:1;max-width:28px;min-height:1px;background:var(--bar);border-radius:2px 2px 0 0}
.ends{display:flex;justify-content:space-between;color:var(--dim);font-size:12px;margin-bottom:28px}
.lists{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:28px}table{width:100%;border-collapse:collapse}td{padding:6px 0;border-top:1px solid var(--line)}td+td{text-align:right;font-variant-numeric:tabular-nums}
</style>
<h1>Keymonk stats</h1>
<div class="now">${figure(t.today, "people today so far")}${figure(t.this_week, "this week")}${figure(t.this_month, "this month")}</div>
<h2>People each day</h2><div class="bars">${bars}</div><div class="ends"><span>${t.daily[0]?.day ?? ""}</span><span>${t.daily.at(-1)?.day ?? ""}</span></div>
<div class="lists">
${table("Weeks, from Monday", t.weekly.slice(-8).reverse().map((w) => [w.week_from, w.people]))}
${table("Months", t.monthly.toReversed().map((m) => [m.month, m.people]))}
${table("Version, last 7 days", parts(t.last_7_days.versions, (n) => n))}
${table("macOS, last 7 days", parts(t.last_7_days.macos, (n) => `macOS ${n}`))}
${table("Installed, last 7 days", parts(t.last_7_days.installed, (n) => INSTALLED[n] ?? n))}
</div>
<p>Days, weeks and months are in UTC. Cloudflare keeps about three months, so the oldest week and month can be cut short.</p></html>`;
}
