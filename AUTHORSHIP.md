# Authorship and contributions

This document separates theoretical authorship, methodological design, implementation and testing, and records where generative AI was used.

## Theoretical authorship

**Åke Elden**, NLA University College, Norway. Conceptual author and research lead.

The theory implemented in Module 04 is set out in Elden, Å. (2026), *The Warrant Continuity Principle: Evidential Responsibility at Institutional Decision Handoffs in Generative AI Governance*, research manuscript. That includes the principle, the warrant-transition event, the materiality condition, the decision pathways, the role of the decision owner and the worked public-benefit case. The manuscript's own declaration states that generative AI was used in drafting, structural revision and language editing, and that the author is responsible for reviewing the argument and verifying sources.

## Methodological design

- **Åke Elden** specified the operationalisation in *JUDICIUM – Development instructions* (17 December 2026): the seven assessment stages and their questions, the six proposed classifications, the separation of evidential status from decision authorisation, the prohibition on numerical scoring, the integrity statement, the shared architecture, the required documentation and the development status.
- **Implementation-level methodological choices** were proposed during development with AI assistance. They are listed one by one as IC-1 to IC-12 in [METHODOLOGY.md](METHODOLOGY.md) for the author's review. They include the addition of *Warrant extension required* as a seventh classification, which comes from §7 of the manuscript. The author approved this addition on 17 December 2026. The other choices await review.

## Implementation

The software in this repository was written by **Claude** (Anthropic), an AI system, working in Claude Code at Åke Elden's direction. Claude also drafted the source mapping in METHODOLOGY.md and the other repository documents, the Norwegian interface text and the illustrative examples. All of this is subject to the author's review.

Specific points for review:

- **Norwegian interface.** This is a working translation drafted by AI and has not yet been reviewed by a Norwegian-speaking author. The English formulation of the principle is shown as authoritative.
- **Illustrative examples.** The academic research, healthcare, education and organisational governance examples were written for the software. They are not drawn from the manuscript or from real cases.
- **Public-benefit example.** This follows §5.1 and §7 of the manuscript. Details that the manuscript leaves open are marked *[illustrative]*.

## Testing

- Automated tests (`tests/classify.test.mjs`) were written and run by Claude. They cover every decision rule, the expected outcome of every example, the absence of numerical scores, the completeness of both string tables, the verbatim text of the principle and integrity statement, and the record format.
- Browser checks were run by Claude in headless Chromium at desktop and phone widths. They covered loading examples, editing, live classification, adding linked transitions, switching language, the report view, reload persistence, PDF output and the absence of network requests.
- **No user testing or empirical validation has been carried out.** See [VALIDATION.md](VALIDATION.md).

## Version history

The git history of this repository is the authoritative record of who changed what and when. Commits made by Claude carry a `Co-Authored-By` line naming the model.
