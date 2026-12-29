# Schwiftyware handoff

For a frontier model working with Zee. Read this first. Argue, do not applaud.

## Ambition

Zee wants to coin the term, be remembered by humanity, design software's next 20-30 years. Hardware, then software, then schwiftyware. This is a life's-work shape, not a product sprint.

## Compass (Zee's words, do not drift)

- Making feels like not making is impossible. Stone falling downhill.
- So inviting that all other software looks like hardware.
- Easy to start, easy to grow, for all. Child starts, engineer grows, same medium.
- Making is manifestation of intent, of human thinking.
- Focus: building/making layer. Tools, OS, language/core the agent writes, builds, loads with.
- Not focus: distribution, shipping, owning. Later. Soil questions.
- Ship Lego bricks others build with. Not castles. Few shapes, one connection, meaning in combination, tolerance is trust.
- Whatever code instantly runs. No deploy, no build, no restart. LLM is a lower layer; code exists, but lower, generated live from intent, invisible unless asked.
- Fabric bar: before seeing it, unimaginable; after feeling it, hard to imagine otherwise; soon boring common sense. Dramatically better than Fabric, not incrementally.

## Why now

History: reading spread centuries before writing. Books existed, almost nobody could write. Software: using easy, writing hard and gated. Now writing is easy and free; agents type. Bottleneck moves to judgement, trust, meaning, finding what lasted. Photography, music, video all flooded after making unlocked. Software flood is next.

Medium is the message (McLuhan): sealed apps made users; liquid medium makes directors and judges. Shannon: languages, types, compilers, tests, review were error-correcting codes for human intent over a noisy channel. LLM widens the channel and self-repairs; intent becomes primary, code becomes intermediate representation, verification becomes the error correction. Noise is now semantic: plausible wrong, reward hacking, drift.

Electricity analogy: discovered, then decades before factories redesigned. First one big motor, same shafts and belts. We are in the one-big-motor phase: LLM as faster typist inside files, builds, deploys, app boundaries, plugin seams.

## Lineage (Zee's intellectual roots, do not flatten)

李如一 (Lawrence Li), 一天世界 podcast/blog, taught Zee this line: Whole Earth Catalog / Stewart Brand -> Bret Victor -> Dynamicland. Schwiftyware is that lineage meeting the LLM. Catalogue Zee had made: tech spine EP3 Whole Earth -> EP14 Ted Nelson/HyperCard -> EP23 Engelbart via Victor -> EP70 Labo/Dynamicland leaving the screen -> EP90 Dynamicland 2024.

- Whole Earth: access to tools, catalogue as medium, user as maker. Bricks and slope before software had words for them.
- Magic Ink (Bret Victor, 2006) https://worrydream.com/MagicInk/MagicInk.pdf : interactivity is a curse and a crutch. Most software is information software; people turn to it to learn. Design context-sensitive information graphics, not machines to push. Infer context from environment first, history second, ask user last; interaction is last resort. Every click is a designer failing to infer. Ahead of time: data-dependent graphics without engineers, implicit context-sharing between independent programs, software learning from history.
- Dynamicland, humane dynamic medium https://dynamicland.org/2024/FAQ/#A_humane_dynamic_medium : medium is how people conceive/share thoughts; new media make new thoughts conceivable; deepest effects only when diffused through culture, scribes do not give literacy. Communal, full agency, real world. Agency: view/change/extend/remake everything relied on, top to bottom, human scale. Authoring not programming: sentences, drawings, arranging materials, idea to explore/reply to, not tool for users. No apps, no users, symmetric reading/writing, scratch-paper programs. Realtalk: rulecards all the way down, when you see this say that, board game people and things play together; erase computer and interface, computation as property of materials; coordination language natural, process language fills gaps; live-editable, instant recompile, state visible, point-at-able.

Schwiftyware = lineage + LLM:

- LLM is inference engine Victor lacked in 2006. Environment + history + intent inferred continuously; ink rearranges itself to show what is needed, before asking. Best interface may be no interface; stone already fell.
- Dynamicland erases computer into room; Magic Ink erases interaction into graphic; Schwiftyware erases deploy into intent. Same enemy: interface as fence.
- Dynamicland safety is physical presence: same room, trusted people, visible everything. Ours is strangers/networks/phone: proof and receipts are physical presence simulated. Receipt travels, re-proves, no trust in author.
- Dynamicland is place-bound, slow, Berkeley library; Zee's stone rolls on phone in Dublin, immigrants, children, strangers, now. Agent is projector/camera: any screen a table, any sentence a rulecard.
- Tensions to argue, not resolve by slogan: standard vs local (Dynamicland refuses cloud/monoculture; Zee wants standard humanity remembers; Lego resolution universal stud, local castles). Interaction vs inference (point-say-changed still worships interaction; Magic Ink says answer already on page). Communal room vs network strangers. Authoring sentences vs agent-written code lower layer: who is author when model writes?

## Plugin ceiling (researched, primary sources)

Same silhouette everywhere: small frozen kernel, everything above melts, agent writes melt live.

- DeepSeek Harness `dsh`: Cordis composition, everything plugin incl control spine, event-sourced log, model-visible-means-logged. Creator mode self-modifies. Single-user. Trust weak by admission, sandbox guardrail only, APIs break openly. Self-modifying single mind, perfect memory.
- Pi Roam (Earendil): Chord contracts, transactional documents, principal-stamped calls, ticks/roles, agents capped. Multiplayer core, coding app is plugin, hot reload. No sandbox alpha, undo absent, fork lived state unverified. Shared place, rules about who changes what.
- Herdr: TUI plugins manifest+commands, no sandbox; app track melts whole interface, frozen shipped defaults + escape hatch. Gate missing.
- Rex (Superlogical): block protocol JSON/HTTP, terminal one flavour among peers, Lua/external blocks. No sandbox, roles are OS accounts.
- Fabric (Steve Krouse): protocol ~80 lines English, boot ~670 lines JS, everything plugin incl login/editor. Ramp view/comment/suggest/PR/fork, fork code+shared data to own Cloudflare. Gate is owner/agent judgement of mushy PR. Closest slope; unit still code, language still JS/CSS.
- tldraw office: behaviour authored in document file, travels with content, agents script via local API. Roles coarse, no proof gate, no branch/merge history.
- Shopify Shell / Notion Custom Blocks: drafts and sandbox/grants respectively; frozen money/permissions core, melting edge.

None solve: behavior diff as unit, layered authored rules, mandatory ungameable shadow gate, undo/fork lived state (data+rules+history), sandbox surviving shell, liquid-liquid refereeing, intent kept/code cache as guarantee.

## Built so far (repo zeecares/schwiftyware, Pages live)

- Field guide: pain-first acts Smalltalk/HyperCard/Lisp, Alive now (Shopify Shell, Notion, Rex, tldraw, Vercel Board), Go deeper layers. Tone rewritten short; writing short is intelligence.
- Standard v0.1 (PR #4 merged): app may rewrite itself only inside rules it can never rewrite; every rewrite passes rules in shadow before landing; undo; full copy take away. Frozen core, melting edge, pen, gate, memory, exit. Levels declared/gated/forkable. `SCHWIFTY.md` declaration, `spec/SCHWIFTY-SPEC.md`, checker `tools/schwifty-check.mjs` tries four cheats, sneaky fixture must fail.
- POCs: reference ledger (improvements box, gate, undo, fork), Pocket Ledger (real rows, local storage, reshape by asking, export/import).
- Experiments PR #6 (unmerged): six sketches, point-say, definitions, rules/cells, live objects, regeneration, liquid-liquid. Too many at once; Zee could not try before merge. Lesson recorded.
- Wow POCs PR #7 (merged, then removal branch `fix/remove-wow-pocs`): Sentence/River/Regrow. Zee verdict: not breakthrough, no reason to keep. Honest diagnosis: pre-scripted deterministic pages, no LLM in loop, forms in costumes. Removed.
- Schwiftyware Live (Muse Space, not in repo): tonight's family evening, frozen rules plain. Point, say unscripted intent, real model writes code live, gate scans + runs in isolated server VM (no network/page/storage, 500ms cap) against frozen rules, lands instantly or refuses plainly. Receipt: intent, proof, diff, code toggle. Copy receipt, paste elsewhere, re-checks/re-runs. Undo. Proved: cascading move landed; delete-everything refused naming protected events. Latency 3s once, 41s another. That friction is real.

## Failures to not repeat

- Carl said great/yep-yep, then built familiar thing renamed. Words changed, building didn't.
- Six experiments before Zee touched one. Speed without slope.
- Wow costumes: no deploy, all live, LLM lower layer was the ask; static pages shipped instead.
- Spec slop: heavy AI prose until Zee forced one core sentence, pstack unslop.
- Verification lag: claimed ready on tests/screenshots; Zee finding it on phone is the failure.

## Process rules (Zee set)

- Co-design one at a time. Argue, find crack, state what would make design wrong. No building without argued design. If plan feels familiar, probably old thing renamed; discomfort signals new territory.
- Verification-driven: claims, checks, falsify, evidence Zee produces himself. Checker teeth: sneaky must fail.
- Zee mainly iPhone, code built/run cloud. Review comes to phone: cloud checks plain summary, tap steps, no laptop terminal.
- pstack (poteto) when building: go deep first then fast, write less, prove it works, subtract before add, minimize reader load, encode lessons in structure.
- Branch + PR, never main. Cloud Actions verify. No workflow-file edits by agent (GitHub App lacks Workflows permission; Zee adds manually).
- Shift-left mobile: render 390x844, scroll mid-page, screenshot. Sticky header slim, nav one scrollable row, content dominates.

## Open questions

- Unit: receipt (change as sentence with proof), slope (certified viewer-to-maker ramp), regeneration (intent+rules+data source, code cache, equivalence proof), or unnamed?
- Substrate/silhouette not host+plugins: no host peer bricks, document is world, rules are world, conversation is world?
- Behavior diff: represent, verify, merge, undo when backend, schema, rules change together?
- Rules authorship: layers mine/ours/everyone/physics, agent proposes human approves, proof approval informed not rubber stamp?
- History graph: author changes untouched/central/surviving in forks = reliability. Proof first, history second? Gaming when it pays?
- Liquid-liquid: two melting systems, rule conflicts, negotiated seam, both kept.
- Blank page: pointing needs a thing; hardest making starts from nothing. First-minute frozen rules, who sets?
- Latency: model writing tens of seconds breaks gravity. Streaming partial behavior? Cached bricks? Smaller language faster to write/check?
- Inference vs interaction: how much should page already know/show before user points or says? When is asking failure?
- Pixel field parked: surface trick, meaning/accessibility/state costs too high. Do not revive without new argument.

## Breakthrough test

Unscripted intent, real model, live code, safe landing, shareable change. Stranger's weird request works; dangerous one refuses plainly; receipt travels to another system and re-proves without trusting author. Child starts in sixty seconds; engineer grows without cliff. If not, name the wall honestly.

## First move for frontier model

1. Argue with compass and unit candidates. Find crack.
2. Propose fundamentally new core: primitives, connection standard, what agent writes, how it runs instantly, how proof/undo/share work. Silhouette must not be host+plugins renamed.
3. Name falsification: what result proves core wrong.
4. One POC only. Phone-tryable, real LLM lower layer, bricks combinable unscripted. Zee's hands judge before next.
