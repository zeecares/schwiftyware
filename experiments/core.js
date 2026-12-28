/* Schwifty experiments core: one receipt shape, one gate. Browser + Node, zero deps.
   A change is a behavior diff with proof. Code is evidence, not the thing. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SchwiftyExp = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  const clone = (x) => JSON.parse(JSON.stringify(x));
  /* Content address: same content, same name, anywhere. FNV-1a, demo-grade. */
  function hash(value) {
    const s = typeof value === "string" ? value : JSON.stringify(value);
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    for (let i = 0; i < s.length; i++) {
      h1 = Math.imul(h1 ^ s.charCodeAt(i), 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (s.charCodeAt(i) + i), 0x85ebca6b) >>> 0;
    }
    return "sw" + h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
  }
  /* The gate: run checks in shadow. Fail = nothing lands, plain reasons. */
  function gate(before, after, checks) {
    const results = checks.map((c) => {
      let ok = false, reason = "";
      try { const r = c.check(clone(before), clone(after)); ok = r === true; if (!ok) reason = String(r); }
      catch (e) { reason = "Check crashed: " + e.message; }
      return { rule: c.rule, ok, reason };
    });
    return { ok: results.every((r) => r.ok), results };
  }
  /* Receipt: the unit that travels. Intent, behavior diff, proof. */
  function receipt(ask, before, after, verdict) {
    const body = { ask, before, after, checks: verdict.results, ok: verdict.ok };
    return { id: hash(body), ...body };
  }
  function encodeChange(change) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(change))))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decodeChange(text) {
    const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(escape(atob(b64))));
  }
  /* Equivalence: two implementations, same behavior on every case, or it is not regeneration. */
  function equivalent(fnA, fnB, cases) {
    const rows = cases.map((input) => {
      const a = fnA(clone(input)), b = fnB(clone(input));
      return { input, a, b, ok: JSON.stringify(a) === JSON.stringify(b) };
    });
    return { ok: rows.every((r) => r.ok), rows };
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function receiptHtml(r) {
    if (!r) return "";
    const checks = r.checks.map((c) =>
      `<li>${c.ok ? "✓" : "✗"} ${esc(c.rule)}${c.ok ? "" : " — " + esc(c.reason)}</li>`).join("");
    return `<div class="receipt ${r.ok ? "ok" : "no"}"><strong>${r.ok ? "Changed. Proved." : "Refused. Nothing changed."}</strong>
      <div class="mono">receipt ${esc(r.id)}</div><div>Ask: ${esc(r.ask)}</div><ul>${checks}</ul></div>`;
  }
  return { clone, hash, gate, receipt, encodeChange, decodeChange, equivalent, esc, receiptHtml };
});
