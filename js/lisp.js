/* Tiny real S-expression evaluator for the live ledger image. */
(function (global) {
  "use strict";

  function tokenize(input) {
    const tokens = [];
    let i = 0;
    while (i < input.length) {
      const c = input[i];
      if (/\s/.test(c)) {
        i += 1;
        continue;
      }
      if (c === ";") {
        while (i < input.length && input[i] !== "\n") i += 1;
        continue;
      }
      if (c === "(" || c === ")" || c === "'") {
        tokens.push(c);
        i += 1;
        continue;
      }
      if (c === '"') {
        let s = "";
        i += 1;
        while (i < input.length && input[i] !== '"') {
          if (input[i] === "\\") {
            s += input[i + 1] || "";
            i += 2;
          } else {
            s += input[i];
            i += 1;
          }
        }
        if (input[i] !== '"') throw new Error("Unclosed string");
        i += 1;
        tokens.push({ type: "string", value: s });
        continue;
      }
      let j = i;
      while (j < input.length && !/[\s()';]/.test(input[j])) j += 1;
      const raw = input.slice(i, j);
      if (/^-?\d+(\.\d+)?$/.test(raw)) tokens.push({ type: "number", value: Number(raw) });
      else tokens.push({ type: "symbol", value: raw });
      i = j;
    }
    return tokens;
  }

  function parse(tokens) {
    let i = 0;
    function read() {
      if (i >= tokens.length) throw new Error("Unexpected end of input");
      const t = tokens[i++];
      if (t === "'") return [{ type: "symbol", value: "quote" }, read()];
      if (t === "(") {
        const list = [];
        while (tokens[i] !== ")") {
          if (i >= tokens.length) throw new Error("Unclosed list");
          list.push(read());
        }
        i += 1;
        return list;
      }
      if (t === ")") throw new Error("Unexpected )");
      if (t && t.type === "number") return t.value;
      if (t && t.type === "string") return t;
      if (t && t.type === "symbol") {
        if (t.value === "#t") return true;
        if (t.value === "#f") return false;
        if (t.value === "nil") return null;
        return { type: "symbol", value: t.value };
      }
      throw new Error("Bad token");
    }
    const forms = [];
    while (i < tokens.length) forms.push(read());
    return forms;
  }

  function isSymbol(x) {
    return x && x.type === "symbol";
  }

  function isString(x) {
    return x && x.type === "string";
  }

  function printValue(x) {
    if (x === null || x === undefined) return "nil";
    if (x === true) return "#t";
    if (x === false) return "#f";
    if (typeof x === "number") return String(x);
    if (isString(x)) return JSON.stringify(x.value);
    if (isSymbol(x)) return x.value;
    if (typeof x === "function") return "#<procedure>";
    if (x.type === "lambda") return "#<procedure (" + x.params.join(" ") + ")>";
    if (Array.isArray(x)) return "(" + x.map(printValue).join(" ") + ")";
    if (typeof x === "object") {
      try { return JSON.stringify(x); } catch (e) { return "#<object>"; }
    }
    return String(x);
  }

  function truthy(x) {
    return x !== false && x !== null;
  }

  function createEnv(parent) {
    return { vars: Object.create(null), parent: parent || null };
  }

  function envGet(env, name) {
    let e = env;
    while (e) {
      if (Object.prototype.hasOwnProperty.call(e.vars, name)) return e.vars[name];
      e = e.parent;
    }
    throw new Error("Unbound symbol: " + name);
  }

  function envSet(env, name, value) {
    let e = env;
    while (e) {
      if (Object.prototype.hasOwnProperty.call(e.vars, name)) {
        e.vars[name] = value;
        return value;
      }
      e = e.parent;
    }
    throw new Error("Unbound symbol: " + name);
  }

  function envDefine(env, name, value) {
    env.vars[name] = value;
    return value;
  }

  function makeRuntime(host) {
    const globalEnv = createEnv(null);

    function arith(name, fn, identity) {
      return function (args) {
        if (!args.length) return identity;
        return args.reduce(function (acc, n) {
          if (typeof acc !== "number" || typeof n !== "number") {
            throw new Error(name + " expects numbers");
          }
          return fn(acc, n);
        });
      };
    }

    const primitives = {
      "+": arith("+", function (a, b) { return a + b; }, 0),
      "-": function (args) {
        if (!args.length) throw new Error("- expects arguments");
        if (args.length === 1) return -args[0];
        return args.slice(1).reduce(function (a, b) { return a - b; }, args[0]);
      },
      "*": arith("*", function (a, b) { return a * b; }, 1),
      "/": function (args) {
        if (args.length < 2) throw new Error("/ expects at least two numbers");
        return args.slice(1).reduce(function (a, b) { return a / b; }, args[0]);
      },
      "=": function (args) { return args[0] === args[1]; },
      "<": function (args) { return args[0] < args[1]; },
      ">": function (args) { return args[0] > args[1]; },
      "<=": function (args) { return args[0] <= args[1]; },
      ">=": function (args) { return args[0] >= args[1]; },
      not: function (args) { return !truthy(args[0]); },
      eq: function (args) { return args[0] === args[1]; },
      car: function (args) {
        if (!Array.isArray(args[0]) || !args[0].length) throw new Error("car expects a non-empty list");
        return args[0][0];
      },
      cdr: function (args) {
        if (!Array.isArray(args[0])) throw new Error("cdr expects a list");
        return args[0].slice(1);
      },
      cons: function (args) {
        const tail = args[1];
        if (Array.isArray(tail)) return [args[0]].concat(tail);
        return [args[0], tail];
      },
      list: function (args) { return args.slice(); },
      "null?": function (args) { return args[0] === null || (Array.isArray(args[0]) && args[0].length === 0); },
      "pair?": function (args) { return Array.isArray(args[0]); },
      "symbol?": function (args) { return isSymbol(args[0]); },
      "number?": function (args) { return typeof args[0] === "number"; },
      length: function (args) {
        if (!Array.isArray(args[0])) throw new Error("length expects a list");
        return args[0].length;
      },
      inspect: function () { return host.inspect(); },
      currency: function () { return { type: "string", value: host.getState().currency }; },
      "set-currency!": function (args) {
        const v = isString(args[0]) ? args[0].value : isSymbol(args[0]) ? args[0].value : String(args[0]);
        host.setCurrency(v);
        return { type: "string", value: host.getState().currency };
      },
      "set-sort!": function (args) {
        const key = isSymbol(args[0]) ? args[0].value : isString(args[0]) ? args[0].value : String(args[0]);
        const dir = args[1] ? (isSymbol(args[1]) ? args[1].value : String(args[1])) : "asc";
        host.setSort(key, dir);
        return host.inspect();
      },
      "set-filter!": function (args) {
        const v = args[0] === null ? "none" : isSymbol(args[0]) ? args[0].value : isString(args[0]) ? args[0].value : String(args[0]);
        host.setFilter(v);
        return host.inspect();
      },
      "rewrite-title!": function (args) {
        const v = isString(args[0]) ? args[0].value : String(args[0]);
        host.setTitle(v);
        return { type: "string", value: v };
      },
      "save-image": function () {
        host.saveImage(snapshotEnv(globalEnv));
        return { type: "symbol", value: "image-saved" };
      },
      "restore-image": function () {
        const snap = host.restoreImage();
        if (!snap) throw new Error("No saved image");
        restoreEnv(globalEnv, snap.env);
        return { type: "symbol", value: "image-restored" };
      }
    };

    Object.keys(primitives).forEach(function (name) {
      globalEnv.vars[name] = primitives[name];
    });

    const primitiveNames = Object.create(null);
    Object.keys(primitives).forEach(function (k) { primitiveNames[k] = true; });

    function cloneValue(v, seen) {
      if (v === null || typeof v !== "object") return v;
      if (seen.has(v)) return seen.get(v);
      if (Array.isArray(v)) {
        const arr = [];
        seen.set(v, arr);
        v.forEach(function (x) { arr.push(cloneValue(x, seen)); });
        return arr;
      }
      if (v.type === "lambda") {
        const lam = { type: "lambda", params: v.params.slice(), body: null, env: null };
        seen.set(v, lam);
        lam.body = cloneValue(v.body, seen);
        lam.env = cloneEnv(v.env, seen);
        return lam;
      }
      const out = {};
      seen.set(v, out);
      Object.keys(v).forEach(function (k) { out[k] = cloneValue(v[k], seen); });
      return out;
    }

    function cloneEnv(env, seen) {
      if (!env) return null;
      if (seen.has(env)) return seen.get(env);
      const copy = createEnv(null);
      seen.set(env, copy);
      copy.parent = env.parent ? cloneEnv(env.parent, seen) : null;
      Object.keys(env.vars).forEach(function (k) {
        if (primitiveNames[k] && typeof env.vars[k] === "function") {
          copy.vars[k] = env.vars[k];
        } else {
          copy.vars[k] = cloneValue(env.vars[k], seen);
        }
      });
      return copy;
    }

    function snapshotEnv(env) {
      const out = {};
      const seen = new Map();
      Object.keys(env.vars).forEach(function (k) {
        if (!primitiveNames[k]) out[k] = cloneValue(env.vars[k], seen);
      });
      return out;
    }

    function restoreEnv(env, snap) {
      Object.keys(env.vars).forEach(function (k) {
        if (!primitiveNames[k]) delete env.vars[k];
      });
      const seen = new Map();
      Object.keys(snap || {}).forEach(function (k) {
        env.vars[k] = cloneValue(snap[k], seen);
      });
    }

    function evalExpr(expr, env) {
      if (expr === null || typeof expr === "number" || typeof expr === "boolean") return expr;
      if (isString(expr)) return expr;
      if (isSymbol(expr)) return envGet(env, expr.value);
      if (!Array.isArray(expr)) return expr;
      if (!expr.length) return null;

      const head = expr[0];
      if (isSymbol(head)) {
        const op = head.value;
        if (op === "quote") return expr[1] === undefined ? null : expr[1];
        if (op === "if") {
          return truthy(evalExpr(expr[1], env)) ? evalExpr(expr[2], env) : evalExpr(expr[3], env);
        }
        if (op === "cond") {
          for (let i = 1; i < expr.length; i += 1) {
            const clause = expr[i];
            if (!Array.isArray(clause) || !clause.length) throw new Error("Bad cond clause");
            if (isSymbol(clause[0]) && clause[0].value === "else") return evalExpr(clause[1], env);
            if (truthy(evalExpr(clause[0], env))) return evalExpr(clause[1], env);
          }
          return null;
        }
        if (op === "define") {
          if (isSymbol(expr[1])) return envDefine(env, expr[1].value, evalExpr(expr[2], env));
          if (Array.isArray(expr[1]) && isSymbol(expr[1][0])) {
            const name = expr[1][0].value;
            const params = expr[1].slice(1).map(function (p) {
              if (!isSymbol(p)) throw new Error("Bad parameter");
              return p.value;
            });
            const body = expr.slice(2);
            return envDefine(env, name, makeLambda(params, body, env));
          }
          throw new Error("Bad define");
        }
        if (op === "set!") {
          if (!isSymbol(expr[1])) throw new Error("set! expects a symbol");
          return envSet(env, expr[1].value, evalExpr(expr[2], env));
        }
        if (op === "lambda") {
          const params = (expr[1] || []).map(function (p) {
            if (!isSymbol(p)) throw new Error("Bad parameter");
            return p.value;
          });
          return makeLambda(params, expr.slice(2), env);
        }
        if (op === "begin") {
          let last = null;
          for (let i = 1; i < expr.length; i += 1) last = evalExpr(expr[i], env);
          return last;
        }
        if (op === "let") {
          const local = createEnv(env);
          (expr[1] || []).forEach(function (pair) {
            if (!Array.isArray(pair) || !isSymbol(pair[0])) throw new Error("Bad let binding");
            envDefine(local, pair[0].value, evalExpr(pair[1], env));
          });
          let last = null;
          for (let i = 2; i < expr.length; i += 1) last = evalExpr(expr[i], local);
          return last;
        }
        if (op === "and") {
          let last = true;
          for (let i = 1; i < expr.length; i += 1) {
            last = evalExpr(expr[i], env);
            if (!truthy(last)) return last;
          }
          return last;
        }
        if (op === "or") {
          for (let i = 1; i < expr.length; i += 1) {
            const v = evalExpr(expr[i], env);
            if (truthy(v)) return v;
          }
          return false;
        }
      }

      const fn = evalExpr(head, env);
      const args = expr.slice(1).map(function (a) { return evalExpr(a, env); });
      if (typeof fn === "function") return fn(args);
      if (fn && fn.type === "lambda") {
        const local = createEnv(fn.env);
        fn.params.forEach(function (p, idx) { envDefine(local, p, args[idx]); });
        let last = null;
        fn.body.forEach(function (form) { last = evalExpr(form, local); });
        return last;
      }
      throw new Error("Not a procedure: " + printValue(fn));
    }

    function makeLambda(params, body, env) {
      return { type: "lambda", params: params, body: body, env: env };
    }

    function evaluate(source) {
      const forms = parse(tokenize(source));
      if (!forms.length) return null;
      let last = null;
      forms.forEach(function (form) { last = evalExpr(form, globalEnv); });
      return last;
    }

    return {
      evaluate: evaluate,
      printValue: printValue,
      snapshotEnv: function () { return snapshotEnv(globalEnv); },
      restoreEnv: function (snap) { restoreEnv(globalEnv, snap); }
    };
  }

  const api = {
    tokenize: tokenize,
    parse: parse,
    printValue: printValue,
    createRuntime: makeRuntime
  };
  if (global) global.SchwiftyLisp = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : null);
