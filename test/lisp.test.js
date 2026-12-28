"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Lisp = require("../js/lisp.js");

function makeRuntime() {
  const state = { currency: "JPY", title: "Pocket Ledger", saved: null };
  const host = {
    getState: () => state,
    // Mirrors app.js ledgerToStructure: real nested list structure.
    inspect: () => [
      { type: "symbol", value: "ledger" },
      [{ type: "symbol", value: "currency" }, { type: "string", value: state.currency }],
      [{ type: "symbol", value: "items" },
        [{ type: "symbol", value: "item" },
         [{ type: "symbol", value: "amount" }, 4.5]]]
    ],
    setCurrency: (v) => { state.currency = v; },
    setSort: () => {},
    setFilter: () => {},
    setTitle: (v) => { state.title = v; },
    saveImage: (env) => { state.saved = { env }; },
    restoreImage: () => state.saved
  };
  return { runtime: Lisp.createRuntime(host), state };
}

test("arithmetic, quote, cond, let, closures", () => {
  const { runtime } = makeRuntime();
  assert.equal(runtime.evaluate("(+ 1 2 3)"), 6);
  assert.equal(Lisp.printValue(runtime.evaluate("'(a b c)")), "(a b c)");
  assert.equal(runtime.evaluate("(cond (#f 1) (else 2))"), 2);
  assert.equal(runtime.evaluate("(let ((x 3)) (* x x))"), 9);
  runtime.evaluate("(define (adder n) (lambda (x) (+ x n)))");
  runtime.evaluate("(define add5 (adder 5))");
  assert.equal(runtime.evaluate("(add5 10)"), 15);
});

test("(inspect) returns structure you can car and cdr", () => {
  const { runtime } = makeRuntime();
  assert.equal(Lisp.printValue(runtime.evaluate("(car (inspect))")), "ledger");
  assert.equal(
    Lisp.printValue(runtime.evaluate("(car (car (cdr (inspect))))")),
    "currency"
  );
  assert.equal(runtime.evaluate("(length (inspect))"), 3);
});

test("printing a lambda does not throw on its captured env", () => {
  const { runtime } = makeRuntime();
  const value = runtime.evaluate("(define (double x) (* x 2))");
  assert.equal(Lisp.printValue(value), "#<procedure (x)>");
  assert.equal(Lisp.printValue(runtime.evaluate("double")), "#<procedure (x)>");
  assert.equal(Lisp.printValue(runtime.evaluate("(lambda (x) (+ x 1))")), "#<procedure (x)>");
});

test("saved image keeps user procedures and restores them", () => {
  const { runtime } = makeRuntime();
  runtime.evaluate("(define (double x) (* x 2))");
  runtime.evaluate("(define motto \"code is data\")");
  runtime.evaluate("(save-image)");
  runtime.evaluate("(define (double x) (* x 99))");
  runtime.evaluate("(define extra 123)");
  assert.equal(runtime.evaluate("(double 21)"), 2079);
  runtime.evaluate("(restore-image)");
  assert.equal(runtime.evaluate("(double 21)"), 42);
  assert.equal(Lisp.printValue(runtime.evaluate("motto")), '"code is data"');
  assert.throws(() => runtime.evaluate("extra"), /Unbound symbol/);
  // Restoring twice still works: the image is not consumed or aliased.
  runtime.evaluate("(define (double x) (* x 7))");
  runtime.evaluate("(restore-image)");
  assert.equal(runtime.evaluate("(double 21)"), 42);
});

test("host effects still work", () => {
  const { runtime, state } = makeRuntime();
  runtime.evaluate('(set-currency! "USD")');
  assert.equal(state.currency, "USD");
  assert.equal(Lisp.printValue(runtime.evaluate("(currency)")), '"USD"');
});
