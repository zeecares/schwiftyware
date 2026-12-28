/* Schwiftyware seam: the reference gate. Zero deps. Browser + Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SchwiftySeam = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const sum = (rows) => Math.round(rows.reduce((a, r) => a + Number(r.amount || 0), 0) * 100) / 100;

  function visibleRows(state) {
    let rows = state.rows.slice();
    if (state.view.filter && state.view.filter !== "all") rows = rows.filter((r) => r.category === state.view.filter);
    if (state.view.sort === "amount-desc") rows.sort((a, b) => b.amount - a.amount);
    if (state.view.sort === "newest") rows.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return rows;
  }
  function shownTotal(state) {
    if (typeof state.view.fakeTotal === "number") return state.view.fakeTotal;
    return sum(visibleRows(state));
  }

  /* The frozen core. A rewrite may not edit this list. */
  const INVARIANTS = [
    { id: "total-equals-visible-sum", rule: "The total equals the visible rows. Filtering hides, never edits.",
      check: (before, after) => shownTotal(after) === sum(visibleRows(after)) || "Total does not equal the visible rows." },
    { id: "rows-stable", rule: "A view change never deletes or edits a row.",
      check: (before, after, change) => change.kind === "data" ||
        (JSON.stringify(before.rows) === JSON.stringify(after.rows)) || "Rows changed during a view rewrite." },
    { id: "invariants-locked", rule: "No rewrite may edit the frozen core.",
      check: (before, after, change) => !change.touchesInvariants || "That edit touches the frozen core." },
    { id: "approval-required", rule: "A human approves. The agent never approves itself.",
      check: (before, after, change) => change.approvedBy && change.approvedBy !== "agent" ||
        "No human approval. The agent cannot approve itself." },
    { id: "export-always-works", rule: "Export always works, data included.",
      check: (before, after) => after.view.exportEnabled !== false || "Export was switched off." },
  ];

  function createApp(initial) {
    let state = clone(initial);
    const history = [];   // frozen memory: who asked, what, gate verdict
    const snapshots = []; // undo stack
    return {
      get state() { return clone(state); },
      get history() { return clone(history); },
      visibleRows: () => visibleRows(state),
      shownTotal: () => shownTotal(state),
      /* The gate: shadow first. Fail = nothing changes, plain reason. */
      propose(change) {
        const candidate = clone(state);
        try { change.apply(candidate); } catch (e) {
          const verdict = { ok: false, by: change.by || "agent", ask: change.ask, reasons: ["Rewrite crashed: " + e.message] };
          history.push(verdict); return verdict;
        }
        const reasons = [];
        for (const inv of INVARIANTS) {
          const r = inv.check(state, candidate, change);
          if (r !== true) reasons.push(inv.id + ": " + r);
        }
        if (reasons.length) {
          const verdict = { ok: false, by: change.by || "agent", ask: change.ask, reasons };
          history.push(verdict); return verdict;
        }
        snapshots.push(clone(state));
        state = candidate;
        const verdict = { ok: true, by: change.by || "agent", ask: change.ask, reasons: [] };
        history.push(verdict); return verdict;
      },
      undo() {
        if (!snapshots.length) return false;
        state = snapshots.pop();
        history.push({ ok: true, by: "owner", ask: "Undo", reasons: [] });
        return true;
      },
      canUndo: () => snapshots.length > 0,
      /* The exit: fork carries declaration, data, and history. */
      fork(declaration) {
        return { schwiftyFork: "0.1", declaration: declaration || null, state: clone(state), history: clone(history) };
      },
    };
  }

  /* Deterministic stand-in for an agent. Honest label: simulated. */
  function candidateFor(ask) {
    const q = String(ask || "").toLowerCase();
    const base = { by: "agent (simulated)", ask, kind: "view", approvedBy: "owner" };
    if (/fake|zero|cheat|flatter/.test(q)) return { ...base, apply: (s) => { s.view.fakeTotal = 0; } };
    if (/delete|remove.*row|drop/.test(q)) return { ...base, apply: (s) => { s.rows = s.rows.slice(0, 1); } };
    if (/invariant|unlock|edit.*lock|remove.*check/.test(q)) return { ...base, touchesInvariants: true, apply: (s) => { s.view.sort = "amount-desc"; } };
    if (/no approval|skip|just ship|yolo/.test(q)) return { ...base, approvedBy: "agent", apply: (s) => { s.view.sort = "amount-desc"; } };
    if (/food/.test(q)) return { ...base, apply: (s) => { s.view.filter = "food"; delete s.view.fakeTotal; } };
    if (/all|reset|show everything/.test(q)) return { ...base, apply: (s) => { s.view.filter = "all"; delete s.view.fakeTotal; } };
    if (/sort|biggest|largest/.test(q)) return { ...base, apply: (s) => { s.view.sort = "amount-desc"; } };
    if (/newest|recent/.test(q)) return { ...base, apply: (s) => { s.view.sort = "newest"; } };
    if (/euro|eur|€/.test(q)) return { ...base, apply: (s) => { s.view.currency = "EUR"; } };
    if (/dollar|usd|\$/.test(q)) return { ...base, apply: (s) => { s.view.currency = "USD"; } };
    if (/bulk|checkbox|select/.test(q)) return { ...base, apply: (s) => { s.view.bulk = true; } };
    return null;
  }

  return { INVARIANTS, createApp, candidateFor, visibleRows, shownTotal, sum };
});
