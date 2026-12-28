# Review this PR on your phone

No terminal. No laptop. The cloud runs the checks; you read the verdict
and try to break the claims. Writing short is intelligence, so this is short.

## 1. Read the evidence (2 minutes)

1. Open the GitHub app. Open this pull request.
2. Tap **Checks**. Wait for **Verify Schwiftyware** to finish.
3. Green tick means all three claims held in the cloud, on this code:
   - the test suite passes
   - the checker passes the repo and both POCs at level 3
   - the sneaky fixture fails, with plain reasons
4. Tap the check, then the **Summary**. Read the claims checklist and the
   checker output. That summary is the evidence. My word is not.

Red means stop. Read which claim failed. Do not merge on hope.

## 2. Read the diff by risk (10 minutes)

Tap **Files changed**. Read in this order, not top to bottom:

1. `tools/schwifty-check.mjs` — the teeth. If the checker can be fooled,
   the standard is a slogan. Ask: what input slips past?
2. `poc/shared/seam.js` — the gate. Ask: can a view change edit rows?
   Can the agent approve itself? Can undo lose data?
3. `spec/SCHWIFTY-SPEC.md` — the words. Flag any sentence you read twice.
4. `SCHWIFTY.md`, `poc/*/SCHWIFTY.md` — declarations. Claim only what
   the checker proved.
5. Page copy last. It matters least if the gate is wrong.

For each file ask three things: what claim does this serve, what check
proves it, what would break it? No claim, no merge.

## 3. Dogfood (5 minutes, after merge)

The POC pages go live on GitHub Pages only after this PR merges to
`main`. Before merge there is no public preview link; the Checks
summary plus Files changed are the honest pre-merge evidence. Anyone
offering a preview without changing repo settings is faking it.

After merge, on your phone:

1. Open the site, then **Pocket Ledger**. Add three real rows.
2. Ask "filter food only", then "sort by biggest". Undo once.
3. Press **Try cheating**. Read the block. Your rows survived.
4. Export the JSON fork. Import it back. Close the tab, reopen.
   Rows still there? Header still slim, scrolled mid-page?

Any step that needs explaining is a finding, not your fault.

## Verdict rule

Merge only when every claim has evidence you saw yourself: green
checks, a summary you read, a diff you attacked. Anything you break
becomes a new test before it becomes a fix.
