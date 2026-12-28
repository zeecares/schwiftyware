/* Tiny HyperTalk-style interpreter for the card stack. */
(function (global) {
  "use strict";

  function unquote(s) {
    const t = String(s || "").trim();
    if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
      return t.slice(1, -1);
    }
    return t;
  }

  function extractHandler(script, message) {
    const src = String(script || "");
    const start = new RegExp("on\\s+" + message + "\\b", "i");
    const m = start.exec(src);
    if (!m) return null;
    const rest = src.slice(m.index + m[0].length);
    const end = rest.search(new RegExp("end\\s+" + message + "\\b", "i"));
    return (end === -1 ? rest : rest.slice(0, end)).trim();
  }

  function stripComment(line) {
    let quote = null;
    for (let i = 0; i < line.length; i += 1) {
      const c = line[i];
      if (quote) {
        if (c === quote) quote = null;
      } else if (c === '"' || c === "'") {
        quote = c;
      } else if (c === "-" && line[i + 1] === "-" && (i === 0 || /\s/.test(line[i - 1]))) {
        return line.slice(0, i).trim();
      }
    }
    return line.trim();
  }

  function runHandler(script, message, api) {
    const body = extractHandler(script, message);
    if (body == null) {
      api.answer("This object has no " + message + " handler.");
      return;
    }
    const lines = body.split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    for (let i = 0; i < lines.length; i += 1) {
      const line = stripComment(lines[i]);
      if (!line || /^--/.test(line)) continue;
      if (/^go\s+next\s+card$/i.test(line)) {
        api.goNext();
        continue;
      }
      if (/^go\s+(prev|previous)\s+card$/i.test(line)) {
        api.goPrev();
        continue;
      }
      if (/^go\s+first\s+card$/i.test(line)) {
        api.goFirst();
        continue;
      }
      if (/^go\s+last\s+card$/i.test(line)) {
        api.goLast();
        continue;
      }
      let m = line.match(/^go\s+card\s+(.+)$/i);
      if (m) {
        api.goCard(unquote(m[1]));
        continue;
      }
      m = line.match(/^answer\s+(.+)$/i);
      if (m) {
        api.answer(unquote(m[1]));
        continue;
      }
      m = line.match(/^put\s+field\s+(.+)\s+into\s+field\s+(.+)$/i);
      if (m) {
        api.putField(unquote(m[2]), api.getField(unquote(m[1])));
        continue;
      }
      m = line.match(/^put\s+(.+)\s+into\s+field\s+(.+)$/i);
      if (m) {
        api.putField(unquote(m[2]), unquote(m[1]));
        continue;
      }
      if (/^beep$/i.test(line)) {
        api.beep();
        continue;
      }
      api.answer("I don't understand: " + line);
      return;
    }
  }

  const api = {
    extractHandler: extractHandler,
    runHandler: runHandler,
    stripComment: stripComment
  };
  if (global) global.SchwiftyHyperTalk = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : null);
