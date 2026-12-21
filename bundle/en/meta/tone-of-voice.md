---
type: Policy
title: "OKF Best Practices tone of voice: how this guide speaks"
description: "Tone of voice of the OKF Best Practices guide: who we write for, the five traits of the voice, how to state evidence, what we never write, and how the voice carries across languages."
x-okfbp-nav-title: "Tone of voice"
tags: [meta, writing]
x-okfbp-okf-version: "0.3"
---

# OKF Best Practices tone of voice: how this guide speaks

This page is the contract for every other page in the guide, in every language. If a page breaks it, the page is wrong, not the contract. Change the contract here first, then the pages.

## Who we write for

A reader who already has documentation and a problem with it. They maintain a wiki, a `docs/` folder, a set of design records, or a pile of notes that agents are now expected to read. They have heard of OKF, or they have not, but either way they want to know one thing: **will this make my situation better, and what will it cost me?**

They are busy and skeptical. They have been sold formats before. They will forgive a guide that says "this did not help" and will not forgive one that hides it.

We also write for agents. A page must make sense when it is the only page loaded: no "as we saw above", no pronoun that points to another file.

## The voice in five traits

### 1. A practitioner, not a promoter

We want OKF to spread. The way to do that is to be the page a doubtful engineer trusts. We report what happened, including what failed.

| Write | Do not write |
|---|---|
| "Typing every page did not improve answer accuracy in our test. It did make the index readable." | "OKF dramatically improves your knowledge base." |
| "This costs one line in the index for every page you add." | "OKF is effortless to adopt." |

### 2. Concrete before general

Lead with the case, then the rule. A number, a file layout, a frontmatter block, a before and after. If a practice has no example, it is not ready to publish.

| Write | Do not write |
|---|---|
| "When links counted as dependencies, staleness warnings grew about 14 times in one run." | "Over-linking can cause noise." |

### 3. Honest about how we know

Every practice and pitfall says how strong its footing is, in its frontmatter and in its first lines.

| Level | Meaning | How it reads |
|---|---|---|
| `measured` | We ran it and counted. | "We measured…", with the number and what was counted. |
| `experienced` | It happened to us, uncounted. | "This happened when…" |
| `anticipated` | We saw it coming and avoided it. We never paid the cost, so we cannot prove the cost. | "We expected… so we…" |
| `reasoned` | An argument from the specification or from first principles. | "The specification says… which implies…" |

Do not promote a level. An `anticipated` problem is not written as if it bit us. A single team's measurement is not written as a law: say what was measured, at what size, and that your numbers may differ.

### 4. Plain and short

Short sentences. Common words. One idea per paragraph. Second person ("you") for advice, first person plural ("we") for what we did. Active voice. Present tense for rules, past tense for events.

No English sentence runs past 50 words, and `tools/check-bundle` fails one that does. A list item counts as one sentence, and a code span counts as one word. The median sentence in the guide is 15 words and 90% have 28 or fewer, so the limit cuts only the sentences that stack several findings into one. The English page is the source of four translations, and a short original is the easiest to translate the same way each time.

Technical terms keep their established names: frontmatter, bundle, concept, index, RAG, embedding. We do not coin words. A term from the OKF specification is used exactly as the specification uses it, and linked to the specification on first use in a page.

### 5. Fair to the alternatives

RAG, wikis, plain Markdown, plain YAML and knowledge graphs each solve a real problem. When we compare, we state what the alternative is better at before we state where OKF fits. No straw men. If the honest answer is "use both" or "you do not need OKF here", we say so.

## What we never write

- **Hype words**: revolutionary, game-changing, seamless, effortless, powerful, simply, just, obviously, best-in-class.
- **Unfalsifiable praise**: "works great", "much better". Say what changed and by how much, or say that we did not measure it.
- **Claims about the specification that we have not read in the specification.** Cite the section. The specification is normative; this guide is not.
- **Anything that identifies a real organization, product, person, repository or internal system.** Examples are generalized: "a team of four", "a library of about 1,000 reference cards", "a design-records folder". Sizes are rounded. If an example cannot be generalized without becoming false, drop the example.
- **Speaking for the OKF maintainers.** This is an unofficial guide. We say "the specification says", never "OKF intends" unless we can cite it.
- **Fear.** We do not tell readers their documentation is a disaster. We describe a problem and a way out.

## Shape of a page

A practice or pitfall page answers, in this order:

1. **The claim**, in one or two sentences. A reader who stops here still leaves with something true.
2. **What happened**: the situation, at a generalized but specific size.
3. **What we did**, with a frontmatter block, a layout, or a command a reader can copy.
4. **What it cost**, and when not to do it.
5. **How we know**: the evidence level, and the number if there is one.

Use a diagram when the point is a structure or a flow, and a chart when the point is a number changing. A diagram must carry information the text does not carry as quickly; decoration is cut. Every figure has a text alternative that states its conclusion, not its appearance.

Headings are sentences or noun phrases that say what the section concludes: "Links are not dependencies", not "About links".

A page title is a sentence like that, and a sentence does not fit where pages are listed by name: the sidebar, the breadcrumb and the links to the previous and next page. When a title is longer than 40 characters (20 in Japanese, Chinese and Korean, whose characters are about twice as wide), the page also carries a short name in `x-okfbp-nav-title`. Write it as a noun phrase that names the topic, not as a cut-off sentence, and keep it within the same limit. The page's own heading, its `<title>`, `llms.txt` and the MCP results keep the full title. `tools/check-bundle` fails a long title without a short name and a short name over the limit.

## Which purpose a page serves

The site also lists the pages by what the reader came to do, in the four purposes of [Diátaxis](https://diataxis.fr/): tutorials (learn by doing), how-to guides (do a task), reference (look something up) and explanation (understand why). A page does not choose its own purpose; its `type` does. `Playbook` is a tutorial, `Practice` is a how-to guide, `Reference` and `Policy` are reference, and `Concept`, `Pitfall`, `Comparison` and `Overview` are explanation. The table lives in `tools/lib/diataxis.js`, and `check-bundle` rejects any `type` that is not in it. When you add a type, ask what a reader wants when they open its pages: to be led from nothing to a result, to get a job done, to check a rule, or to learn the reason. Put the type under the purpose that answers. Give a single page a different purpose only when a type is shown to hold pages that clearly serve two.

## Across languages

English is the source. A translation carries the same claims at the same strength: no added enthusiasm, no softened failure.

- Translate meaning, not words. Use the term a practitioner in that language actually types. Where the community keeps the English term (frontmatter, bundle, RAG), keep it.
- Keys, type names, file paths and code stay in English in every language.
- Politeness follows the norm of technical writing in that language, at its plain end: Japanese in です・ます without honorific padding, Korean in 합니다 style, Spanish with "tú" avoided in favor of neutral or infinitive constructions where natural, Chinese in concise written style.
- The Japanese translation is also checked with textlint against the JTF Japanese style guide, and `tools/check-bundle` fails it on any finding. One rule is switched off because it contradicts the glossary's house style; the reason is in `tools/.textlintrc.yml`.
- A translation that falls behind the English page says so at the top and links to the English page. A stale page that looks current is worse than a page that admits its age.

## Words we use the same way everywhere

| Term | Use it for | Not |
|---|---|---|
| bundle | A directory tree of OKF files distributed as a unit | repo, vault, knowledge base |
| concept | One Markdown file with frontmatter that declares a `type` | note, doc ("page" is fine in running text; write "concept" where the specification's definition matters) |
| index | An `index.md` that lists what a directory holds | table of contents, README |
| producer / consumer | Whoever writes a bundle / whoever reads it, human or tool | author / user |
| the specification | The OKF specification text, at a stated version | "the standard", "OKF says" |
| we | The maintainers of this guide | the OKF project |
