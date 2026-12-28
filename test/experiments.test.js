const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const S = require("../experiments/core.js");

test("content address: same content, same hash; change, new hash", () => {
  assert.equal(S.hash({ say: "Grand" }), S.hash({ say: "Grand" }));
  assert.notEqual(S.hash({ say: "Grand" }), S.hash({ say: "Deadly" }));
});
test("gate refuses and receipt says why", () => {
  const v = S.gate([1], [], [{ rule: "Nothing deleted", check: (b, a) => a.length >= b.length || "Deleted" }]);
  assert.equal(v.ok, false);
  const r = S.receipt("delete everything", [1], [], v);
  assert.match(S.receiptHtml(r), /Refused/);
  assert.match(r.id, /^sw[0-9a-f]{16}$/);
});
test("shared change round-trips through a link payload", () => {
  const change = { selected: 1, change: "big", ask: "make it bigger ✓" };
  global.btoa = (s) => Buffer.from(s, "binary").toString("base64");
  global.atob = (s) => Buffer.from(s, "base64").toString("binary");
  assert.deepEqual(S.decodeChange(S.encodeChange(change)), change);
});
test("regeneration equivalence: different code, same behavior; mismatch caught", () => {
  const rows = [{ name: "bread", amount: 4, category: "food" }, { name: "bus", amount: 3, category: "travel" }];
  const A = (rs) => rs.filter((r) => r.category === "food").map((r) => r.name);
  const B = (rs) => { const out = []; for (const r of rs) if (r.category === "food") out.push(r.name); return out; };
  assert.equal(S.equivalent(A, B, [rows, []]).ok, true);
  assert.equal(S.equivalent(A, () => ["fake"], [rows]).ok, false);
});
test("every experiment page exists, phone viewport, 60-second script", () => {
  const dir = path.join(__dirname, "..", "experiments");
  for (const f of ["index.html", "e1-point-say.html", "e2-definitions.html", "e3-rules-cells.html",
    "e4-live-objects.html", "e5-intent-cache.html", "e6-liquid-meets.html"]) {
    const html = fs.readFileSync(path.join(dir, f), "utf8");
    assert.match(html, /width=device-width/, f);
    if (f !== "index.html") assert.match(html, /60 seconds/, f);
  }
});
