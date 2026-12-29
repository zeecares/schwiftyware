const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const Wow = require("../wow/core.js");

test("receipt travels in a link and back, unicode intact", () => {
  const r = Wow.receipt("Clara 睡觉 at 7:30", "quiet 9", "quiet 8", [{ name: "clara-sleeps", ok: true }]);
  const back = Wow.decode(Wow.encode(r));
  assert.equal(back.intent, "Clara 睡觉 at 7:30");
  assert.equal(back.id, r.id);
  assert.equal(back.ok, true);
});
test("gate refuses with plain reasons, proof lists passes", () => {
  const r = Wow.receipt("game until 10", "8", "10", [
    { name: "clara-sleeps", ok: false, why: "Clara sleeps at 7:30. Quiet after 9." },
    { name: "undo-kept", ok: true }]);
  assert.equal(r.ok, false);
  assert.match(r.reasons[0], /Clara/);
  assert.deepEqual(r.proof, ["undo-kept"]);
});
test("tampered link decodes to null, never throws", () => {
  assert.equal(Wow.decode("!!!not-base64!!!"), null);
});
test("three POCs exist, phone viewport, 60s script, bricks, share", () => {
  for (const f of ["sentence.html", "river.html", "regrow.html", "index.html"]) {
    const html = fs.readFileSync(path.join(__dirname, "..", "wow", f), "utf8");
    assert.match(html, /width=device-width/, f);
    assert.match(html, /wow\.css/, f);
  }
  for (const f of ["sentence.html", "river.html", "regrow.html"]) {
    const html = fs.readFileSync(path.join(__dirname, "..", "wow", f), "utf8");
    assert.match(html, /(60|10) seconds/i, f + " script");
    assert.match(html, /brick/i, f + " bricks");
    assert.match(html, /core\.js/, f + " core");
    assert.match(html, /receipt/i, f + " receipt");
  }
});
