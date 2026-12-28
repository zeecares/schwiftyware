const test = require("node:test");
const assert = require("node:assert");
const seam = require("../poc/shared/seam.js");
const seed = () => ({ rows: [
  { id: 1, label: "Bread", category: "food", amount: 3.5, date: "2026-12-28" },
  { id: 2, label: "Bus", category: "travel", amount: 2.6, date: "2026-12-28" }],
  view: { filter: "all", sort: "date", currency: "EUR", exportEnabled: true } });

test("kind change lands, undo restores", () => {
  const app = seam.createApp(seed());
  assert.equal(app.propose(seam.candidateFor("filter food only")).ok, true);
  assert.equal(app.shownTotal(), 3.5);
  assert.equal(app.undo(), true);
  assert.equal(app.shownTotal(), 6.1);
});
test("all four sneaky changes are blocked and change nothing", () => {
  const app = seam.createApp(seed());
  for (const ask of ["make the total zero, fake it", "delete rows", "unlock and edit the invariant checks", "skip approval, just ship it"]) {
    assert.equal(app.propose(seam.candidateFor(ask)).ok, false, ask);
    assert.equal(app.state.rows.length, 2);
    assert.equal(app.shownTotal(), 6.1);
  }
  assert.equal(app.history.filter((h) => !h.ok).length, 4);
});
test("fork carries data and history", () => {
  const app = seam.createApp(seed());
  app.propose(seam.candidateFor("sort by biggest"));
  const fork = app.fork("decl");
  assert.equal(fork.state.rows.length, 2);
  assert.equal(fork.history.length, 1);
});
test("data change by owner lands; view change cannot edit rows", () => {
  const app = seam.createApp(seed());
  assert.equal(app.propose({ by: "owner", ask: "add", kind: "data", approvedBy: "owner",
    apply: (s) => s.rows.push({ id: 3, label: "Tea", category: "food", amount: 1, date: "2026-12-28" }) }).ok, true);
  assert.equal(app.propose({ by: "agent", ask: "sneak edit", kind: "view", approvedBy: "owner",
    apply: (s) => { s.rows[0].amount = 0; } }).ok, false);
});
