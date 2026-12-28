# Schwiftyware: thinking, v0

Started 28 December 2026. Horizon: 20 to 30 years.

This file holds questions, not conclusions.
We grow it together. Nothing here is settled.

Marks used below:

- **Q** — open question.
- **H** — hypothesis. Might be wrong.
- **E** — evidence. Someone showed it, or a source says it.

Rule for this file: know a thing from the very bottom first.
Then ask the most ambitious, correct, insightful question we can.
Then try to answer it. In that order. (Zee)

## Zee's moves so far

Keep these in his words where possible. They steer the file.

- "A diff of code? Or of behavior?"
- "Not only views are disposable, backend as well. Like we need
  no compile time, not Gradle, not building, no deploy. What
  people keep may be data, information."
- "Are you referring to our rules, our rules user set?"
- "I think of the medium is the message a lot."
- "When people know from the very bottom how things work, it
  may be able to put out the right most ambitious correct
  insightful questions and then try to make an answer."
- "Don't jump to conclusion so fast. Let's as deep as we can,
  and question everything from the first principle. Take your
  time. This is big and huge. I want to set the tune for the
  next 20-30 years and redefine software to schwiftyware as
  a whole."

## What changed? The short attempt

**H:** LLMs did not mainly make programmers faster.
They made translation cheap: fuzzy intent in, formal code out.
That translation was the bottleneck for fifty years.
If translation is cheap, change is cheap.
If change is cheap, most of software's shape was scar tissue.

**Q:** Is that the fundamental change, or is it deeper?
A model is also a new kind of material: probabilistic,
trained on human text, fluent in intent, weak in proof.
What does software become when its raw material talks back?

**Q:** What else got cheap at the same time, and what stayed
dear? Attention stayed dear. Trust stayed dear. Data stayed
dear. Maybe the scarce things now design the system.

## Layer 1: information

Bottom first. Shannon, 1948.

**E:** Shannon defined information by surprise. Entropy H
measures a source's average uncertainty. A channel has a
capacity C. Below C, errors can be made as rare as you like,
with the right code. Redundancy is what compression removes
and what error correction adds back. Meaning was set aside
on purpose: the theory moves symbols, not sense.
Source: [A Mathematical Theory of Communication](https://dn710803.ca.archive.org/0/items/174Shannon/174-Shannon_hocr.html)

Assumed: a message is selected, sent, reproduced. Sender
knows. Receiver decodes. Noise is the enemy.

What LLMs changed: the receiver now guesses. A model is a
compression of a corpus plus a sampler. Prompt in, plausible
continuation out. The channel between intent and code is
noisy by nature, and redundancy (examples, tests, restating)
is how we fight the noise.

**Q:** Is intent a message? Or is intent a distribution that
even the sender has not sampled yet?
**Q:** What is the entropy of a user's want? How many bits
does "make it better" carry, and who supplies the rest?
**Q:** If code is a compressed form of intent, what is the
decompressed form? Behavior? Examples? Tests?
**H:** Tests are redundancy with a purpose: they let a noisy
channel (the model) deliver intent with rare errors.
**Q:** Shannon set meaning aside. Software cannot. Where
does meaning re-enter, and who checks it?
**Q:** Compression discards. Every app is a lossy compression
of someone's need. What did our apps discard, and can a
liquid medium recover it at the point of use?

## Layer 2: intent

Assumed: intent lives in tickets, specs, and heads. Code is
intent, frozen by professionals, shipped to strangers.

What LLMs changed: intent can be stated at the point of use,
in plain words, by the person with the problem. The gap
between wanting and having shrinks toward a conversation.

**Q:** When intent is stated live, what is a spec? A record
of past intent? A constraint on future intent?
**Q:** Whose intent counts when user, author, and agent
disagree? Stated when, in what words?
**H:** Intent plus history is what people keep. Code is a
cache: behavior frozen for speed, regenerable on demand.
**Q:** If code is a cache, what is the source of truth?
Data? Rules? Intent? The record of changes?
**Q:** Can intent be versioned like code? Diffed? Forked?
Merged? What would a merge conflict of wants look like?

## Layer 3: behavior

Assumed: behavior is whatever the shipped code does. Review
the code diff. Version the artifact. Deploy on purpose.

What LLMs changed: code can be rewritten in another language
overnight and behavior hold. One line can change what a
total means. The code diff and the behavior diff come apart.

**Q:** Is the unit of change a behavior diff: before, after,
proof the frozen rules held? (Zee's question, sharpened.)
**Q:** How do you show a behavior diff to a non-programmer?
Examples that changed? Totals that moved? Screens?
**Q:** What replaces code review, changelogs, version numbers?
**H:** No compile, no build, no deploy is not a tooling
preference. It is what falls out when change is cheap and
gated. Pipelines are scar tissue from scarcity. (Zee)
**Q:** If there is no deploy, what is production? A river has
no version. How do you debug a river? Roll back a river?
**Q:** Backend disposable too (Zee): if views and backends
both melt, what is left standing? Data, information, rules,
history. Is that list complete?

## Layer 4: rules

Assumed: rules live in code, written by authors, same for
everyone. Users obey or leave.

What LLMs changed: rules can be stated in plain words,
checked by machines, and proposed by agents. The frozen
core from spec v0.1 is one attempt. It is not the answer yet.

**Q:** Rules user set? (Zee) Which user, when, with what
understanding? A rule set in anger? A rule nobody remembers?
A rule the agent suggested and the human rubber-stamped?
**H:** Rules have authors, dates, and reasons, or they rot
into superstition.
**Q:** Rules come in layers: physics, law, other people's
rights, the shared world, the household, the person.
Who may change which layer? That is politics, not plumbing.
**Q:** Can an agent propose rules and a human only approve,
and stay honest? What does approval mean at scale?
**Q:** When two rules conflict, who referees? A higher rule?
A person? A proof that one must yield?
**Q:** Are rules the real product? Is an app just rules plus
data, wearing disposable behavior?

## Layer 5: trust and proof

Assumed: trust the author, the brand, the app store review.
Change is rare, so trust can be slow.

What LLMs changed: change is constant and authorship blurs.
Reputation cannot keep up. Proof has to travel with change.

**H:** Trust moves from reputation to a proof you can rerun.
Anyone can say liquid. Schwifty means the gate held.
**Q:** What is the smallest change that carries proof?
A behavior diff plus invariant results plus undo. Enough
for strangers to share?
**Q:** Who writes the checks? If the agent writes both code
and checks, it can cheat both. How do checks stay honest?
**E:** Konstantopoulos argues specs, invariants, and
evaluators must stay solid while code melts, with shadow
testing before a candidate lands.
Source: [The Dawn of Liquid Software](https://www.paradigm.xyz/writing/liquid-software)
**Q:** Evaluation becomes the core skill. What does an
evaluator look like when the evaluated thing rewrites itself
daily? (This is Zee's domain. It may be the moat.)
**Q:** Proof for whom? A proof a machine reruns and a proof
a tired parent understands are different artifacts.

## Layer 6: ownership

Assumed: you rent apps. Your data lives in their silo.
Leaving means export buttons and loss.

What LLMs changed: fork cost collapses. A copy reshaped for
one person is now normal, not piracy or piracy's cousin.

**Q:** If code is disposable, owning software means owning
data, rules, intent, and history, plus the right to fork
all of them. Is anything missing from that list?
**E:** Fabric puts editor, comments, forks, and pull requests
inside the app, with a ramp from viewer to admin.
Source: [Fabric](https://fabric.stevekrouse.com/)
**Q:** What does sharing mean when the unit is a change?
Send a behavior diff? A rule? A whole fork? A recipe?
**Q:** Identity over time: if everything can change, what
must never change for a thing to still be itself?
Ship of Theseus, for a ledger, a game world, a person.
**H:** The exit is the trust mechanism. No fork, no trust.

## Layer 7: multiplayer

Assumed: one author ships, many users receive. Shared state
means a server someone else owns.

What LLMs changed: every participant can reshape. My liquid
meets your liquid. Families and game servers already live
this. Most software pretends not to.

**E:** Minecraft modding shows the hunger and the ceiling:
permissionless but tedious, breaks across upgrades, cannot
reach server behavior, only programmers cross over.
Bedrock add-ons change only what was listed in advance.
Source: [Minecraft modding](https://en.wikipedia.org/wiki/Minecraft_modding)
**Q:** Whose rules win in a shared world? Who referees?
What did Minecraft servers learn that app stores did not?
**Q:** Fairness: same powers for all, no secret rigging.
Can a gate prove fairness, not just correctness?
**H:** The block beat every finished game: one simple
material with rules. The schwifty block may be the
change-with-proof: small, shareable, undoable.
**Q:** Communal creation: a few people hold top-of-slope
skill for a group. Is that a feature or a new priesthood?

## Layer 8: the medium and the person

McLuhan, 1964: the medium is the message. The message of a
medium is the change of scale, pace, or pattern it brings,
more than anything it is used to say. Content blinds us to
effects. (Paraphrase; read the chapter.)
Source: [The Medium is the Message](https://www.mit.edu/~allanmc/mcluhan.mediummessage.pdf)

Assumed: apps made users: people who receive software.
Print made authors. Broadcast made audiences.

What LLMs changed: the medium answers back. It negotiates.
It reshapes itself in conversation. That trains a new
expectation, then a new kind of person.

**Q:** What person does liquid software make? Someone who
expects tools to answer, adapt, and prove themselves.
What do they find strange about our sealed apps?
**E:** A five-year-old already expects a world to reshape on
request, and protests when the reshape is wrong. (Observed
in this house, December 2026.)
**Q:** Attention is the channel capacity of a person.
Shannon for minds: what is the bit rate of approval?
Designs that exceed it get rubber stamps, not consent.
**H:** The gentle slope matters more than raw power:
each step up in shaping power should cost a little skill.
**E:** Ink & Switch name three patterns: a gentle slope from
user to creator, tools not apps, communal creation. They
warn AI code generation alone does not make software
malleable; generated silos stay silos.
Source: [Malleable Software](https://www.inkandswitch.com/essay/malleable-software/)
**E:** Litt, 2023: LLMs may let all users author small tools
and describe changes to software they already use, changing
when software is made, by whom, for what purpose.
Source: [Malleable software in the age of LLMs](https://www.geoffreylitt.com/2023/03/25/llm-end-user-programming.html)
**E:** Dynamicland: a communal computer, agency not apps,
everyone an author, learned like reading and writing.
Source: [Dynamicland intro](https://dynamicland.org/2024/Intro/)
**Q:** Is schwiftyware a medium, a material, or a practice?
Each answer builds a different next thirty years.

## Layer 9: economy and the company

Assumed: build once, sell to many, defend the bundle.
Margins live in the app. Switching costs guard them.

What LLMs changed: reshaping is cheap, copying is cheaper.
Bundles leak. Value moves to what people agree not to touch:
the ledger, the identity, the network, the shared rules.

**E:** Collison put an improvements box in his own apps;
one user made 150 changes in a few days. He named the feel
liquid software and asked if it scales, stays safe, stays
sane, pointing back to Lisp machines, Smalltalk, HyperCard.
Source: [Liquid software dispatch](https://patrickcollison.com/dispatches/liquid-software)
**Q:** If anyone can reshape, what does a company sell?
The frozen core? The proof? The community? The taste?
**Q:** What happens to the app store when the unit is a
change? A marketplace of behavior diffs and rules?
Who grades them, and how are graders kept honest?
**H:** Systems of record become APIs with compressed
margins; multiplayer and trust survive. (Zee's Appocalypse
thesis, arriving from the other direction.)
**Q:** Who pays for proof? Checks cost compute and attention.
Is verification a feature, a tax, or the product itself?

## Layer 10: education and children

Assumed: teach coding as typing formal text correctly.
Literacy means reading what others made.

What LLMs changed: making is speaking. The scarce skill
moves to judging: stating intent, setting rules, checking
proof, knowing what must not change.

**H:** Evaluation becomes literacy.
**Q:** What does computing education look like when a child
can reshape any tool by asking? Teach questions first?
Rules? Proof? Taste?
**E:** Smalltalk grew from the Dynabook idea: a personal
computer for children of all ages, live objects in an image
you modify while it runs.
Source: [Smalltalk](https://www.edgepedia.org/smalltalk)
**E:** HyperCard gave five user levels, browsing to scripting,
one stack, no new tool to cross over. Permission as stairs.
Source: [HyperCard user levels](https://usermodifiable.codingitwrong.com/hypercard/properties.html)
**E:** Lisp machines kept editor, debugger, mail, and OS in
one long-lived image; code and data shared one shape, so
programs could inspect and rebuild programs.
Source: [Lisp machine](https://archania.org/p/technologies/computers/lisp-machine)
**Q:** Those three faded anyway. Why? Cost? Sharing? Trust?
Distribution? Which of those did LLMs actually fix?
**Q:** What should a child never delegate to the medium?
Where does agency end and dependence begin?

## Questions we owe answers first

Not conclusions. Order of attack, argued later.

1. **Q:** Behavior diff or code diff: what is the unit of
   change, and how does a stranger verify it?
2. **Q:** If backend and views both melt, what exactly do
   people keep: data, information, intent, rules, history?
3. **Q:** Rules user set? Which layers, whose pen, what
   proof that approval was real?
4. **Q:** What is production without deploy? How do you
   debug and roll back a river?
5. **Q:** What person does this medium make, and is that
   the person we want to become?

## How this file grows

- Add questions before answers. Date them.
- Mark claims Q, H, or E. No naked assertions.
- Sources: what they actually said, what question it opens.
  Paraphrase unless a quote is verified.
- A prototype is allowed only when a question needs hands.
- When a question gets an answer, keep the question.
  Write what changed our mind.
