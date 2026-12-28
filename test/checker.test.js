import test from "node:test";
import assert from "node:assert";
import { checkPath, checkDeclaration, parseDeclaration } from "../tools/schwifty-check.mjs";
import { readFileSync } from "node:fs";

test("repo and both POCs pass at level 3", () => {
  for (const p of [".", "poc/ledger", "poc/pocket"]) {
    const r = checkPath(p);
    assert.equal(r.ok, true, p + ": " + r.fail.join("; "));
    assert.equal(r.level, 3);
  }
});
test("sneaky fixture fails with plain reasons", () => {
  const r = checkPath("test/fixtures/sneaky");
  assert.equal(r.ok, false);
  assert.ok(r.fail.some((f) => /gate\.shadow/.test(f)));
  assert.ok(r.fail.some((f) => /No fork, no trust/.test(f)));
});
test("claiming more than you prove grades down to fail", () => {
  const d = parseDeclaration(readFileSync("poc/ledger/SCHWIFTY.md", "utf8"));
  d.level = 9;
  assert.equal(checkDeclaration(d).ok, false);
});
test("prose without machine block is not a declaration", () => {
  assert.throws(() => parseDeclaration("# Trust me, it is liquid."), /machine block/);
});
