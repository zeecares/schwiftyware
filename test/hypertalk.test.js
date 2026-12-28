"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const HyperTalk = require("../js/hypertalk.js");

function fakeApi(fields) {
  const calls = { answers: [], puts: [], nav: [] };
  return {
    calls,
    answer: (m) => calls.answers.push(m),
    putField: (f, v) => { calls.puts.push([f, v]); fields[f] = v; },
    getField: (f) => fields[f] || "",
    goNext: () => calls.nav.push("next"),
    goPrev: () => calls.nav.push("prev"),
    goFirst: () => calls.nav.push("first"),
    goLast: () => calls.nav.push("last"),
    goCard: (n) => calls.nav.push("card:" + n),
    beep: () => calls.nav.push("beep")
  };
}

test("put field X into field Y copies the field value, not literal text", () => {
  const fields = { Notes: "real note", Copy: "" };
  const api = fakeApi(fields);
  HyperTalk.runHandler(
    'on mouseUp\n  put field "Notes" into field "Copy"\nend mouseUp',
    "mouseUp", api
  );
  assert.deepEqual(api.calls.puts, [["Copy", "real note"]]);
  assert.equal(fields.Copy, "real note");
});

test("put literal into field still works", () => {
  const fields = { Notes: "" };
  const api = fakeApi(fields);
  HyperTalk.runHandler(
    'on mouseUp\n  put "hello" into field "Notes"\nend mouseUp',
    "mouseUp", api
  );
  assert.equal(fields.Notes, "hello");
});

test("-- inside a quoted string is not a comment", () => {
  const api = fakeApi({});
  HyperTalk.runHandler(
    'on mouseUp\n  answer "a -- b"\nend mouseUp',
    "mouseUp", api
  );
  assert.deepEqual(api.calls.answers, ["a -- b"]);
});

test("trailing -- comment is stripped", () => {
  const api = fakeApi({});
  HyperTalk.runHandler(
    'on mouseUp\n  beep -- make a noise\nend mouseUp',
    "mouseUp", api
  );
  assert.deepEqual(api.calls.nav, ["beep"]);
});

test("navigation and missing handler", () => {
  const api = fakeApi({});
  HyperTalk.runHandler("on mouseUp\n  go next card\nend mouseUp", "mouseUp", api);
  assert.deepEqual(api.calls.nav, ["next"]);
  HyperTalk.runHandler("on mouseUp\n  beep\nend mouseUp", "openCard", api);
  assert.match(api.calls.answers[0], /no openCard handler/);
});
