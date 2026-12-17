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
| **05** | **Institutional Answerability Audit** | **Elden & Trncik (2026); Constitutive Answerability Theory (developing synthesis)** | **Functional research prototype — empirical validation pending** |
| **06** | **Indicator Integrity Compass** | **Principle of Indicator Non-Self-Validation (Elden, 2026)** | **Functional research prototype — empirical validation pending** |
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
| [METHODOLOGY.md](METHODOLOGY.md) · [METHODOLOGY-05.md](METHODOLOGY-05.md) · [METHODOLOGY-06.md](METHODOLOGY-06.md) | Modules 04, 05 and 06: every question, rule and classification mapped to its source, with implementation choices listed separately |
| [LIMITATIONS.md](LIMITATIONS.md) | What the instrument cannot do |
| [VALIDATION.md](VALIDATION.md) | What has been tested and how validity could be studied |
| [AUTHORSHIP.md](AUTHORSHIP.md) | Theoretical authorship, methodological design, implementation and testing, including AI assistance |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | The shared core and how further modules plug into it |
| [CITATION.cff](CITATION.cff) | How to cite the software |

## Module 05: Institutional Answerability Audit

The audit asks one question (the author's formulation):

> When an affected person asks the institution to justify what it has done, does an institutionally authorised and practically capable bearer exist that can understand the relevant grounds, respond to objections and revise the determination where warranted?

It is based on:

> Elden, Å., & Trncik, V. (2026). *When Institutions Cannot Answer: Two Routes to AI-Mediated Unanswerability*. *Philosophies*, 11. [CHECK: issue, article number and DOI]

It also draws on Constitutive Answerability Theory, Åke Elden's developing theoretical synthesis, which has not yet been established in its own manuscript.

The user audits one or more **decision domains**, each a class of determinations made by one institution. Each audit records the seven background conditions of institutional grasp, the threshold for non-constitution and the proxies the institution relies on. Optionally, it also records whether a constituted bearer can reach the grounds of one particular determination. The two routes to unanswerability are reported separately and never merged:

- the **institutional route**, which asks whether an answerable bearer is constituted at all
- the **cognitive route**, which is conditional and is assessed only once a bearer exists

There is no score. Strength in one condition does not make up for the absence of another. The audit can import a record from the Warrant Continuity Checker and turn each transition into an audit.

Open **[`dist/judicium-05-institutional-answerability-audit.html`](dist/judicium-05-institutional-answerability-audit.html)**. It works the same way as Module 04: one file, offline, English and Norwegian Bokmål. Its sources and rules are mapped in [METHODOLOGY-05.md](METHODOLOGY-05.md). Of its three examples, one follows the article's discussion of the Dutch childcare-benefits case, with three audits, the third being the article's own hypothetical counterfactual. The other two are illustrative.

## Module 06: Indicator Integrity Compass

The compass asks: does successful performance against an indicator provide sufficient grounds for the confidence subsequently placed in that indicator? It is based on the Principle of Indicator Non-Self-Validation:

> Success under an indicator gives no additional support to its proposed use over a credible rival account that predicts the success equally well under the conditions in which it was achieved. (§4.2)

> Elden, Å. (2026). *When environmental targets are met: What success tells us about sustainability indicators*. Research manuscript, revision 5. NLA University College.

For each proposed use of an indicator, the user records the indicator, the achievement and the inference drawn from it. They then name one or more credible rival accounts and compare what each account predicts. An optional likelihood-ratio calculator is available for users with estimates they can defend; the software never supplies probabilities. Each rival gets three separate findings: comparative evidence, whether the institution's claimed support is overstated, and the strict diagnosis of institutional self-confirmation from §4.4, including its recursive form. There is no integrity score. The compass can import claims and evidence from Module 04 and decision ownership from Module 05.

Open **[`dist/judicium-06-indicator-integrity-compass.html`](dist/judicium-06-indicator-integrity-compass.html)**. Sources and rules are mapped in [METHODOLOGY-06.md](METHODOLOGY-06.md). The three hypothetical cases of §6 of the manuscript are not yet built in: they will be added from the manuscript text.

## Develop

No dependencies are needed beyond Node.js (version 20 or later).

```bash
npm test
```

```bash
npm run build
```

`npm run build` regenerates the standalone files in `dist/` from `core/` and `modules/`. Do not edit files in `dist/` by hand. During development, each module's `index.html` (for example `modules/warrant-continuity/index.html`) can be served from any static web server at the repository root.

## Licence

No licence has been chosen yet. Until the author decides, all rights are reserved. Public release and licensing remain the author's decision.
