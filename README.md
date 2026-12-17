# JUDICIUM

**Research Suite for Epistemic Responsibility and Human Judgement**

JUDICIUM translates a philosophical research programme on epistemic responsibility into instruments through which its practical implications can be investigated and tested. Each module is a standalone, browser-local application built on a named part of the theory. The modules share one record format, one visual identity and one set of documentation standards, so that they can later be combined into one suite.

Conceptual author and research lead: **Åke Elden**, NLA University College, Norway.

> JUDICIUM is a research-based reflective and analytical instrument. Its assessments depend on information supplied by the user. It does not independently establish the truth of claims, verify evidence, determine legal compliance or replace professional judgement.

## Modules

Every module carries one of three status labels: *conceptual prototype*, *functional research prototype* or *empirically validated instrument*.

| No. | Module | Theoretical foundation | Status |
|---|---|---|---|
| 01 | Academic Claim Builder | Academic argumentation | Not yet in this repository |
| 02 | AI Use Compass | Epistemic ownership and transparency | Not yet in this repository |
| 03 | Editor Compass | Inferential answerability | Not yet in this repository |
| **04** | **Warrant Continuity Checker** | **Warrant Continuity Principle** | **Functional research prototype — empirical validation pending** |
| 05 | Institutional Answerability Audit | Constitutive Answerability Theory | Planned |
| 06 | Indicator Integrity Compass | Indicator Non-Self-Validation | Planned |
| 07 | Formation Compass | Human formation | Planned |
| 08 | Research Question Genealogy | Historical and epistemological reconstruction | Planned |
| 09 | Peer Review Second Opinion | Reciprocal epistemic answerability | Planned |

## Module 04: Warrant Continuity Checker

The checker asks one question: when an earlier assessment is used to support a later decision, has institutional authority travelled further than the evidence for the claim it relies on?

It is based on:

> Elden, Å. (2026). *The Warrant Continuity Principle: Evidential Responsibility at Institutional Decision Handoffs in Generative AI Governance*. Research manuscript.

> Institutional authorisation may confer authority to act, but cannot, by itself, extend the epistemic warrant of the claims on which action relies. It follows that a materially different application needs an evidential bridge, a narrower claim or an explicitly justified decision under uncertainty. Approval cannot substitute for that choice. (§4)

The user records one or more **warrant-transition events**, each a move from an earlier, evidentially supported claim to a later claim relied on in a decision, and works through seven stages: original claim, subsequent claim, materiality, evidential bridge, criterion adequacy, institutional responsibility, and decision. The checker classifies each event and shows the rules behind the classification. It reports evidential status, decision authorisation and decision responsibility as separate dimensions. It computes no scores.

### Use it

Open **[`dist/judicium-04-warrant-continuity-checker.html`](dist/judicium-04-warrant-continuity-checker.html)** in a browser. It is one self-contained file. It works offline, makes no network requests and keeps its data in the browser's local storage. Records can be exported to JSON and imported again, saved as named versions, and printed or saved as PDF through the browser's print dialogue. The interface is in English and Norwegian Bokmål.

Five examples are built in. The public-benefit example follows the hypothetical case in §7 of the manuscript. The others are illustrative.

### Documentation

| File | Contents |
|---|---|
| [METHODOLOGY.md](METHODOLOGY.md) | Every question, rule and classification mapped to its source, with implementation choices listed separately |
| [LIMITATIONS.md](LIMITATIONS.md) | What the instrument cannot do |
| [VALIDATION.md](VALIDATION.md) | What has been tested and how validity could be studied |
| [AUTHORSHIP.md](AUTHORSHIP.md) | Theoretical authorship, methodological design, implementation and testing, including AI assistance |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | The shared core and how further modules plug into it |
| [CITATION.cff](CITATION.cff) | How to cite the software |

## Develop

No dependencies are needed beyond Node.js (version 20 or later).

```bash
npm test
```

```bash
npm run build
```

`npm run build` regenerates the standalone file in `dist/` from `core/` and `modules/`. Do not edit files in `dist/` by hand. During development, `modules/warrant-continuity/index.html` can be served from any static web server at the repository root.

## Licence

No licence has been chosen yet. Until the author decides, all rights are reserved. Public release and licensing remain the author's decision.
