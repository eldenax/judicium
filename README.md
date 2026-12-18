# JUDICIUM

**Research Suite for Epistemic Responsibility and Human Judgement**

JUDICIUM translates a philosophical research programme on epistemic responsibility into instruments through which its practical implications can be investigated and tested. Each module is a standalone, browser-local application built on a named part of the theory. The modules share one record format, one visual identity and one set of documentation standards, so that they can later be combined into one suite.

Conceptual author and research lead: **Åke Elden**, NLA University College, Norway.

> JUDICIUM is a research-based reflective and analytical instrument. Its assessments depend on information supplied by the user. It does not independently establish the truth of claims, verify evidence, determine legal compliance or replace professional judgement.

## Modules

Every module carries one of three status labels: *conceptual prototype*, *functional research prototype* or *empirically validated instrument*.

| No. | Module | Theoretical foundation | Status |
|---|---|---|---|
| **01** | **Academic Claim Builder** | **Academic argumentation; the author's claim-builder skills** | **Conceptual prototype** |
| **02** | **AI Use Compass** | **Epistemic ownership and transparency; the author's published AI Use Compass** | **Conceptual prototype** |
| **03** | **Editor Compass** | **Inferential answerability; Elden (2026), *What Peer Review Can Establish About AI-Assisted Claims*, revised manuscript** | **Conceptual prototype** |
| **04** | **Warrant Continuity Checker** | **Warrant Continuity Principle; Elden (2026), *The Warrant Continuity Principle*, manuscript** | **Functional research prototype — empirical validation pending** |
| **05** | **Institutional Answerability Audit** | **Elden & Trncik (2026); Constitutive Answerability Theory (developing synthesis)** | **Functional research prototype — empirical validation pending** |
| **06** | **Indicator Integrity Compass** | **Principle of Indicator Non-Self-Validation; Elden (2026), *When environmental targets are met*, manuscript, revision 5** | **Functional research prototype — empirical validation pending** |
| **07** | **Formation Compass** | **A philosophical account of human formation; Elden (2026), *What Is Formation?*, manuscript; structural curvature: Elden (2026), *Mediated Formation and the Conditions of Transformation in Predictive Environments*, manuscript** | **Functional research prototype — empirical validation pending** |
| **08** | **Research Question Genealogy** | **Historical and epistemological reconstruction (Elden Frame working protocol)** | **Conceptual prototype** |
| **09** | **Peer Review Second Opinion** | **Reciprocal epistemic answerability; Elden (2026), *What Peer Review Can Establish About AI-Assisted Claims*, revised manuscript** | **Conceptual prototype** |

## All modules in one file

Open **[`dist/judicium-suite.html`](dist/judicium-suite.html)** to have all nine modules in one file. The overview lists each module with its question and status, and the side menu (a strip along the top on a phone) moves between them. Each module runs in its own frame, built from the same file as its standalone version, and is loaded the first time it is opened. A module keeps what has been entered while the user moves to other modules, until the page is closed or reloaded. The language buttons at the top switch the overview and every module already open. The file works offline and makes no network requests.

An English-only version, **[`dist/judicium-suite-en.html`](dist/judicium-suite-en.html)**, is built from the same sources. It has no language buttons and always runs in English, whatever language the browser prefers. Module 02 can still write the journal declaration in Norwegian or Swedish, as the published AI Use Compass does.

Records saved in the suite file are stored for that file in the browser. To move a record between the suite and a standalone module file, export it to JSON and import it again.

## Module 01: Academic Claim Builder

The module asks:

> What exactly do you claim, what supports it, what is your contribution, and which claims still need a source?

It turns the author's three claim-builder skills (eldenax/claim-builder) into a worksheet. The user writes the thesis, numbered premises and conclusion, the strongest objections with replies, a verdict, the candidate contributions and a bounded contribution statement, and a claim–source map. The software checks the worksheet against the skills' rules and lays out the argument, but writes no content and never supplies a source. It can read the question and inspected sources sent from Module 08.

Open **[`dist/judicium-01-academic-claim-builder.html`](dist/judicium-01-academic-claim-builder.html)**. Sources and the approved implementation choices are in [METHODOLOGY-01.md](METHODOLOGY-01.md).

## Module 02: AI Use Compass

The module asks:

> In each use of AI, who did the thinking, and how openly is the use reported?

It brings the AI Use Compass the author has published (eldenax/ai-use-compass) into JUDICIUM. The user selects the AI tools and the ten kinds of use, and places each use on two axes: ownership of the thinking and transparency. Each axis has four named levels instead of the published 0–100 sliders, so no number appears; the suggested norms are stated as minimum levels. The module shows the quadrant, the suggested norm, the published reflection questions and warnings, and writes the AI use log and a journal declaration (English, Norwegian or Swedish) in the published wording, word for word.

Open **[`dist/judicium-02-ai-use-compass.html`](dist/judicium-02-ai-use-compass.html)**. Sources, the conversion of norms to levels and the approved implementation choices are in [METHODOLOGY-02.md](METHODOLOGY-02.md).

## Module 03: Editor Compass

The module asks:

> Which sentence is disputed, what does the exchange show, and what would settle the objection?

It is built from the author's revised manuscript *What Peer Review Can Establish About AI-Assisted Claims*, and from nothing else. The editor's edition the manuscript names as Supplementary Material S2 was not available, so the module is not a copy of it. For one material objection, the editor names the disputed sentence and says whether the objection is a tentative question or a condition of publication. The editor then states what would settle it, and records what the exchange shows for each of four capacities: reconstruction, discrimination, defense and revision. The capacities are shown side by side and never added up. The editor also lists where the claim is used, records the decision and writes the letter. A discrepancy about who did the work is kept in a separate stage. The software checks the entries against each other and writes no judgement. It can read an authorship-question transfer from Module 09.

Open **[`dist/judicium-03-editor-compass.html`](dist/judicium-03-editor-compass.html)**. Sources and the approved implementation choices are in [METHODOLOGY-03.md](METHODOLOGY-03.md).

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
| [METHODOLOGY.md](METHODOLOGY.md) · [METHODOLOGY-05.md](METHODOLOGY-05.md) · [METHODOLOGY-06.md](METHODOLOGY-06.md) · [METHODOLOGY-07.md](METHODOLOGY-07.md) | Modules 04–07: every question, rule and classification mapped to its source, with implementation choices listed separately |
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

Open **[`dist/judicium-06-indicator-integrity-compass.html`](dist/judicium-06-indicator-integrity-compass.html)**. Sources and rules are mapped in [METHODOLOGY-06.md](METHODOLOGY-06.md). The examples include the three hypothetical cases of §6 of the manuscript (selection, timing, aggregation), checked against the 23-page revision 5.

## Module 07: Formation Compass

The compass asks:

> How is repeated participation in a particular practice changing what a person notices, values, judges and becomes capable of doing?

It is based on a philosophical account of human formation:

> Formation simpliciter is the process by which the structures through which a person perceives, interprets and judges what matters undergo durable, integrated and generative reorganization. (§9)

> Elden, Å. *What Is Formation? Toward a Philosophical Account of Human Formation*. Manuscript.

An optional layer examines the environment for structural curvature, a conjunction of recursive self-reference, anticipatory closure, teleological displacement and opacity of governance, from Elden, Å., *Mediated Formation and the Conditions of Transformation in Predictive Environments*, manuscript.

The user describes a practice and a domain, records a baseline, and assesses the four core conditions of formation (durability, integration, evaluative restructuring, generativity) with evidence and counterevidence for each. Further stages cover enactment, self-formation, autonomy, manipulation, the adequacy of the acquired judgement, an optional AI-specific assessment and optional structural curvature. Formation, enactment, self-formation and autonomy are reported side by side in a compass of four panels and never combined. Whether formation has occurred and whether it is desirable are assessed separately. Performance is recorded apart from formation, so the compass can show formation alongside declining performance, and improved performance alongside weakened formative capacities. Repeated assessments of one change are compared over time without any causal claim. Individual and educator modes word the questions in the first or third person.

Open **[`dist/judicium-07-formation-compass.html`](dist/judicium-07-formation-compass.html)**. Sources and rules are mapped in [METHODOLOGY-07.md](METHODOLOGY-07.md). The history lesson from the manuscript is built in, with five illustrative cases, including one in which AI dialogue strengthens a developing researcher's own judgement.

> Formation Compass is a research-based reflective prototype grounded in a philosophical account of human formation. It supports structured examination of changes in evaluative judgement, conduct, practical ownership and autonomy. It is not a validated psychological test, a clinical diagnostic instrument or a measure of moral worth. Its assessments depend on the evidence supplied by users and remain subject to empirical validation.

## Module 08: Research Question Genealogy

The module asks:

> What has to be true for this question to make sense, and how far has earlier work already answered it?

The user works through four stages and then decides whether to **retain, reformulate, divide or retire** the question:

1. **Unpack the question.** The original wording stays visible beside every revision.
2. **Trace its antecedents.** Sources are recorded with the five relationship types and the evidence each type requires.
3. **Map the current debate.** This includes the search log, the strongest version of each position and the recent contributions in the intended journal.
4. **Compare with the closest prior work.** The comparison uses the same vocabulary for both.

The module never infers a gap and never scores novelty. Priority is stated only as "earliest located in this search". A well-supported decision to stop is a successful outcome.

Open **[`dist/judicium-08-research-question-genealogy.html`](dist/judicium-08-research-question-genealogy.html)**. Sources and rules are mapped in [METHODOLOGY-08.md](METHODOLOGY-08.md); software tests are in [docs/TESTLOG-08-09.md](docs/TESTLOG-08-09.md).

> This report describes the sources examined. Earlier formulations, independent traditions and contrary evidence may remain undiscovered.

## Module 09: Peer Review Second Opinion

The module asks:

> Does each criticism identify a problem in this manuscript, and would the proposed remedy address it?

There are separate workspaces for authors, reviewers and editors.

- **Objections.** Each objection to a claim is reconstructed from the exact passage, split if compound, and read in its strongest defensible form.
- **Findings.** The user records findings on five separate dimensions: reading, objection, consequence, remedy and response.
- **Revisions.** These are checked location by location against the revised manuscript.
- **Editor mode.** Recommendations are shown side by side, never averaged.
- **Author-facing export.** This never contains confidential notes or reviewer labels.

Open **[`dist/judicium-09-peer-review-second-opinion.html`](dist/judicium-09-peer-review-second-opinion.html)**. Sources and rules are mapped in [METHODOLOGY-09.md](METHODOLOGY-09.md).

> This prototype organises a second reading of the material supplied. It cannot establish reviewer motives, detect AI authorship, certify fairness or determine publishability. A qualified human reader remains responsible for the assessment.

Modules 01, 02, 03, 08 and 09 keep data **in memory by default**. Nothing is stored until the user chooses *Save on this device*, and *Clear session* removes the workspace and saved copies.

## Develop

No dependencies are needed beyond Node.js (version 20 or later).

```bash
npm test
```

```bash
npm run build
```

`npm run build` regenerates the standalone files in `dist/` from `core/` and `modules/`, and then the one-file suites `dist/judicium-suite.html` and `dist/judicium-suite-en.html` (English only). Do not edit files in `dist/` by hand. During development, each module's `index.html` (for example `modules/warrant-continuity/index.html`) can be served from any static web server at the repository root.

## Licence

No licence has been chosen yet. Until the author decides, all rights are reserved. Public release and licensing remain the author's decision.
