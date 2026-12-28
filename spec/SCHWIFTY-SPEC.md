# Schwiftyware, v0.1

Draft, 28 December 2026.

An app may rewrite itself for you, but only inside rules it can never
rewrite. Every rewrite must pass those rules in shadow before it lands.
You can undo it. You can take a full copy and leave.

Each app writes its rules in one file, `SCHWIFTY.md`: plain words for
people, one JSON block for the checker. If the two disagree, it fails.

## The six parts

**1. Frozen core.** List the rules that must stay true, each with a
machine check. A rewrite must not edit this list. "The total is always
right" with no check does not count.

**2. Melting edge.** List what may change: views, words, layout,
workflows. If it is not listed, it does not change. "Everything" fails.

**3. The pen.** Say who can view, comment, suggest, edit, approve, and
fork. A human approves. The agent never approves its own change.

**4. The gate.** Test each change in shadow, against the frozen core,
before it lands. If it fails, nothing changes and the app says why in
plain words. Checks after shipping do not count.

**5. The memory.** Keep every version. Undo restores data and view
together. Keep a record of who asked, what changed, and what the gate
said. A rewrite must not edit that record.

**6. The exit.** The user can export the data, the history, and the
declaration, without asking the author. Exporting only the screen fails.

## Levels

1. **Declared.** All six parts written down.
2. **Gated.** The gate runs. Cheating changes fail.
3. **Forkable.** Undo works. The export carries the data.

Claim only the level the checker proves.

## The checker

`node tools/schwifty-check.mjs <app folder>` reads the declaration,
checks all six parts, and tries four cheats: fake the total, delete
rows, edit a frozen rule, skip approval. All four must be blocked.
It prints plain reasons and exits non-zero on failure.

"Must" above means the checker fails you.

## What this is not

Not a framework, not hosting, not proof an app is good. It answers one
question: when this app changes itself, what stops it breaking your
data, and can you leave? Use it, break it; what breaks becomes v0.2.
