# Methodology · Module 03 · Editor Compass

This document maps every field and check in Module 03 to its source. Every choice the source does not make is listed at the end as an implementation choice, IC3-1 to IC3-16; the author approved them on 17 December 2026.

## Source

Only one source is used: Åke Elden, *What Peer Review Can Establish About AI-Assisted Claims*, revised manuscript (here **M9**). Section references are to its numbered sections and subheadings:

- §2, on a warranted challenge, the stopping condition and what the authors undertake.
- §3, *An exchange about a single verb*.
- §4, *A sound defense that someone else could have written*.
- §5, *What the editor owes the reader*, with its subsections *When the editor should withdraw an objection*, *How far a correction must reach*, *A decision letter the authors can act on*, *What authors and editors can record* and *The cost of one more question*.

M9 names an editor's edition, Supplementary Material S2, that "asks the editor to name the disputed sentence, record what the exchange shows and specify what would settle the objection". **The S2 file was not available when this module was built [CHECK].** The module is therefore not a copy of S2: it is built from the manuscript text alone, by the author's decision of 17 December 2026 ("Use manuscript only"). If S2 differs, S2 should govern and this module should be revised.

The module is a worksheet. The editor writes every entry. The software checks the entries against each other and writes no judgement.

## Stages and fields

| Stage | Field | Source |
|---|---|---|
| 1 | The disputed sentence, where it stands, what it claims | M9 §5, *What authors and editors can record* ("name the disputed sentence"); IC3-2 |
| 1 | The objection, its grounds, raised by (a role) | M9 §2; IC3-4 |
| 1 | Status: a tentative question or a condition of publication | M9 §2 ("Nothing in the proposed account prevents an editor from forwarding a tentative question. Its status matters once an answer becomes a condition of publication.") |
| 1 | What the authors undertake: propose an explanation, or claim to have established it | M9 §2 ("the distinction between proposing an explanation and claiming to have established it. The appropriate burden follows from what the authors undertake in the passage the editor has challenged.") |
| 1 | Warrant: the consequential inference; why the stated grounds leave a live difficulty; what difference its resolution would make | M9 §2 ("A challenge is therefore warranted when the editor can identify a consequential inference, explain why the stated grounds leave a live difficulty, and say what difference its resolution would make to the manuscript.") |
| 1 | Confidential note | IC3-14 |
| 2 | Evidence that would answer the objection; a narrowing that would remove the dependence; the further issue if neither would satisfy | M9 §2 ("What the editor owes is a defeasible stopping condition… If neither result would satisfy the editor, the authors are entitled to know what further issue is actually under review.") |
| 3 | The four capacities: reconstruction, discrimination, defense, revision, each with its definition | M9 §2, last paragraph |
| 3 | For each: what the file shows, where, a note | M9 §4, *What the four tasks reveal* ("let the editor reconstruct the warrant, see why the counts fail to discriminate, check the defense of the narrower finding and locate the revision"); IC3-3 |
| 3 | What a failure calls for: a comparison, evidence, a change to the manuscript | M9 §2 ("A failure of discrimination calls for a comparison, a failure of defense for evidence, and a failure of revision for a change to the manuscript.") |
| 3 | Revision inapplicable | M9 §5, *What authors and editors can record* ("if they supply adequate evidence that the reform suppressed dissent, the editor should withdraw the objection. In that case revision is inapplicable.") |
| 3 | Never added up | M9 §5, *What authors and editors can record* ("Adding up the four capacities would obscure the difference between these outcomes.") |
| 4 | Each use of the claim: where, wording, whether it depends on the disputed premise, its state after revision | M9 §5, *How far a correction must reach*; IC3-7 |
| 5 | Decision: withdrawn as justified, closed as corrected, kept open, reason for rejection | M9 abstract ("close the objection once the authors have justified or corrected the claim"); §5, *A decision letter the authors can act on* (on resubmission); IC3-8 |
| 5 | Kept open: the fact that could alter the verdict | M9 §5, *The cost of one more question* ("The first question names a fact that could alter the verdict."); IC3-9 |
| 5 | Kept open: does it rest on how the reply was produced? | M9 §5, *The cost of one more question* ("any satisfactory answer could be met with the same suspicion about how it was produced. Persistence then has no principled endpoint."); §4 ("An inquiry into who did the reasoning has its own evidential burden."); IC3-10 |
| 5 | Rejection: have the authors declined to amend? | M9 §5 ("If a central claim remains unsupported and the authors decline to amend it, the decision letter can identify that failure as the reason for rejection.") |
| 5 | Decision letter, written by the editor | M9 §5, *A decision letter the authors can act on*; IC3-11 |
| 5 | Reopened on new evidence | M9 §5, *When the editor should withdraw an objection* ("A stopping condition keeps a resolved issue from becoming a standing obstacle. It does not immunize a substantive assertion against subsequently available evidence.") |
| 6 | A discrepancy in the account of who did the work; the particular claim about a person's work; the evidence bearing on its accuracy; whether the authors were invited to explain | M9 abstract ("A separate discrepancy in the account of who did the work warrants its own inquiry"); §4, *Dependence on an expert and on a model* ("there is a particular claim about a person's work and evidence bearing on its accuracy") |
| 6 | Who prepared the assessments; how AI assisted the editorial process, if at all | M9 §5 ("The editor also records who prepared the assessments and how AI assisted the editorial process, if at all.") |

## Automatic checks

No check judges the objection, the reply or who did the work. Each compares entries with each other.

| Id | Condition | Source |
|---|---|---|
| W1 | Condition of publication without the inference, the difficulty or the difference | M9 §2 (warranted challenge) |
| W2 | Condition of publication while the passage only proposes an explanation | M9 §2 (burden follows from what the authors undertake); IC3-5 |
| S1 | Condition of publication without a stopping condition or a further issue | M9 §2 |
| C1 | A capacity marked evident without saying where | M9 §4 ("locate the revision"); IC3-6 |
| C2 | Revision inapplicable while defense is not marked evident | M9 §5, *What authors and editors can record* |
| D1 | Withdrawn as justified, defense not marked evident | M9 abstract; §2 (defense) |
| D2 | Closed as corrected, revision not marked evident | M9 abstract; §2 (revision) |
| D3 | Closed as corrected, with dependent uses not yet consistent | M9 §5, *How far a correction must reach* |
| D4 | Kept open without a fact that could alter the verdict | M9 §5, *The cost of one more question*; IC3-9 |
| D5 | Kept open on how the reply was produced | M9 §5, *The cost of one more question*; §4; IC3-10 |
| D6 | Closed as corrected, with no dependent use recorded | M9 §5 ("the abstract, discussion and recommendation"); IC3-7 |
| D7 | Reason for rejection, but the authors are not recorded as declining to amend | M9 §5, *A decision letter the authors can act on* |
| D8 | A decision without a stopping condition | M9 §2; IC3-12 |
| A1 | A discrepancy without the particular claim about a person's work or the evidence | M9 §4, *Dependence on an expert and on a model* |

Open questions list empty fields (IC3-13). The live panel shows the four capacities side by side and two counts: the dependent uses recorded, and those not yet consistent. These are counts of the editor's entries, not a score.

## Transfer from Module 09

Module 09 writes a `judicium-transfer` file for objections marked as an authorship question (`to: "authorship-answerability"`, METHODOLOGY-09.md). Module 03 reads it and lists the items. The editor chooses one. Its passage (or claim, if there is no passage), location, claim, objection and grounds fill Stage 1, and a confidential note fills the confidential field if it was included. Nothing is inferred about the capacities, the stopping condition or the decision (IC3-15).

## Implementation choices (approved by the author, 17 December 2026)

- **IC3-1 · One objection per worksheet.** M9 discusses one material objection at a time. A manuscript with several objections needs one worksheet per objection.
- **IC3-2 · Stage order.** The stages are: the sentence, the stopping condition, the capacities, the reach, closure, attribution. M9 §5 lists "name the disputed sentence, record what the exchange shows and specify what would settle the objection" in a different order. Here the stopping condition is placed with the objection, as in M9 §2, before the record of the exchange. M9 does not say in which order the editor should fill them in.
- **IC3-3 · What the file shows.** Each capacity is recorded as *evident in the file*, *not evident in the file* or *unclear*, with *inapplicable* offered for revision only. M9 names no such categories. *Evident in the file* is deliberately not *exercised by the authors*: M9 §4 says evidence of all four can coexist with uncertainty about who performed them.
- **IC3-4 · Raised by.** A role (Reviewer 2, handling editor), not a name. M9 does not ask for this field.
- **IC3-5 · W2.** M9 says the burden follows from what the authors undertake. It does not say that a condition of publication is wrong when the passage only proposes. The check flags the combination for the editor to consider and does not forbid it.
- **IC3-6 · Where.** A capacity marked evident should say where in the reply letter or the revised manuscript. M9 does not require this. It is taken from "locate the revision" and applied to all four.
- **IC3-7 · Uses and their state.** Each use is recorded as depending on the disputed premise (yes, no, unknown). After revision it is *consistent with the evidence*, *still relies on the disputed premise* or *not yet checked*. M9 names abstract, discussion and recommendation as examples. D6 asks the editor to check them when a correction is closed with no dependent use recorded.
- **IC3-8 · Four decisions.** *Withdrawn: justified*, *Closed: corrected*, *Kept open* and *Reason for rejection*. M9 gives the first two as the conditions for closure. It describes keeping an objection open and rejection on resubmission, but does not set out these four as a fixed list.
- **IC3-9 · D4.** M9 §5 (*The cost of one more question*) contrasts a further question that "names a fact that could alter the verdict" with one that has "no principled endpoint". Here that contrast becomes a check on keeping the objection open.
- **IC3-10 · D5.** The question asks whether keeping the objection open rests on how the reply was produced. If the answer is yes, D5 points the editor to the attribution stage. It does not block the decision. M9 says such an inquiry has its own evidential burden and that persistence on that ground has no principled endpoint; it does not forbid the inquiry.
- **IC3-11 · The letter is the editor's.** The software does not draft a decision letter. M9's four-sentence example is quoted under *About* to show the form, with a note that it is not wording to reuse.
- **IC3-12 · D8.** Any decision without a stopping condition is flagged, including a withdrawal. M9 ties the stopping condition to conditions of publication. Only evidence or a narrowing counts as a stopping condition here: a decision that names only the further issue under review is still flagged.
- **IC3-13 · Open questions.** The list names only these gaps: the sentence and where it stands; the objection, its status and what the authors undertake; a stopping condition (evidence or narrowing); each capacity; at least one use, and for each use whether it depends on the premise and, if it does, its state after revision; the decision, and the letter once a decision is recorded; whether the authors were invited to explain a recorded discrepancy; and who prepared the assessments. Other fields are never listed when empty. The warrant fields are covered by W1 for a condition of publication, and the fact for an open objection by D4.
- **IC3-14 · Confidential note.** A free-text field for the editorial file. It is printed in the report under its own heading, with a warning to check before sharing. M9 does not mention it; Module 09's transfer carries one.
- **IC3-15 · Reading the Module 09 transfer.** Module 09 marks an objection for Module 03 as an *authorship question*. This module puts the item into Stage 1, the disputed sentence, not Stage 6, attribution. The objection may concern attribution rather than the sentence; the editor should then move the content to Stage 6 by hand. The module also accepts `to: "editor-compass"`.
- **IC3-16 · Example.** The worked example follows M9's invented committee study. It is the "second exchange" of §4, where a reply clarifies the methods but leaves "suppressed" in the abstract. The sentence, the stopping condition, the uses and the decision letter quote M9. The capacity entries, locations and editorial fields are invented for the example.

## Not done

- No score, percentage, total or combined rating of the capacities.
- No inference about whether AI was used or who did the work.
- No reading of the manuscript or the reply.
- The Norwegian interface is an AI-assisted working translation and has not been reviewed by the author. The example decision letter stays in English, as in M9.
