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

## Tests

The interpreters have dependency-free Node tests (Node 18+):

```sh
node --test "test/*.test.js"
```

They cover the HyperTalk field-copy and comment rules, and the Lisp evaluator:
`(inspect)` returning real list structure, lambda printing, and image
save/restore keeping user-defined procedures.

Tested: interpreter unit tests; every act driven in a DOM (rigid wall,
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
