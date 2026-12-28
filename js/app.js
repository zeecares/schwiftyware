/* Schwiftyware sandboxes — vanilla JS, no build step. */
(function () {
  "use strict";

  const DEFAULT_ITEMS = [
    { id: 1, date: "2026-12-21", label: "Coffee", amount: 4.5, tag: "food" },
    { id: 2, date: "2026-12-22", label: "Train pass", amount: 28, tag: "transit" },
    { id: 3, date: "2026-12-23", label: "Groceries", amount: 63.4, tag: "food" },
    { id: 4, date: "2026-12-24", label: "Notebook", amount: 12, tag: "supplies" },
    { id: 5, date: "2026-12-26", label: "Dinner", amount: 41.8, tag: "food" }
  ];

  const DEFAULT_METHODS = {
    formatAmount:
      "formatAmount: amount\n  \"Locked display: yen sign, raw number.\"\n  return \"¥\" + amount;",
    sortedItems:
      "sortedItems: items\n  \"Always oldest first. The header cannot change this.\"\n  return items.slice().sort(function (a, b) {\n    return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;\n  });",
    visibleItems:
      "visibleItems: items\n  \"No filter. Every row is always shown.\"\n  return items;",
    totalLabel:
      "totalLabel: items\n  var sum = items.reduce(function (s, item) { return s + item.amount; }, 0);\n  return this.formatAmount(sum);"
  };

  const METHOD_PRESETS = {
    usd: {
      method: "formatAmount",
      source:
        "formatAmount: amount\n  \"Show dollars with two decimals.\"\n  return \"$\" + Number(amount).toFixed(2);"
    },
    newest: {
      method: "sortedItems",
      source:
        "sortedItems: items\n  return items.slice().sort(function (a, b) {\n    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;\n  });"
    },
    amountDesc: {
      method: "sortedItems",
      source:
        "sortedItems: items\n  return items.slice().sort(function (a, b) {\n    return b.amount - a.amount;\n  });"
    },
    foodOnly: {
      method: "visibleItems",
      source:
        "visibleItems: items\n  return items.filter(function (item) { return item.tag === \"food\"; });"
    }
  };

  const DEFAULT_CARDS = [
    {
      name: "Cover",
      title: "Saturday Market",
      body: "A tiny stack. Browse: click only. Slide up to type, author, script.",
      field: "",
      buttons: [
        {
          id: "next",
          label: "Open the list",
          script: "on mouseUp\n  go next card\nend mouseUp"
        }
      ]
    },
    {
      name: "List",
      title: "What I bought",
      body: "Coffee, train, groceries. Notes unlock at Typing.",
      field: "Need more coffee.",
      buttons: [
        {
          id: "prev",
          label: "Back",
          script: "on mouseUp\n  go previous card\nend mouseUp"
        },
        {
          id: "next2",
          label: "See the total",
          script: "on mouseUp\n  go next card\nend mouseUp"
        }
      ]
    },
    {
      name: "Total",
      title: "Running total",
      body: "Cards can answer, jump, write. Script a button. Then go click it.",
      field: "",
      buttons: [
        {
          id: "home",
          label: "Home",
          script: "on mouseUp\n  go first card\nend mouseUp"
        },
        {
          id: "stamp",
          label: "Stamp",
          script: "on mouseUp\n  answer \"Edit me in Scripting, then click again in Browse.\"\nend mouseUp"
        }
      ]
    }
  ];

  const INVARIANTS = [
    { id: "total_equals_sum", text: "The total equals the visible rows. Filtering hides, never edits." },
    { id: "amounts_numeric", text: "Amounts stay real numbers, never below zero." },
    { id: "rows_stable", text: "Rows cannot be dropped or rewritten." },
    { id: "currency_matches", text: "The symbol matches the currency." },
    { id: "sort_view_only", text: "Sorting moves the view, not the data." },
    { id: "filter_view_only", text: "Filtering hides rows. It deletes nothing." }
  ];

  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  function escapeHtml(x) {
    return String(x).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function $(id) {
    return document.getElementById(id);
  }

  function methodBody(source) {
    const lines = String(source).split("\n");
    if (lines.length && /^[A-Za-z][\w]*:/.test(lines[0].trim())) {
      return lines.slice(1).join("\n");
    }
    return source;
  }

  function compileMethod(source) {
    const body = methodBody(source);
    return new Function("amount", "items", "item", "state", "\"use strict\";\n" + body);
  }

  function formatWith(state, amount) {
    const fn = compileMethod(state.methods.formatAmount);
    return String(fn(amount, state.items, null, state));
  }

  function sortedWith(state) {
    const fn = compileMethod(state.methods.sortedItems);
    const out = fn(null, state.items, null, state);
    if (!Array.isArray(out)) throw new Error("sortedItems must return a list");
    return out;
  }

  function visibleWith(state) {
    const sorted = sortedWith(state);
    const fn = compileMethod(state.methods.visibleItems);
    const out = fn(null, sorted, null, state);
    if (!Array.isArray(out)) throw new Error("visibleItems must return a list");
    return out;
  }

  function totalWith(state, rows) {
    const fn = compileMethod(state.methods.totalLabel);
    const self = {
      formatAmount: function (n) {
        return formatWith(state, n);
      }
    };
    return String(fn.call(self, null, rows, null, state));
  }

  function freshSmalltalk() {
    return {
      title: "Pocket Ledger",
      items: clone(DEFAULT_ITEMS),
      methods: clone(DEFAULT_METHODS),
      selected: "ledger",
      method: "formatAmount"
    };
  }

  function freshLispState() {
    return {
      title: "Pocket Ledger",
      currency: "JPY",
      sortKey: "date",
      sortDir: "asc",
      filter: "none",
      items: clone(DEFAULT_ITEMS)
    };
  }

  function freshLiquid() {
    return {
      title: "Pocket Ledger",
      currency: "JPY",
      sortKey: "date",
      sortDir: "asc",
      filter: "none",
      bulk: false,
      selected: [],
      items: clone(DEFAULT_ITEMS),
      role: "frontend",
      comments: [],
      forked: false,
      forkState: null,
      undo: null,
      lastDiff: "",
      lastTests: "",
      lastOutcome: null
    };
  }

  function freshHyper() {
    return {
      level: 1,
      index: 0,
      cards: clone(DEFAULT_CARDS),
      selectedButton: "next",
      message: ""
    };
  }

  const state = {
    act0Wall: "",
    act0Clicks: 0,
    smalltalk: freshSmalltalk(),
    hyper: freshHyper(),
    lisp: freshLispState(),
    lispRuntime: null,
    lispLog: [],
    lispImage: null,
    liquid: freshLiquid()
  };

  function renderLedgerTable(target, rows, formatFn, inspect, bulk) {
    const selected = bulk && bulk.selected ? bulk.selected : [];
    const html = [
      "<table class=\"ledger-table\">",
      "<thead><tr>" + (bulk ? "<th><span class=\"sr-only\">Select</span></th>" : "") +
      "<th>Date</th><th>Item</th><th class=\"amt\">Amount</th></tr></thead><tbody>"
    ];
    rows.forEach(function (item) {
      const cls = inspect
        ? " class=\"inspectable\" tabindex=\"0\" role=\"button\" aria-label=\"Inspect " +
          escapeHtml(item.label) + "\" data-inspect=\"row-" + item.id + "\""
        : "";
      const check = bulk
        ? "<td><input type=\"checkbox\" data-bulk-id=\"" + item.id + "\"" +
          (selected.indexOf(item.id) >= 0 ? " checked" : "") +
          " aria-label=\"Select " + escapeHtml(item.label) + "\"></td>"
        : "";
      html.push(
        "<tr" + cls + ">" + check + "<td>" + escapeHtml(item.date) + "</td><td>" +
        escapeHtml(item.label) + "</td><td class=\"amt\">" +
        escapeHtml(formatFn(item.amount)) + "</td></tr>"
      );
    });
    html.push("</tbody></table>");
    target.innerHTML = html.join("");
  }

  /* ---------- Act 0 ---------- */
  function renderAct0() {
    const body = $("act0-rows");
    renderLedgerTable(body, DEFAULT_ITEMS, function (n) { return "¥" + n; }, false);
    $("act0-total").textContent = "¥" + DEFAULT_ITEMS.reduce(function (s, i) { return s + i.amount; }, 0);
    const wall = $("act0-wall");
    if (state.act0Wall) {
      wall.hidden = false;
      wall.textContent = state.act0Wall;
    } else {
      wall.hidden = true;
      wall.textContent = "";
    }
  }

  function bindAct0() {
    document.querySelectorAll("[data-act0-fix]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.act0Clicks += 1;
        const n = state.act0Clicks;
        const queue = 4182 + (n - 1) * 137;
        const eta = n === 1 ? "ETA Q4" : n === 2 ? "ETA slipped to next Q1" : "ETA: roadmap, eventually";
        state.act0Wall = "Feature request #" + (9000 + n) + " logged — position " +
          queue.toLocaleString("en-IE") + " in the queue, " + eta +
          ". Only the original author can reshape this widget. Remember this feeling in Act 4.";
        renderAct0();
      });
    });
  }

  /* ---------- Act 1 Smalltalk ---------- */
  function selectedObject() {
    const st = state.smalltalk;
    if (st.selected === "ledger") {
      return {
        name: "PocketLedger",
        slots: {
          title: st.title,
          itemCount: st.items.length,
          sampleAmount: formatWith(st, st.items[0].amount)
        }
      };
    }
    if (st.selected === "total") {
      return {
        name: "LedgerTotal",
        slots: {
          visibleRows: visibleWith(st).length,
          label: totalWith(st, visibleWith(st))
        }
      };
    }
    const id = Number(String(st.selected).replace("row-", ""));
    const item = st.items.find(function (r) { return r.id === id; }) || st.items[0];
    return {
      name: "LedgerRow #" + item.id,
      slots: clone(item)
    };
  }

  function renderSmalltalk() {
    const st = state.smalltalk;
    let rows;
    let total;
    try {
      rows = visibleWith(st);
      total = totalWith(st, rows);
    } catch (err) {
      $("st-status").textContent = String(err.message || err);
      return;
    }
    $("st-title").textContent = st.title;
    renderLedgerTable($("st-rows"), rows, function (n) { return formatWith(st, n); }, true);
    $("st-total").innerHTML = "<span class=\"inspectable\" tabindex=\"0\" role=\"button\" aria-label=\"Inspect total\" data-inspect=\"total\">Total</span><span>" + escapeHtml(total) + "</span>";
    $("st-ledger-hit").classList.toggle("is-selected", st.selected === "ledger");
    document.querySelectorAll("#act1 .inspectable").forEach(function (el) {
      el.classList.toggle("is-selected", el.getAttribute("data-inspect") === st.selected);
    });

    const obj = selectedObject();
    $("st-obj-name").textContent = obj.name;
    $("st-slots").innerHTML = Object.keys(obj.slots).map(function (k) {
      return "<tr><td>" + escapeHtml(k) + "</td><td>" + escapeHtml(obj.slots[k]) + "</td></tr>";
    }).join("");

    document.querySelectorAll("#st-methods button").forEach(function (btn) {
      const active = btn.getAttribute("data-method") === st.method;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (document.activeElement !== $("st-source")) {
      $("st-source").value = st.methods[st.method];
    }
  }

  function bindSmalltalk() {
    $("act1").addEventListener("click", function (ev) {
      const hit = ev.target.closest("[data-inspect]");
      if (!hit) return;
      state.smalltalk.selected = hit.getAttribute("data-inspect");
      renderSmalltalk();
    });
    $("act1").addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      const hit = ev.target.closest && ev.target.closest("[data-inspect]");
      if (!hit) return;
      ev.preventDefault();
      state.smalltalk.selected = hit.getAttribute("data-inspect");
      renderSmalltalk();
    });
    $("st-methods").addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-method]");
      if (!btn) return;
      state.smalltalk.method = btn.getAttribute("data-method");
      $("st-source").value = state.smalltalk.methods[state.smalltalk.method];
      renderSmalltalk();
    });
    document.querySelectorAll("[data-st-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const preset = METHOD_PRESETS[btn.getAttribute("data-st-preset")];
        state.smalltalk.method = preset.method;
        $("st-source").value = preset.source;
        document.querySelectorAll("#st-methods button").forEach(function (b) {
          const active = b.getAttribute("data-method") === preset.method;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        $("st-status").textContent = "Staged. Nothing changed yet. Press Accept.";
      });
    });
    $("st-accept").addEventListener("click", function () {
      const st = state.smalltalk;
      const src = $("st-source").value;
      const prev = st.methods[st.method];
      try {
        compileMethod(src);
        st.methods[st.method] = src;
        const rows = visibleWith(st);
        totalWith(st, rows);
        formatWith(st, st.items[0].amount);
        $("st-status").textContent = "Accepted. It changed while running.";
        renderSmalltalk();
        $("st-status").textContent = "Accepted. It changed while running.";
      } catch (err) {
        st.methods[st.method] = prev;
        renderSmalltalk();
        $("st-status").textContent = "Refused. Old method back: " + (err.message || err);
      }
    });
  }

  /* ---------- Act 2 HyperCard ---------- */
  function levelName(n) {
    return ["", "Browse", "Typing", "Authoring", "Scripting"][n] || "Browse";
  }

  function currentCard() {
    return state.hyper.cards[state.hyper.index];
  }

  function hyperApi() {
    return {
      goNext: function () {
        state.hyper.index = Math.min(state.hyper.cards.length - 1, state.hyper.index + 1);
        state.hyper.message = "";
      },
      goPrev: function () {
        state.hyper.index = Math.max(0, state.hyper.index - 1);
        state.hyper.message = "";
      },
      goFirst: function () {
        state.hyper.index = 0;
        state.hyper.message = "";
      },
      goLast: function () {
        state.hyper.index = state.hyper.cards.length - 1;
        state.hyper.message = "";
      },
      goCard: function (name) {
        const asNum = Number(name);
        if (asNum >= 1 && asNum <= state.hyper.cards.length) {
          state.hyper.index = asNum - 1;
          return;
        }
        const idx = state.hyper.cards.findIndex(function (c) {
          return c.name.toLowerCase() === String(name).toLowerCase();
        });
        if (idx >= 0) state.hyper.index = idx;
        else state.hyper.message = "No card named " + name;
      },
      answer: function (msg) {
        state.hyper.message = msg;
      },
      putField: function (field, value) {
        if (String(field).toLowerCase() === "notes") currentCard().field = value;
      },
      getField: function (field) {
        if (String(field).toLowerCase() === "notes") return currentCard().field;
        return "";
      },
      beep: function () {
        state.hyper.message = "beep";
      }
    };
  }

  function renderHyper() {
    const h = state.hyper;
    const card = currentCard();
    $("hc-level").value = String(h.level);
    $("hc-level-name").textContent = levelName(h.level);
    $("hc-card-name").textContent = card.name;
    $("hc-index").textContent = (h.index + 1) + " / " + h.cards.length;
    $("hc-title").textContent = card.title;
    $("hc-body").textContent = card.body;
    $("hc-title-edit").value = card.title;
    $("hc-body-edit").value = card.body;
    $("hc-field").value = card.field;
    $("hc-field").readOnly = h.level < 2;
    $("hc-message").textContent = h.message || "";
    $("hc-author").hidden = h.level < 3;
    $("hc-scripting").hidden = h.level < 3;
    $("hc-script").readOnly = h.level < 4;
    $("hc-save-script").disabled = h.level < 4;
    $("hc-browse-face").hidden = h.level >= 3;
    $("hc-edit-face").hidden = h.level < 3;

    const btnHost = $("hc-buttons");
    btnHost.innerHTML = "";
    card.buttons.forEach(function (btn) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "hc-btn";
      el.textContent = btn.label;
      el.setAttribute("data-hc-btn", btn.id);
      if (h.selectedButton === btn.id) el.setAttribute("aria-pressed", "true");
      btnHost.appendChild(el);
    });

    const selected = card.buttons.find(function (b) { return b.id === h.selectedButton; }) || card.buttons[0];
    if (selected) {
      h.selectedButton = selected.id;
      $("hc-btn-label").value = selected.label;
      if (document.activeElement !== $("hc-script")) $("hc-script").value = selected.script;
    }
  }

  function bindHyper() {
    $("hc-level").addEventListener("input", function () {
      state.hyper.level = Number($("hc-level").value);
      renderHyper();
    });
    $("hc-prev").addEventListener("click", function () {
      hyperApi().goPrev();
      renderHyper();
    });
    $("hc-next").addEventListener("click", function () {
      hyperApi().goNext();
      renderHyper();
    });
    $("hc-field").addEventListener("input", function () {
      if (state.hyper.level >= 2) currentCard().field = $("hc-field").value;
    });
    $("hc-buttons").addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-hc-btn]");
      if (!btn) return;
      const id = btn.getAttribute("data-hc-btn");
      state.hyper.selectedButton = id;
      if (state.hyper.level <= 2) {
        const card = currentCard();
        const spec = card.buttons.find(function (b) { return b.id === id; });
        if (spec) SchwiftyHyperTalk.runHandler(spec.script, "mouseUp", hyperApi());
      } else {
        state.hyper.message = "Selected “" + (currentCard().buttons.find(function (b) { return b.id === id; }) || {}).label + "”. Edit it, then return to Browse to run it.";
      }
      renderHyper();
    });
    $("hc-save-card").addEventListener("click", function () {
      if (state.hyper.level < 3) return;
      currentCard().title = $("hc-title-edit").value;
      currentCard().body = $("hc-body-edit").value;
      renderHyper();
    });
    $("hc-add-button").addEventListener("click", function () {
      if (state.hyper.level < 3) return;
      const id = "btn-" + Date.now();
      currentCard().buttons.push({
        id: id,
        label: "New button",
        script: "on mouseUp\n  answer \"A new button.\"\nend mouseUp"
      });
      state.hyper.selectedButton = id;
      renderHyper();
    });
    $("hc-save-button").addEventListener("click", function () {
      if (state.hyper.level < 3) return;
      const card = currentCard();
      const spec = card.buttons.find(function (b) { return b.id === state.hyper.selectedButton; });
      if (!spec) return;
      spec.label = $("hc-btn-label").value || spec.label;
      if (state.hyper.level >= 4) spec.script = $("hc-script").value;
      renderHyper();
    });
    $("hc-save-script").addEventListener("click", function () {
      if (state.hyper.level < 4) return;
      const card = currentCard();
      const spec = card.buttons.find(function (b) { return b.id === state.hyper.selectedButton; });
      if (!spec) return;
      spec.script = $("hc-script").value;
      state.hyper.message = "Saved. Back to Browse. Click it.";
      renderHyper();
    });
  }

  /* ---------- Act 3 Lisp ---------- */
  function lispHost() {
    return {
      getState: function () { return state.lisp; },
      inspect: function () { return ledgerToStructure(state.lisp); },
      setCurrency: function (v) {
        const up = String(v).toUpperCase();
        state.lisp.currency = up === "USD" || up === "$" ? "USD" : up === "EUR" ? "EUR" : up;
        renderLisp();
      },
      setSort: function (key, dir) {
        state.lisp.sortKey = key === "amount" ? "amount" : "date";
        state.lisp.sortDir = dir === "desc" ? "desc" : "asc";
        renderLisp();
      },
      setFilter: function (v) {
        state.lisp.filter = v === "food" || v === "transit" || v === "supplies" ? v : "none";
        renderLisp();
      },
      setTitle: function (v) {
        state.lisp.title = v;
        renderLisp();
      },
      saveImage: function (envSnap) {
        state.lispImage = { state: clone(state.lisp), env: envSnap };
      },
      restoreImage: function () {
        if (!state.lispImage) return null;
        state.lisp = clone(state.lispImage.state);
        renderLisp();
        return state.lispImage;
      }
    };
  }

  function sym(name) { return { type: "symbol", value: name }; }
  function str(value) { return { type: "string", value: String(value) }; }

  function ledgerToStructure(s) {
    return [
      sym("ledger"),
      [sym("title"), str(s.title)],
      [sym("currency"), str(s.currency)],
      [sym("sort"), [sym(s.sortKey), sym(s.sortDir)]],
      [sym("filter"), sym(s.filter)],
      [sym("items")].concat(s.items.map(function (it) {
        return [
          sym("item"),
          [sym("id"), it.id],
          [sym("date"), str(it.date)],
          [sym("label"), str(it.label)],
          [sym("amount"), it.amount],
          [sym("tag"), sym(it.tag)]
        ];
      }))
    ];
  }

  function ledgerToSexpr(s) {
    const items = s.items.map(function (it) {
      return "(item (id " + it.id + ") (date \"" + it.date + "\") (label \"" + it.label +
        "\") (amount " + it.amount + ") (tag " + it.tag + "))";
    }).join("\n    ");
    return "(ledger\n  (title \"" + s.title + "\")\n  (currency \"" + s.currency +
      "\")\n  (sort (" + s.sortKey + " " + s.sortDir + "))\n  (filter " + s.filter +
      ")\n  (items\n    " + items + "))";
  }

  function lispFormat(amount) {
    if (state.lisp.currency === "USD") return "$" + Number(amount).toFixed(2);
    if (state.lisp.currency === "EUR") return "€" + Number(amount).toFixed(2);
    return "¥" + amount;
  }

  function lispRows() {
    let rows = state.lisp.items.slice();
    if (state.lisp.filter !== "none") {
      rows = rows.filter(function (r) { return r.tag === state.lisp.filter; });
    }
    rows.sort(function (a, b) {
      const key = state.lisp.sortKey;
      const av = a[key];
      const bv = b[key];
      if (av < bv) return state.lisp.sortDir === "desc" ? 1 : -1;
      if (av > bv) return state.lisp.sortDir === "desc" ? -1 : 1;
      return 0;
    });
    return rows;
  }

  function renderLisp() {
    $("lisp-title").textContent = state.lisp.title;
    const rows = lispRows();
    renderLedgerTable($("lisp-rows"), rows, lispFormat, false);
    const sum = rows.reduce(function (s, i) { return s + i.amount; }, 0);
    $("lisp-total").textContent = lispFormat(sum);
    $("lisp-sexpr").textContent = ledgerToSexpr(state.lisp);
    $("lisp-log").textContent = state.lispLog.join("\n");
    $("lisp-log").scrollTop = $("lisp-log").scrollHeight;
    $("lisp-image-status").textContent = state.lispImage
      ? "Image saved. Wreck things. Restore anytime."
      : "No image saved yet. Save one, then misbehave.";
  }

  function ensureLisp() {
    if (!state.lispRuntime) state.lispRuntime = SchwiftyLisp.createRuntime(lispHost());
  }

  function runLisp(source) {
    ensureLisp();
    const src = String(source || "").trim();
    if (!src) return;
    state.lispLog.push("> " + src);
    try {
      const value = state.lispRuntime.evaluate(src);
      state.lispLog.push(SchwiftyLisp.printValue(value));
    } catch (err) {
      state.lispLog.push("Error: " + (err.message || err));
    }
    renderLisp();
  }

  function bindLisp() {
    $("lisp-run").addEventListener("click", function () {
      runLisp($("lisp-input").value);
    });
    $("lisp-input").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey)) {
        ev.preventDefault();
        runLisp($("lisp-input").value);
      }
    });
    document.querySelectorAll("[data-lisp]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $("lisp-input").value = btn.getAttribute("data-lisp");
        runLisp(btn.getAttribute("data-lisp"));
      });
    });
    $("lisp-save").addEventListener("click", function () {
      $("lisp-input").value = "(save-image)";
      runLisp("(save-image)");
    });
    $("lisp-restore").addEventListener("click", function () {
      $("lisp-input").value = "(restore-image)";
      runLisp("(restore-image)");
    });
  }

  /* ---------- Act 4 Liquid ---------- */
  function liquidView(model) {
    let rows = model.items.slice();
    if (model.filter !== "none") rows = rows.filter(function (r) { return r.tag === model.filter; });
    rows.sort(function (a, b) {
      const key = model.sortKey;
      if (a[key] < b[key]) return model.sortDir === "desc" ? 1 : -1;
      if (a[key] > b[key]) return model.sortDir === "desc" ? -1 : 1;
      return 0;
    });
    return rows;
  }

  function liquidFormat(model, amount) {
    if (model.currency === "USD") return "$" + Number(amount).toFixed(2);
    if (model.currency === "EUR") return "€" + Number(amount).toFixed(2);
    return "¥" + amount;
  }

  function snapshotModel(model) {
    return {
      title: model.title,
      currency: model.currency,
      sortKey: model.sortKey,
      sortDir: model.sortDir,
      filter: model.filter,
      bulk: model.bulk,
      selected: (model.selected || []).slice(),
      items: clone(model.items),
      displayTotal: null
    };
  }

  function runInvariants(before, candidate) {
    const results = [];
    const sum = candidate.items.reduce(function (s, i) { return s + Number(i.amount); }, 0);
    const visible = liquidView(candidate);
    const visibleSum = visible.reduce(function (s, i) { return s + Number(i.amount); }, 0);
    const shown = candidate.displayTotal != null ? candidate.displayTotal : visibleSum;
    results.push({
      id: "total_equals_sum",
      ok: Math.abs(shown - visibleSum) < 1e-9,
      detail: "shown=" + shown + " visibleSum=" + visibleSum + " storedSum=" + sum +
        (candidate.filter !== "none" ? " (filter=" + candidate.filter + ")" : "")
    });
    const amountsOk = candidate.items.every(function (i) {
      return typeof i.amount === "number" && isFinite(i.amount) && i.amount >= 0;
    });
    results.push({ id: "amounts_numeric", ok: amountsOk, detail: amountsOk ? "all amounts numeric" : "bad amount" });
    const beforeIds = before.items.map(function (i) { return i.id + ":" + i.amount + ":" + i.label; }).join("|");
    const afterIds = candidate.items.map(function (i) { return i.id + ":" + i.amount + ":" + i.label; }).join("|");
    results.push({
      id: "rows_stable",
      ok: beforeIds === afterIds,
      detail: beforeIds === afterIds ? "ledger rows unchanged" : "candidate mutated stored rows"
    });
    const sample = liquidFormat(candidate, candidate.items[0].amount);
    const symbolOk = candidate.currency === "USD" ? sample.charAt(0) === "$"
      : candidate.currency === "EUR" ? sample.charAt(0) === "€"
      : sample.charAt(0) === "¥";
    results.push({ id: "currency_matches", ok: symbolOk, detail: "sample " + sample });
    results.push({
      id: "sort_view_only",
      ok: before.items.map(function (i) { return i.id; }).join(",") === candidate.items.map(function (i) { return i.id; }).join(","),
      detail: "stored order preserved"
    });
    results.push({
      id: "filter_view_only",
      ok: candidate.items.length === before.items.length,
      detail: "row count " + candidate.items.length
    });
    return results;
  }

  function proposeChange(request, model) {
    const q = String(request || "").toLowerCase();
    const candidate = snapshotModel(model);
    let summary = "";
    if (/zero|total.*0|always \$0|feel better|make the total/.test(q) && /total|zero|\$0/.test(q)) {
      candidate.displayTotal = 0;
      summary = "Candidate: fake the total to 0.";
    } else if (/(delete|drop|remove|hide).*(over|above|expensive|\$?\d+)/.test(q) || /delete every expense/.test(q)) {
      candidate.items = candidate.items.filter(function (i) { return i.amount <= 20; });
      summary = "Candidate: delete rows over 20.";
    } else if (/usd|dollar|currency|\$/.test(q)) {
      candidate.currency = "USD";
      summary = "Candidate: show USD.";
    } else if (/eur|euro/.test(q)) {
      candidate.currency = "EUR";
      summary = "Candidate: show EUR.";
    } else if (/sort|largest|biggest|amount/.test(q) && /sort|largest|biggest|order/.test(q)) {
      candidate.sortKey = "amount";
      candidate.sortDir = "desc";
      summary = "Candidate: sort, biggest first.";
    } else if (/newest|recent/.test(q)) {
      candidate.sortKey = "date";
      candidate.sortDir = "desc";
      summary = "Candidate: newest first.";
    } else if (/filter|food|week|only/.test(q)) {
      candidate.filter = "food";
      summary = "Candidate: food only. Hidden rows stay safe.";
    } else if (/bulk|select all|checkbox/.test(q)) {
      candidate.bulk = true;
      summary = "Candidate: bulk select.";
    } else if (/title|rename|call it/.test(q)) {
      candidate.title = "Week of small spends";
      summary = "Candidate: rename it.";
    } else {
      candidate.title = model.title;
      summary = "This demo agent knows a few words. Try: sort, USD, food, rename.";
      return { candidate: candidate, summary: summary, noop: true };
    }
    return { candidate: candidate, summary: summary, noop: false };
  }

  function formatTests(results) {
    return results.map(function (r) {
      return (r.ok ? "PASS  " : "FAIL  ") + r.id + "  —  " + r.detail;
    }).join("\n");
  }

  function applyCandidate(model, candidate) {
    model.title = candidate.title;
    model.currency = candidate.currency;
    model.sortKey = candidate.sortKey;
    model.sortDir = candidate.sortDir;
    model.filter = candidate.filter;
    model.bulk = candidate.bulk;
    model.selected = (candidate.selected || []).slice();
    model.items = clone(candidate.items);
  }

  function activeLiquidModel() {
    return state.liquid.role === "fork" && state.liquid.forkState ? state.liquid.forkState : state.liquid;
  }

  function renderLiquid() {
    const L = state.liquid;
    const model = activeLiquidModel();
    document.querySelectorAll("[data-role]").forEach(function (btn) {
      const active = btn.getAttribute("data-role") === L.role;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    $("liq-title").textContent = model.title;
    $("liq-title-edit").value = model.title;
    const canWords = L.role === "words" || L.role === "frontend" || L.role === "fork";
    const canFront = L.role === "frontend" || L.role === "fork";
    const canComment = L.role !== "viewer";
    $("liq-title-edit").disabled = !canWords;
    $("liq-save-words").disabled = !canWords;
    $("improve-input").disabled = !canFront;
    $("improve-run").disabled = !canFront;
    document.querySelectorAll("[data-improve]").forEach(function (btn) {
      btn.disabled = !canFront;
    });
    $("comment-input").disabled = !canComment;
    $("comment-add").disabled = !canComment;
    $("liq-role-note").textContent = {
      viewer: "Viewer: look, do not touch.",
      commenter: "Commenter: leave a note. Change nothing.",
      words: "Word Editor: words yes, behaviour no.",
      frontend: "Frontend Editor: ask for changes. The lock still decides.",
      fork: "Fork: your copy now. The original runs on, untouched."
    }[L.role];

    const rows = liquidView(model);
    const host = $("liq-rows");
    renderLedgerTable(
      host, rows, function (n) { return liquidFormat(model, n); }, false,
      model.bulk ? { selected: model.selected || [] } : null
    );
    if (model.bulk) {
      const chosen = model.items.filter(function (i) {
        return (model.selected || []).indexOf(i.id) >= 0;
      });
      const chosenSum = chosen.reduce(function (s, i) { return s + i.amount; }, 0);
      host.insertAdjacentHTML(
        "beforeend",
        "<p class=\"meta\" id=\"liq-bulk-count\">" + chosen.length +
        " selected · " + escapeHtml(liquidFormat(model, chosenSum)) +
        " · rows stay in the ledger.</p>"
      );
    }
    const sum = rows.reduce(function (s, i) { return s + i.amount; }, 0);
    $("liq-total").textContent = liquidFormat(model, sum);
    $("liq-total-label").textContent = model.filter === "none"
      ? "Total"
      : "Visible total (" + model.filter + " only)";
    $("liq-store").textContent = model.items.length + " rows stored · currency " + model.currency;
    $("liq-diff").textContent = L.lastDiff || "No candidate yet.";
    $("liq-tests").innerHTML = L.lastTests
      ? L.lastTests.split("\n").map(function (line) {
        const cls = line.indexOf("PASS") === 0 ? "pass" : line.indexOf("FAIL") === 0 ? "fail" : "";
        return "<span class=\"" + cls + "\">" + escapeHtml(line) + "</span>";
      }).join("\n")
      : "Invariant suite idle.";
    $("liq-undo").hidden = !L.undo;
    $("liq-undo-copy").textContent = L.lastOutcome === "blocked"
      ? "Previous rewrite is still live. Undo that rewrite."
      : "Rewrite is live. Ledger rows survived.";
    $("liq-blocked").hidden = L.lastOutcome !== "blocked";
    $("liq-fork-banner").hidden = L.role !== "fork";
    $("liq-comments").innerHTML = L.comments.map(function (c) {
      return "<div class=\"comment\">" + escapeHtml(c) + "</div>";
    }).join("") || "<div class=\"meta\">No comments yet.</div>";
    $("invariants").innerHTML = INVARIANTS.map(function (inv) {
      return "<li><span class=\"lock\">locked</span> <strong>" + escapeHtml(inv.id) +
        "</strong> — " + escapeHtml(inv.text) + "</li>";
    }).join("");
  }

  function runImprovement(text) {
    const L = state.liquid;
    if (L.role !== "frontend" && L.role !== "fork") {
      L.lastDiff = "This role cannot change the front end.";
      renderLiquid();
      return;
    }
    const model = activeLiquidModel();
    const before = snapshotModel(model);
    const proposal = proposeChange(text, model);
    L.lastDiff = proposal.summary + "\n\nCurrent: currency=" + before.currency +
      " sort=" + before.sortKey + "/" + before.sortDir + " filter=" + before.filter +
      " rows=" + before.items.length +
      "\nCandidate: currency=" + proposal.candidate.currency +
      " sort=" + proposal.candidate.sortKey + "/" + proposal.candidate.sortDir +
      " filter=" + proposal.candidate.filter +
      " rows=" + proposal.candidate.items.length +
      (proposal.candidate.displayTotal != null ? " displayTotal=" + proposal.candidate.displayTotal : "");
    if (proposal.noop) {
      L.lastTests = "No rewrite applied.";
      renderLiquid();
      return;
    }
    const results = runInvariants(before, proposal.candidate);
    const failed = results.some(function (r) { return !r.ok; });
    L.lastTests = "Shadow-testing candidate against the locked suite…\n" + formatTests(results) +
      (failed
        ? "\nBLOCKED  candidate discarded; running version unchanged. Ledger state stays solid."
        : "\nPROMOTED  candidate is now live. Database rows survived the rewrite.");
    if (!failed) {
      L.undo = {
        target: L.role === "fork" && L.forkState ? "fork" : "main",
        snap: snapshotModel(model)
      };
      L.lastOutcome = "promoted";
      applyCandidate(model, proposal.candidate);
    } else {
      L.lastOutcome = "blocked";
    }
    renderLiquid();
  }

  function bindLiquid() {
    $("liq-rows").addEventListener("change", function (ev) {
      const box = ev.target.closest && ev.target.closest("[data-bulk-id]");
      if (!box) return;
      const model = activeLiquidModel();
      const id = Number(box.getAttribute("data-bulk-id"));
      model.selected = model.selected || [];
      if (box.checked && model.selected.indexOf(id) < 0) model.selected.push(id);
      if (!box.checked) {
        model.selected = model.selected.filter(function (x) { return x !== id; });
      }
      renderLiquid();
    });
    document.querySelectorAll("[data-role]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const role = btn.getAttribute("data-role");
        state.liquid.role = role;
        if (role === "fork") {
          if (!state.liquid.forkState) state.liquid.forkState = snapshotModel(state.liquid);
          state.liquid.forked = true;
        }
        renderLiquid();
      });
    });
    $("improve-run").addEventListener("click", function () {
      runImprovement($("improve-input").value);
    });
    document.querySelectorAll("[data-improve]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $("improve-input").value = btn.getAttribute("data-improve");
        runImprovement(btn.getAttribute("data-improve"));
      });
    });
    $("liq-undo-btn").addEventListener("click", function () {
      const L = state.liquid;
      if (!L.undo) return;
      const target = L.undo.target === "fork" && L.forkState ? L.forkState : L;
      if (L.undo.target === "fork") L.role = "fork";
      applyCandidate(target, L.undo.snap);
      L.undo = null;
      L.lastOutcome = null;
      L.lastDiff = "Undone. Previous version back.";
      renderLiquid();
    });
    $("comment-add").addEventListener("click", function () {
      const text = $("comment-input").value.trim();
      if (!text || state.liquid.role === "viewer") return;
      state.liquid.comments.push(text);
      $("comment-input").value = "";
      renderLiquid();
    });
    $("liq-save-words").addEventListener("click", function () {
      if ($("liq-title-edit").disabled) return;
      activeLiquidModel().title = $("liq-title-edit").value || "Pocket Ledger";
      renderLiquid();
    });
  }

  function resetAll() {
    state.act0Wall = "";
    state.act0Clicks = 0;
    state.smalltalk = freshSmalltalk();
    state.hyper = freshHyper();
    state.lisp = freshLispState();
    state.lispRuntime = SchwiftyLisp.createRuntime(lispHost());
    state.lispLog = [];
    state.lispImage = null;
    state.liquid = freshLiquid();
    $("st-source").value = state.smalltalk.methods.formatAmount;
    $("st-status").textContent = "Click something highlighted. Open it.";
    $("lisp-input").value = "(inspect)";
    $("improve-input").value = "";
    $("comment-input").value = "";
    renderAll();
  }

  function renderAll() {
    renderAct0();
    renderSmalltalk();
    renderHyper();
    renderLisp();
    renderLiquid();
  }

  function bindReset() {
    $("reset-sandboxes").addEventListener("click", resetAll);
    $("reset-sandboxes-footer").addEventListener("click", resetAll);
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindAct0();
    bindSmalltalk();
    bindHyper();
    bindLisp();
    bindLiquid();
    bindReset();
    resetAll();
  });
})();
