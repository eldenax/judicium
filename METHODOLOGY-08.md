# Methodology · Module 08 · Research Question Genealogy

This document maps every prompt, check and finding in Module 08 to its source. The software's own assumptions are listed separately, as IC8-1 to IC8-16; the author approved them on 17 December 2026.

## Source

- **B8**: the author's development brief for Module 08, supplied in the conversation of 17 December 2026. It sets out the "Elden Frame" working protocol from the discussion of 12 December 2026. References below name the part of the brief: *Purpose*, *Stage 1* to *Stage 4*, *Worked example*, *Acceptance tests*, *Report*, *Transfers*, *Delivery*.
- The protocol notes themselves were not supplied, so B8 is the only source. **[CHECK]** the prompts against the notes if they exist.
- **IC8-n**: an implementation choice, listed at the end.

## Central question and outcome (B8, *Purpose*)

> What has to be true for this question to make sense, and how far has earlier work already answered it?

- The outcome is a reasoned decision to **retain, reformulate, divide or retire** the question.
- "A well-supported decision to stop is a successful outcome." This text is shown at the top of the page and beside the decision.

## Stages and prompts

| Stage | Prompt or field | Source |
|---|---|---|
| 1 | Original wording, kept visible beside every revision | B8 Stage 1 |
| 1 | What prompted the inquiry; whose problem it is; the premise taken for granted; what would count as an answer | B8 Stage 1 |
| 1 | Components: descriptive, causal, conceptual, normative; split compound questions | B8 Stage 1. Detection rule Q1: IC8-1 |
| 1 | Preferred answer recorded separately; evidence that would make the researcher abandon it | B8 Stage 1 |
| 1 | If every outcome confirms the premise, request reformulation before assessing the contribution | B8 Stage 1. Rules Q2, F3 |
| 1 | A reason for every revision | IC8-2 (B8 *Report*: "original and revised questions with reasons") |
| 2 | Source record: author, title, original date, edition, discipline, identifier, page/section, original terminology, paraphrase | B8 Stage 2 |
| 2 | Access: inspected primary source / secondary reconstruction / abstract only / unverified lead | B8 Stage 2 |
| 2 | Uncertain dates; competing readings | B8 Stage 2 |
| 2 | Five relationship types, each with the evidence it requires | B8 Stage 2. Rules L4–L6 |
| 2 | Editable timeline and relationship view; every connection opens its passage and the user's reason | B8 Stage 2 |
| 2 | "Earliest located in this search" | B8 Stage 2 (verbatim) |
| 3 | Search log: databases, date, query, synonyms, languages, coverage, inclusion, blind spots | B8 Stage 3 |
| 3 | Separate view of recent contributions in the intended journal | B8 Stage 3. Rule S3: IC8-3 |
| 3 | "The offline application … cannot certify search coverage" | B8 Stage 3. Shown in Stage 3 and in the report |
| 3 | For each position: strongest claim, why plausible, objection already answered, what remains disputed | B8 Stage 3 |
| 3 | Disagreement about evidence, definitions, values or the standard of proof | B8 Stage 3 |
| 4 | Side-by-side comparison with the closest prior work, in the same vocabulary | B8 Stage 4 |
| 4 | Same object? Same distinction? Same evidence? Same answer? | B8 Stage 4 |
| 4 | One case where the account changes an explanation, prediction, judgement or decision | B8 Stage 4 |
| 4 | Three levels: argument, criteria, whether the design can expose an error in the criteria | B8 Stage 4 |
| 4 | Five findings, several allowed, each with a reason and its next step | B8 Stage 4 |
| 5 | Decision; strongest prior answer; unresolved objection; bounded contribution; one-paragraph case against proceeding | B8 *Purpose*, *Report* |
| 5 | The researcher approves the final judgement | B8 Stage 4 ("The researcher approves the final judgement") |

## Automatic consistency checks

The checks flag missing or incompatible entries. **No check selects a finding or a decision.**

| Id | Condition | Source |
|---|---|---|
| Q1 | More than one component, not marked as non-compound, and no revision marked as one part | B8 Stage 1; IC8-1 |
| Q2 | Every outcome would confirm the premise | B8 Stage 1 |
| Q3 | A revision without a reason | IC8-2 |
| S1 | Insufficient coverage: no inspected source, or no logged search | B8 Stage 4, Acceptance test 5; IC8-4 |
| S2 | A source that is not an inspected primary source | B8 Stage 2 (access levels) |
| S3 | Searches logged, but none of the intended journal | B8 Stage 3; IC8-3 |
| L, L0–L8 | Relationship returned to review (see below) | B8 Stage 2 |
| T1 | The same expression used in two sources and recorded as different issues: the distinction is preserved | Acceptance test 2 |
| T2 | The same expression in two sources, with no recorded judgement of continuity | Acceptance test 2; IC8-5 |
| C1 | Same answer, and no case of difference stated | Acceptance test 1 |
| C2 | Same object, distinction, evidence and answer | Acceptance test 1; B8 Stage 4 |
| C3 | The question or the closest source has changed since the comparison was confirmed | B8 *Delivery* ("A changed input should mark dependent findings for review") |
| F1 | A finding without a reason | B8 Stage 4 ("multiple allowed with reasons") |
| F2 | Extension or live dispute while coverage is insufficient | B8 Stage 4 ("Never infer a gap from an empty search"); IC8-6 |
| F3 | Findings recorded while every outcome confirms the premise | B8 Stage 1 |
| F4 | Equivalence recorded while the contribution uses *novel*, *original*, *first* or *new* | B8 Stage 4 ("remove unsupported originality language"); IC8-7 |
| D1 | The case has changed since the decision was approved | B8 *Delivery*; IC8-8 |

### Relationship status (B8 Stage 2, Acceptance tests 3 and 4)

A relationship is *recorded with its support* only when none of the following holds; otherwise it is *returned to review*.

| Id | Condition |
|---|---|
| L0 | Either endpoint is missing |
| L1 | No type |
| L2 | No supporting passage (Acceptance test 4) |
| L3 | No reason |
| L4 | Influence without a citation or other trace |
| L5 | Terminology change without both expressions and a continuity judgement |
| L6 | Revision or objection without what is challenged and the alternative |
| L7 | Influence where the influencing source is dated after the influenced one (IC8-9) |
| L8 | The link's inputs changed after its type or reason was set |

**Chronological precedence never creates a relationship.** Adding an earlier source changes only the timeline and its "earliest located in this search" label (Acceptance test 3).

### Novelty status

The status is one of *insufficient coverage*, *findings recorded by the researcher* and *no finding selected*. It is a label, never a score. Without coverage it stays *insufficient coverage*, whatever findings are selected (Acceptance test 5).

## Acceptance tests (B8) and where they are checked

| Test | Expected | Test file | Example |
|---|---|---|---|
| 1. Two names, identical answer conditions | Request a substantive difference | `tests/genealogy.test.mjs` | Test 1 |
| 2. "Responsibility" for different objects | Preserve the distinction | same | Test 2 |
| 3. Earlier uncited parallel | Timeline changes; no influence claim | same | Test 3 |
| 4. Only supporting passage removed | Relationship returns to review | same; browser check | Test 4 |
| 5. No sources | Insufficient coverage | same | Test 5 |

## Worked example (B8)

- **Question:** "Does an AI disclosure establish that the author judged the evidence?"
- **Revision:** "Under what conditions does an author's response to a counterexample provide evidence that the author can revise an AI-assisted inference?" Its reason is the brief's own: it separates reporting tool use from the author's ability to defend an inference.
- **Sources:** the three leads (testimony, delegated expertise, authorship) are entered as **unverified leads**, with **[SOURCE NEEDED]** in place of author and title. The brief names no works, and none has been supplied or inspected.
- **Result:** the example shows *insufficient coverage*, as it should.

## Transfers (B8 *Transfers*)

| To | Contents | Not included |
|---|---|---|
| Module 01 (Academic Claim Builder) | Latest revised question (else the original); approval flag; inspected sources only (author, title, date, identifier, locator) | Leads, paraphrases, readings, notes, preferred answer |
| Module 04 (Warrant Continuity Checker) | Relationships under review: type, endpoints, passage, reason | Everything else |

- Each transfer is previewed in full before download. Nothing is sent automatically.
- **Modules 01 and 04 cannot yet read these files.** Module 01 does not exist yet, and Module 04's import does not accept them. The format is `judicium-transfer` (docs/ARCHITECTURE.md).

## Delivery requirements (B8 *Delivery*)

| Requirement | Implementation |
|---|---|
| In memory by default; explicit save or transfer | No autosave. *Save in this browser* is the only storage write. A warning appears before leaving with unsaved changes. Test: "No autosave" |
| Clear-session control | Empties the form and deletes the saved copy |
| Imported content rendered as plain text | Every value escaped; imports coerced to plain data; prototype keys dropped |
| Export identifies module, schema version, language, case ID, revision date | `J.workspace.exportText`; test "Export carries …" |
| Stable IDs across edits | Case, source, link, search, position and revision ids are created once and never regenerated |
| Separate source material, user judgements, automatic checks and open questions | Report tags each section; legend at the top |
| Changed input marks dependent findings for review | Links (L8), comparison (C3), approved decision (D1) |
| Never translate user evidence silently | Nothing entered is translated. Examples are shown in English in both interfaces, and the Norwegian interface says so |
| Local only; no remote assets | CSP `connect-src 'none'`; browser check offline shows no requests |
| Release label | "Conceptual prototype" (see docs/TESTLOG-08-09.md) |

## Implementation choices

**The author approved IC8-1 to IC8-16 on 17 December 2026.** The prompts have still not been checked against the Elden Frame protocol notes, which were not supplied.

- **IC8-1** A compound question is detected when more than one component is ticked; the user can answer *no* to "compound?" to dismiss the flag, or mark a revision as one part.
- **IC8-2** Every revision needs a reason (Q3).
- **IC8-3** The intended-journal search is a flag on a search entry. A separate free-text field lists recent contributions.
- **IC8-4** *Sufficient coverage* needs at least one inspected primary source and one logged search. This is a minimum for leaving the default status, not a judgement that the search was adequate.
- **IC8-5** Shared expressions are found by exact match, ignoring case, between terminology lists split on commas and semicolons.
- **IC8-6** F2 flags *extension* and *live dispute* under insufficient coverage, because both presuppose knowledge of the literature. *Substantially answered* and *equivalent* can rest on a single inspected source.
- **IC8-7** F4 matches the English words *novel*, *original*, *first* and *new*. It does not cover Norwegian or other wording.
- **IC8-8** An approval records a signature of the question, revisions, sources, links, searches, positions and comparison. Any later change to them marks it stale.
- **IC8-9** Dates are ordered by the first number in the date field ("c. 1985", "1980s" and "1985?" give 1985, 1980 and 1985). Uncertain dates are marked with "?".
- **IC8-10** L7 flags an influence whose source is dated later. It does not decide the matter, since dates may be uncertain.
- **IC8-11** Source labels (#1, #2 …) follow entry order and are for display only. Links use stable ids.
- **IC8-12** Deleting a source empties every link endpoint and closest-work choice that pointed to it, which returns those links to review.
- **IC8-13** One case per session; several cases are kept as several exported files.
- **IC8-14** The transfer to Module 01 carries inspected sources only.
- **IC8-15** No score is computed. No finding, novelty status or decision is derived from counts.
- **IC8-16** The "fact" tone is used for *recorded with its support* and for recorded findings; *returned to review* is neutral; *insufficient coverage* uses the warning tone. Each carries a text label.
