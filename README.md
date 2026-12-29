# Schwiftyware

An interactive, zero-build-step field guide to **liquid / malleable software**. Open `index.html` locally or host the repository root. No install, no bundler, no runtime dependencies.

The site starts from the pain of rigid apps, then lets you operate Smalltalk-style live objects, a HyperCard user-level ramp, a tiny Lisp image, and a liquid-software sandbox gated by locked invariants and Fabric-style roles.

## Sources

- Patrick Collison, 31 Oct 2026 — [X post](https://x.com/patrickc/status/2116636967517798672) on an “improvements” box, the feel of liquid software, and Lisp / Smalltalk / HyperCard / Licklider & Engelbart. Same note: [dispatch](https://patrickcollison.com/dispatches/liquid-software).
- Georgios Konstantopoulos (@gakonst), 17 Dec 2026 — [X thread](https://x.com/gakonst/status/2133596759859327200) and Paradigm essay [The Dawn of Liquid Software](https://www.paradigm.xyz/writing/liquid-software): agents rewrite code inside locked specs, invariants, and checks; shadow-test candidates; keep database state across rewrites; share specs and conformance suites.
- Steve Krouse — [Fabric](https://fabric.stevekrouse.com/): a web-native, federated protocol where the editor, comments, forks, and pull requests live inside the app, with a ramp from viewer to admin.

Alive now, five current examples on the page (checked 28 Dec 2026):

- [Shopify Shell](https://shell.app/) — Labs, early. Agents build apps and reshape admin pages on live store data; drafts first, checkout and payments stay frozen. [Announcement](https://www.shopify.com/news/introducing-shell).
- [Notion Custom Blocks](https://www.notion.com/help/custom-blocks) — beta. Code-powered blocks, views and pages on live workspace data, sandboxed, viewer permissions only.
- [Superlogical Rex](https://www.superlogical.com/rex/changelog) — custom blocks experimental in v1.1. Write your own block types in Lua; the terminal is just one block.
- [tldraw office](https://office.tldraw.com/) — server early preview. Shared whiteboard for teams and agents; scripts inside files change what the app does. [Announcement](https://tldraw.dev/blog/tldraw-office).
- [Vercel Board](https://vercel.com/blog/introducing-vercel-board) — experimental. A headless board where agent fleets claim tasks and leave a solid record.


## The standard and the POCs (v0.1)

An app may rewrite itself for you, but only inside rules it can never
rewrite. Every rewrite passes those rules in shadow before it lands.
You can undo it. You can take a full copy and leave.

- **Spec:** `spec/SCHWIFTY-SPEC.md`, one page. This repo's own
  declaration: `SCHWIFTY.md`.
- **POC 1, reference ledger:** `poc/ledger/index.html`. Ask for a change,
  then try to cheat: fake total, delete rows, edit a frozen rule, skip
  approval. All four are blocked, with reasons.
- **POC 2, Pocket Ledger:** `poc/pocket/index.html`. Your real expenses,
  stored only in your browser. Export JSON or CSV. Import it back.
- **POC 3, checker:** `node tools/schwifty-check.mjs poc/ledger poc/pocket .`
  Checks a declaration and tries the four cheats. This fixture must fail:
  `node tools/schwifty-check.mjs test/fixtures/sneaky`

## Wow POCs: bricks, not apps

Three silhouettes, sixty seconds each, start at `wow/index.html`:

1. **Sentence** (`wow/sentence.html`): no app, a living sentence. Tap a
   word, the evening rebuilds. Break a frozen rule, read the refusal.
   Add clause bricks nobody scripted. Send the sentence to Regrow.
2. **River** (`wow/river.html`): time is the material. Scrub history,
   branch the past, compare futures. Proved past cannot be edited.
   Old untouched bricks glow: survival is reliability.
3. **Regrow** (`wow/regrow.html`): intent kept, code cache. Delete the
   code, regrow a different implementation, equivalence proof runs live.

Unit: a change is a sentence with proof. It travels in a link between
POCs and people. No host, no plugins, no deploy.

### Dogfood in five minutes

1. Open Pocket Ledger on your phone. Add three real rows from today.
2. Ask: "filter food only". Then "sort by biggest". Undo once.
3. Press "Try cheating". Read why it was blocked. Your rows survived.
4. Export the JSON. Import it back.
5. Run the checker. Break a copy of `SCHWIFTY.md`. Watch it fail.

The agent in both POCs is simulated and labelled. The gate is real.

### Review on a phone, no terminal

GitHub Actions runs the evidence in the cloud on every PR:
**Verify Schwiftyware** (`.github/workflows/verify.yml`) runs the tests,
grades the repo and both POCs, and fails if the sneaky fixture ever
passes. Read the job summary in the GitHub app, then follow
[`docs/REVIEW-ON-PHONE.md`](docs/REVIEW-ON-PHONE.md): evidence first,
diff by risk, dogfood after merge.

## Tests

The interpreters have dependency-free Node tests (Node 18+):

```sh
node --test "test/*.test.js"
```

They cover the seam gate (kind lands, four sneaky blocked, undo, fork),
the checker (POCs pass at level 3, sneaky fixture fails), the HyperTalk
field-copy and comment rules, and the Lisp evaluator:
`(inspect)` returning real list structure, lambda printing, and image
save/restore keeping user-defined procedures.

Tested: unit tests above; checker on repo and both POCs; every act driven in a DOM (rigid wall,
Smalltalk preset/Accept/rollback, HyperCard levels, Lisp image, liquid
invariants including blocked sneaky rewrites, bulk select, comment escaping).
Not tested: real-device rendering and touch; the mobile header is one slim
row by construction (brand, scrollable nav strip, compact reset) but has not
been screenshot-verified on a phone yet.

## GitHub Pages

This repository is already on GitHub. To publish the site, open
**Settings → Pages**, set **Source** to **Deploy from a branch**, choose
`main` and `/ (root)`, then save. The site is the root `index.html`.

## License

MIT — see `LICENSE`.
