# The Schwiftyware Pattern

Version 0.1. Draft. 28 December 2026.

Anyone can say liquid. Schwiftyware means the gate held.

A liquid app changes while you use it. That is the easy part now.
The hard part is trust. So every Schwiftyware app declares its seam:
what melts, what never does, and who holds the pen.

One file. `SCHWIFTY.md`. Humans read it. Machines check it.

## The six parts

### 1. Frozen core

Rule: name the invariants. Few. Plain sentences. Each one machine-checked.
The agent must not edit them. Neither must a rewrite.

Why: freedom needs a frozen core, or freedom eats the data.

Checker: each invariant has an `id`, a `rule`, and a `check`.
At least one invariant must guard the data itself.

Fails: "the total is always right" with no check. A wish is not a lock.

### 2. Melting edge

Rule: say what may change. Views, words, layout, workflows, features.
Anything not named here is not assumed meltable.

Why: unnamed freedom becomes accidental freedom.

Checker: a non-empty list. No item may contradict a frozen invariant id.

Fails: "everything can change." Then nothing is frozen. See part 1.

### 3. The pen

Rule: say who may ask, comment, suggest, edit, approve, and fork.
Use the ramp: viewer, commenter, suggester, editor, owner.
Approval must sit with a human role, never only with the agent.

Why: permission works best as a ramp, not a cliff.

Checker: all five roles present. `owner` can approve and fork.
No role below editor may land a change without approval.

Fails: the agent proposes, approves, and ships. That is not a gate.
That is a mirror.

### 4. The gate

Rule: every change runs in shadow first. The frozen core checks the
candidate before it lands. On failure, nothing changes, and the reason
is said in plain words.

Why: test the lie before it touches the truth.

Checker: `shadow: true`, `onFail: "explain"`, and sneaky tests named:
fake the total, delete rows, edit an invariant, skip approval.
All four must be blocked in the reference gate.

Fails: checks run after shipping. That is an apology, not a gate.

### 5. The memory

Rule: keep every version. Undo always works. The record of who asked,
what changed, and what the gate said is itself frozen.

Why: liquid work needs a solid ledger.

Checker: `versions: true`, `undo: true`, and a named record.
Undo must restore data and view together.

Fails: undo restores the screen but not the rows. Half a memory.

### 6. The exit

Rule: fork the whole thing. Code or declaration, data, and history.
Export must work without asking the author.

Why: no fork, no trust.

Checker: `fork: true`, `includesData: true`, at least one export format.

Fails: export the pretty view, keep the rows hostage.

## The declaration

`SCHWIFTY.md` is Markdown for people, with one machine block:

    ```schwifty
    { ...json... }
    ```

The block carries: `schwifty` (version), `app`, `level`, `frozenCore`,
`meltingEdge`, `pen`, `gate`, `memory`, `exit`.
The prose above it must say the same thing in plain words.
If prose and block disagree, the app fails review, checker or not.

## Levels

- Level 1, Declared. The seam is written down. All six parts present.
- Level 2, Gated. Shadow checks run. Sneaky changes fail.
- Level 3, Forkable. Memory and exit proven: undo works, fork carries data.

Claim only the level the checker proves. The checker grades down, never up.

## Words

Must means the checker fails you. Should means a human reviewer may.
Short writing is intelligence. If a rule needs a paragraph, split it.

## Status

v0.1 is a draft with teeth: a spec, two POCs, and a checker in this repo.
Break it. File what broke. That is how v0.2 gets honest.
