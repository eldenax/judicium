# Authorship and contributions

This document separates theoretical authorship, methodological design, implementation and testing, and records where generative AI was used.

## Theoretical authorship

**Åke Elden**, NLA University College, Norway. Conceptual author and research lead.

The theory implemented in Module 04 is set out in Elden, Å. (2026), *The Warrant Continuity Principle: Evidential Responsibility at Institutional Decision Handoffs in Generative AI Governance*, research manuscript. That includes the principle, the warrant-transition event, the materiality condition, the decision pathways, the role of the decision owner and the worked public-benefit case. The manuscript's own declaration states that generative AI was used in drafting, structural revision and language editing, and that the author is responsible for reviewing the argument and verifying sources.

### Module 01

Module 01 implements the three claim-builder skills that Åke Elden wrote (eldenax/claim-builder): build-argument, state-contribution and map-claims-to-sources. The author decided on 17 December 2026 that the module should be a worksheet in which the user writes all content.

### Module 02

Module 02 implements the AI Use Compass that Åke Elden designed and published (eldenax/ai-use-compass), named in the M9 manuscript as Supplementary Material S1. Its uses, norms, quadrants, reflection questions, warnings, log and declaration texts are the author's. The author decided on 17 December 2026 that the module should use named, ordered levels instead of numerical sliders.

### Module 03

Module 03 implements the account of an editor's obligations in Åke Elden's revised manuscript *What Peer Review Can Establish About AI-Assisted Claims*: the warranted challenge, the stopping condition, the four capacities, how far a correction must reach, closure, and attribution as a separate inquiry. The author decided on 17 December 2026 that it should be built from the manuscript only, because the S2 file it names was not available.

### Module 05

The theory implemented in Module 05 is set out in Elden, Å., & Trncik, V. (2026), *When Institutions Cannot Answer: Two Routes to AI-Mediated Unanswerability*, *Philosophies*, 11. **Viktor Trncik is co-author of this source**, including the two routes, the seven background conditions, the non-constitution threshold, the burden of proof for failure of reach, the sequencing rule and the remedies. He was not involved in developing the software.

Module 05 also draws on Constitutive Answerability Theory (CAT), Åke Elden's developing theoretical synthesis. It is not yet established in its own manuscript. The author's CAT notes (23 November 2026) were supplied only in summary; propositions P1–P5 come from them.

### Module 06

The theory implemented in Module 06 is set out in Elden, Å. (2026), *When environmental targets are met: What success tells us about sustainability indicators*, research manuscript, revision 5. That includes the Principle of Indicator Non-Self-Validation, the likelihood comparison, the three conditions of institutional self-confirmation, recursive reinforcement and proportionate review. The first version was built from the author's development brief; it has since been checked against the full manuscript (revision 5, 23 pages), and the §6 cases and the corrected §4.3 example follow the manuscript text (METHODOLOGY-06.md).

### Module 07

The theory implemented in Module 07 is set out in Elden, Å., *What Is Formation? Toward a Philosophical Account of Human Formation*, manuscript: the definition of formation simpliciter, the four core conditions, enacted formation and self-formation, the three strands of autonomy deficiency, the developmental qualification, the two kinds of manipulation and the history lesson. The optional structural-curvature layer comes from Elden, Å., *Mediated Formation and the Conditions of Transformation in Predictive Environments*, manuscript. The developer worked from the full text of both manuscripts.

### Module 08

Module 08 implements the "Elden Frame" working protocol for research question genealogy, discussed on 12 December 2026, as set out in the author's development brief. The protocol notes themselves were not supplied to the developer.

### Module 09

The theory behind Module 09 is set out in Elden, Å., *What Peer Review Can Establish About AI-Assisted Claims*, revised manuscript, with supplements S1 and S2. The developer worked from the full manuscript text and the author's development brief. The brief describes the extension to peer review as a design proposal.

## Methodological design

- **Åke Elden** specified the operationalisation in *JUDICIUM – Development instructions* (17 December 2026): the seven assessment stages and their questions, the six proposed classifications, the separation of evidential status from decision authorisation, the prohibition on numerical scoring, the integrity statement, the shared architecture, the required documentation and the development status.
- **Implementation-level methodological choices** were proposed during development with AI assistance. They are listed one by one as IC-1 to IC-12 in [METHODOLOGY.md](METHODOLOGY.md). They include the addition of *Warrant extension required* as a seventh classification, which comes from §7 of the manuscript. The author approved this addition on 17 December 2026, and approved IC-1 to IC-12 the same day.

- For Module 03, **Åke Elden** wrote the manuscript on which the module is built and decided on 17 December 2026 that it should be built from the manuscript only, with every unsourced choice listed for approval. Implementation choices IC3-1 to IC3-16 are set out in [METHODOLOGY-03.md](METHODOLOGY-03.md); the author approved them on 17 December 2026.

- For Module 05, **Åke Elden** specified the operationalisation in the development instructions of 17 December 2026: the seven conditions with their diagnostic questions, propositions P1–P5, the two routes with the cognitive route reported separately, the proposed classifications, the non-compensation rule, the central diagnostic question and the exchange with Module 04. Three Route B states not in the proposed list (*not assessed*, *deferred*, *no reach concern identified*) were proposed during development; the author approved them on 17 December 2026. Implementation choices IC5-1 to IC5-14 and the correspondences between P1–P5 and the article are set out in [METHODOLOGY-05.md](METHODOLOGY-05.md); the author approved them on 17 December 2026.

- For Module 01, **Åke Elden** wrote the three skills on which the module is built and decided on 17 December 2026 that it should be a structured worksheet in which the software writes no content. Implementation choices IC1-1 to IC1-12 are set out in [METHODOLOGY-01.md](METHODOLOGY-01.md); the author approved them on 17 December 2026.

- For Module 02, **Åke Elden** designed the published AI Use Compass, on which the module is built, and decided on 17 December 2026 that it should use named levels and state the norms as minimum levels. Implementation choices IC2-1 to IC2-14 are set out in [METHODOLOGY-02.md](METHODOLOGY-02.md); the author approved them on 17 December 2026, after deciding that norms inside a band round up.

- For Module 06, **Åke Elden** specified the operationalisation in a development brief and in instructions of 17 December 2026: the nine stages, the seven findings, the comparison and its optional calculator, the three conditions, the acceptance tests, the demonstration cases, the exchange with Modules 04 and 05 and the notice. Implementation choices IC6-1 to IC6-16 are set out in [METHODOLOGY-06.md](METHODOLOGY-06.md); the author approved them on 17 December 2026. The author also decided that recursive self-confirmation requires the narrower condition of the manuscript; The author also decided to add the value-of-information calculator of §7.3. The author approved IC6-17 and IC6-18, which implement these decisions, on 17 December 2026.

- For Module 07, **Åke Elden** specified the operationalisation in the development instructions of 17 December 2026: the central question, the four dimensions and the rule that they are never combined, the seven stages with their diagnostic questions, the five response categories, the structural-curvature layer and its limits, the eight AI domains, the classifications, the longitudinal intervals, the demonstration cases, the visual design, the two assessment modes, the deletion control and the notice. Implementation choices IC7-1 to IC7-13 are set out in [METHODOLOGY-07.md](METHODOLOGY-07.md); the author approved them on 17 December 2026.

- For Modules 08 and 09, **Åke Elden** specified the operationalisation in development briefs of 17 December 2026: the central questions, stages, relationship types, checks, finding dimensions, acceptance tests, demonstration cases, transfers, notices and delivery requirements. Implementation choices IC8-1 to IC8-16 are set out in [METHODOLOGY-08.md](METHODOLOGY-08.md); the author approved them on 17 December 2026. Implementation choices IC9-1 to IC9-18 are set out in [METHODOLOGY-09.md](METHODOLOGY-09.md); the author approved them on 17 December 2026.

## Implementation

The software in this repository was written by **Claude** (Anthropic), an AI system, working in Claude Code at Åke Elden's direction. Claude also drafted the source mapping in METHODOLOGY.md and the other repository documents, the Norwegian interface text and the illustrative examples. All of this is subject to the author's review.

Specific points for review:

- **Norwegian interface.** This is a working translation drafted by AI. The author has reviewed and approved proposed corrections for Modules 04 to 09 (CHANGELOG.md); the rest has not been reviewed line by line. The English formulation of the principle is shown as authoritative.
- **Illustrative examples.** The academic research, healthcare, education and organisational governance examples were written for the software. They are not drawn from the manuscript or from real cases.
- **Public-benefit example.** This follows §5.1 and §7 of the manuscript. Details that the manuscript leaves open are marked *[illustrative]*.
- **Module 01.** Claude drafted METHODOLOGY-01.md, the consistency checks, the interface texts and their Norwegian translation, and the invented example, all listed as IC1-1 to IC1-12 and approved by the author on 17 December 2026. The prompts follow the skills' wording.
- **Module 02.** Claude drafted METHODOLOGY-02.md, the conversion of the published norms to levels, the level names, the texts adapted to remove numbers, the new interface texts and their Norwegian translation, and the two invented examples, all listed as IC2-1 to IC2-14 and approved by the author on 17 December 2026. The log, declaration and other published texts are copied, not drafted.
- **Module 03.** Claude drafted METHODOLOGY-03.md, the categories for what the file shows, the consistency checks, the interface texts and their Norwegian translation, and the example, all listed as IC3-1 to IC3-16 and approved by the author on 17 December 2026. Field labels and hints quote or adapt the manuscript. The example follows the manuscript's invented committee study.
- **Module 05.** Claude drafted the source mapping in METHODOLOGY-05.md, including the correspondences between P1–P5 and passages of the article (approved by the author on 17 December 2026), the Norwegian interface text and the two illustrative examples (building permits, university admissions). The childcare-benefits example follows the article; condition statuses the article does not describe are left *not known*.
- **Module 06.** Claude drafted METHODOLOGY-06.md, the Norwegian interface text (including a working translation of the principle, with the English wording governing) and the H₁ and rival texts of the six illustrative extensions. The worked examples follow the author's brief and the manuscript; the §4.3 example was rebuilt and the three §6 cases added after the manuscript was checked.

- **Module 07.** Claude drafted METHODOLOGY-07.md, the Norwegian interface text (including a working translation of the definition, with the English wording governing), the questions for stages 7 and 8, and the five illustrative cases. The history-lesson example follows §§1, 6.3 and 7 of the manuscript; the status chosen for each condition is Claude's reading of the text, which the author confirmed on 17 December 2026.

- **Modules 08 and 09.** Claude drafted METHODOLOGY-08.md, METHODOLOGY-09.md, the test log, the Norwegian interface text and the worked examples. Module 08's example contains leads marked [SOURCE NEEDED]. Module 09's demonstration case quotes the brief and the manuscript, and invented labels are marked as such.

- **Corrections after external review (18 December 2026).** An external reviewer reported three problems (Modules 02, 05 and 06). At the author's instruction, Claude verified each in the code and drafted the corrections IC2-15, IC2-16, IC5-15 and IC6-19, with their interface text in English and Norwegian. The author approved them, with the amended IC5-14, on 18 December 2026.
- **One-file suite.** Claude designed and built `dist/judicium-suite.html` and drafted its launcher texts (introduction, menu and notes) in English and Norwegian. The author reviewed them and approved four corrections on 18 December 2026. Module titles, questions, status labels and the integrity statement are taken from the modules' own strings.

## Testing

- Automated tests (`tests/claimbuilder.test.mjs` for Module 01, `tests/aiusecompass.test.mjs` for Module 02, `tests/editorcompass.test.mjs` for Module 03, `tests/classify.test.mjs` for Module 04, `tests/answerability.test.mjs` for Module 05, `tests/indicator.test.mjs` for Module 06, `tests/formation.test.mjs` for Module 07, `tests/genealogy.test.mjs` for Module 08, `tests/peerreview.test.mjs` for Module 09) were written and run by Claude. They cover every decision rule, the expected outcome of every example, the absence of numerical scores, the completeness of both string tables, the verbatim text of the principle and integrity statement, and the record format.
- Browser checks were run by Claude in headless Chromium at desktop and phone widths. They covered loading examples, editing, live classification, adding linked transitions, switching language, the report view, reload persistence, PDF output and the absence of network requests.
- **No user testing or empirical validation has been carried out.** See [VALIDATION.md](VALIDATION.md).

## Version history

The git history of this repository is the authoritative record of who changed what and when. Commits made by Claude carry a `Co-Authored-By` line naming the model.
