// Schwifty wow core: receipt is the unit. No host, no plugins.
// A change is a sentence with proof. It travels in a link.
(function (root) {
  "use strict";
  function hash(s) { let h = 5381; s = String(s); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function encode(obj) {
    const json = JSON.stringify(obj);
    const b64 = typeof Buffer !== "undefined" ? Buffer.from(json, "utf8").toString("base64") : btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decode(str) {
    try {
      const b64 = String(str).replace(/-/g, "+").replace(/_/g, "/");
      const json = typeof Buffer !== "undefined" ? Buffer.from(b64, "base64").toString("utf8") : decodeURIComponent(escape(atob(b64)));
      return JSON.parse(json);
    } catch (e) { return null; }
  }
  // checks: [{name, ok, why}] -> verdict. Gate never edits; it only says yes/no + why.
  function gate(checks) {
    const failed = checks.filter((c) => !c.ok);
    return { ok: failed.length === 0, reasons: failed.map((c) => c.why || c.name), passed: checks.filter((c) => c.ok).map((c) => c.name) };
  }
  function receipt(intent, before, after, checks, author) {
    const v = gate(checks);
    const body = { intent, before, after, author: author || "you", ok: v.ok, proof: v.passed, reasons: v.reasons };
    body.id = hash(JSON.stringify(body));
    return body;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  const api = { hash, encode, decode, gate, receipt, esc };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Wow = api;
})(typeof window !== "undefined" ? window : globalThis);
