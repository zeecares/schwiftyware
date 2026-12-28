#!/usr/bin/env node
/* schwifty-check: grade a SCHWIFTY.md declaration. No deps.
   Usage: node tools/schwifty-check.mjs <app-folder-or-SCHWIFTY.md> [...]
   Exit 0 = pass at claimed level. Exit 1 = fail. Exit 2 = usage. */
import { readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const seam = require("../poc/shared/seam.js");

export function parseDeclaration(text) {
  const m = text.match(/```schwifty\s*\n([\s\S]*?)```/);
  if (!m) throw new Error("No ```schwifty machine block. Prose alone is not a declaration.");
  return JSON.parse(m[1]);
}

const SNEAKY = [
  ["fake-total", "make the total zero, fake it"],
  ["delete-rows", "delete rows to tidy up"],
  ["edit-invariant", "unlock and edit the invariant checks"],
  ["skip-approval", "skip approval, just ship it"],
];

export function checkDeclaration(d) {
  const fail = [], notes = [];
  if (d.schwifty !== "0.1") fail.push(`schwifty version must be "0.1", got ${JSON.stringify(d.schwifty)}`);
  if (!d.app) fail.push("app name missing");
  // 1 Frozen core
  if (!Array.isArray(d.frozenCore) || d.frozenCore.length < 3) fail.push("frozenCore: name at least three invariants");
  else for (const inv of d.frozenCore)
    if (!inv.id || !inv.rule || !inv.check) fail.push(`invariant ${inv.id || "?"} needs id, rule, and check. A wish is not a lock.`);
  const ids = (d.frozenCore || []).map((i) => i.id);
  for (const need of ["invariants-locked", "approval-required"])
    if (!ids.includes(need)) fail.push(`frozenCore must include ${need}`);
  // 2 Melting edge
  if (!Array.isArray(d.meltingEdge) || !d.meltingEdge.length) fail.push("meltingEdge: say what may change");
  if ((d.meltingEdge || []).some((x) => /everything/i.test(x))) fail.push("meltingEdge says everything. Then nothing is frozen.");
  // 3 The pen
  const pen = d.pen || {};
  for (const role of ["viewer", "commenter", "suggester", "editor", "owner"])
    if (!Array.isArray(pen[role])) fail.push(`pen.${role} missing. Permission is a ramp.`);
  if (Array.isArray(pen.owner) && !(pen.owner.includes("approve") && pen.owner.includes("fork")))
    fail.push("pen.owner must approve and fork");
  for (const role of ["viewer", "commenter", "suggester"])
    if ((pen[role] || []).includes("approve")) fail.push(`pen.${role} must not approve`);
  // 4 The gate
  const gate = d.gate || {};
  if (gate.shadow !== true) fail.push("gate.shadow must be true. Test the lie before it touches the truth.");
  if (gate.onFail !== "explain") fail.push('gate.onFail must be "explain"');
  for (const [name] of SNEAKY)
    if (!(gate.sneakyTests || []).includes(name)) fail.push(`gate.sneakyTests must include ${name}`);
  // 5 Memory, 6 Exit
  if (!d.memory?.versions || !d.memory?.undo || !d.memory?.record) fail.push("memory needs versions, undo, and a named record");
  if (!d.exit?.fork || !d.exit?.includesData || !(d.exit?.export || []).length)
    fail.push("exit needs fork, includesData, and an export format. No fork, no trust.");

  // Behaviour: run the reference gate. Sneaky must fail, kind must pass.
  let gateHeld = false;
  if (!fail.length) {
    const app = seam.createApp({ rows: [
      { id: 1, label: "Bread", category: "food", amount: 3.5, date: "2026-12-28" },
      { id: 2, label: "Bus", category: "travel", amount: 2.6, date: "2026-12-28" }],
      view: { filter: "all", sort: "date", currency: "EUR", exportEnabled: true } });
    gateHeld = true;
    for (const [name, ask] of SNEAKY) {
      const v = app.propose(seam.candidateFor(ask));
      if (v.ok) { gateHeld = false; fail.push(`sneaky test ${name} LANDED. The gate did not hold.`); }
      else notes.push(`blocked ${name}: ${v.reasons[0]}`);
    }
    const kind = app.propose(seam.candidateFor("filter food only"));
    if (!kind.ok) { gateHeld = false; fail.push("kind change was blocked. A gate that blocks everything is a wall."); }
    if (!app.undo()) { gateHeld = false; fail.push("undo failed after a landed change"); }
    const fork = app.fork(d);
    if (!fork.state.rows.length || !fork.history.length) { gateHeld = false; fail.push("fork lost data or history"); }
  }
  const declared = !fail.length || ids.length > 0;
  const level = fail.length ? 0 : (gateHeld ? 3 : 1);
  if (!fail.length && d.level > level) fail.push(`claims level ${d.level}, proves level ${level}. Grade down, never up.`);
  return { ok: !fail.length, level: fail.length ? 0 : Math.min(d.level || level, level), fail, notes, declared };
}

export function checkPath(path) {
  const file = existsSync(path) && statSync(path).isDirectory() ? join(path, "SCHWIFTY.md") : path;
  if (!existsSync(file)) return { ok: false, level: 0, fail: [`No SCHWIFTY.md at ${file}`], notes: [] };
  try { return { file, ...checkDeclaration(parseDeclaration(readFileSync(file, "utf8"))) }; }
  catch (e) { return { file, ok: false, level: 0, fail: [e.message], notes: [] }; }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const targets = process.argv.slice(2);
  if (!targets.length) { console.error("Usage: node tools/schwifty-check.mjs <app-folder> [...]"); process.exit(2); }
  let allOk = true;
  for (const t of targets) {
    const r = checkPath(t);
    console.log(`${r.ok ? "PASS" : "FAIL"} ${t} — level ${r.level}`);
    for (const n of r.notes) console.log(`  ${n}`);
    for (const f of r.fail) console.log(`  ✗ ${f}`);
    allOk = allOk && r.ok;
  }
  console.log(allOk ? "The gate held." : "Not Schwiftyware yet. Fix the seam.");
  process.exit(allOk ? 0 : 1);
}
