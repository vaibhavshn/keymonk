// Run with: node --test site/worker.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import worker, { read, totals } from "./worker.js";

const good = { version: "0.12.0", macos: 27, age: "week", week: true, month: false };
const at = (path, init) => new Request(`https://example.com/keymonk/api/${path}`, init);
const ping = (body, headers = {}) => at("ping", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers });
const login = (key) => ({ Authorization: `Basic ${btoa(`me:${key}`)}` });

function counter(open = true) {
  const points = [];
  return { points, env: { USAGE: { writeDataPoint: (p) => points.push(p) }, LIMIT: { limit: async () => ({ success: open }) } } };
}

test("a ping becomes one count with only what it said", async () => {
  const { points, env } = counter();
  const answer = await worker.fetch(ping(good, { "CF-Connecting-IP": "203.0.113.9", "User-Agent": "Keymonk" }), env);
  assert.equal(answer.status, 204);
  assert.deepEqual(points, [{ indexes: ["ping"], blobs: ["0.12.0", "27", "week"], doubles: [1, 1, 0] }]);
});

test("anything Keymonk doesn't send isn't counted", async () => {
  const bad = [
    "", "{", "null", "[]", "1", { ...good, id: "x" }, { ...good, version: "0.12" }, { ...good, version: "<b>" },
    { ...good, macos: "27" }, { ...good, macos: 9 }, { ...good, age: "2 years" }, { ...good, week: 1 }, " ".repeat(300) + JSON.stringify(good),
  ];
  for (const body of bad) {
    const { points, env } = counter();
    assert.equal((await worker.fetch(ping(body), env)).status, 400, JSON.stringify(body));
    assert.equal(points.length, 0);
  }
  assert.equal(read(JSON.stringify(good)).macos, "27");
});

test("web pages, floods and other methods are turned away", async () => {
  const { points, env } = counter();
  assert.equal((await worker.fetch(ping(good, { Origin: "https://example.org" }), env)).status, 403);
  assert.equal((await worker.fetch(at("ping"), env)).status, 405);
  assert.equal((await worker.fetch(at("other"), env)).status, 404);
  assert.equal((await worker.fetch(ping(good), counter(false).env)).status, 429);
  assert.equal(points.length, 0);
});

test("a preview without counts still answers", async () => {
  assert.equal((await worker.fetch(ping(good), {})).status, 204);
  assert.equal((await worker.fetch(at("stats"), {})).status, 503);
});

test("stats need the password", async () => {
  const asked = [];
  const env = { STATS_KEY: "right", COUNTS: { query: async (q) => { asked.push(q.query); return { data: [] }; } } };
  for (const headers of [{}, login("wrong"), login(""), { Authorization: "Basic %%%" }, { Authorization: "Bearer right" }]) {
    const answer = await worker.fetch(at("stats", { headers }), env);
    assert.equal(answer.status, 401);
    assert.match(answer.headers.get("WWW-Authenticate"), /^Basic /);
  }
  assert.equal(asked.length, 0);
  const answer = await worker.fetch(at("stats", { headers: login("right") }), env);
  assert.equal(answer.status, 200);
  assert.equal((await answer.json()).today, 0);
  assert.equal(asked.length, 4);
  const shown = await worker.fetch(at("stats", { headers: { ...login("right"), Accept: "text/html" } }), env);
  assert.match(await shown.text(), /Keymonk stats/);
  env.COUNTS.query = async () => { throw new Error("no table"); };
  assert.equal((await worker.fetch(at("stats", { headers: login("right") }), env)).status, 502);
});

test("days add up into weeks from Monday and into months", () => {
  const row = (day, people, weekly, monthly) => ({ day, people, weekly, monthly });
  // 28 December 2026 is a Monday.
  const t = totals([row("2026-12-27 00:00:00", 4, 1, 0), row("2026-12-28T00:00:00Z", 5, 5, 1), row("2026-12-31", 6, 2, 0), row("2027-01-01", 3, 1, 3)],
    [{ name: "0.12.0", people: 2 }, { name: "0.13.0", people: 9 }], [], [], Date.UTC(2027, 0, 2, 13));
  assert.deepEqual(t.daily.map((d) => d.people), [4, 5, 0, 0, 6, 3, 0]);
  assert.deepEqual(t.weekly, [{ week_from: "2026-12-21", people: 1 }, { week_from: "2026-12-28", people: 8 }]);
  assert.deepEqual(t.monthly, [{ month: "2026-12", people: 1 }, { month: "2027-01", people: 3 }]);
  assert.deepEqual([t.today, t.this_week, t.this_month], [0, 8, 3]);
  assert.equal(t.last_7_days.versions[0].name, "0.13.0");
});
