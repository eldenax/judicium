# Methodology · Module 09 · Peer Review Second Opinion

This document maps every prompt, check and finding in Module 09 to its source. The software's own assumptions are listed separately, as IC9-1 to IC9-18; the author approved them on 17 December 2026.

## Sources

- **B9**: the author's development brief for Module 09, *JUDICIUM 09: Peer Review Second Opinion. Development brief, source notes and implementation instructions*, 17 December 2026. References name its numbered parts: §1 Role and evidence boundary; §2 Reconstruct a single objection; §3 Record independent findings; §4 Compare versions and recommendations; §5 Demonstration case; §6 Acceptance tests; §7 Reports and handoff; *Delivery*.
- **M9**: Elden, Å., *What Peer Review Can Establish About AI-Assisted Claims*, revised manuscript (AIW_101_R1_S1_S2_Clean.docx), with supplements S1 (AI Use Compass) and S2 (Editor Compass). The full text was supplied in the conversation of 17 December 2026. The manuscript text available to the developer has no page numbers, so references are to its sections.
- **IC9-n**: an implementation choice, listed at the end.

**Status of the extension.** B9 calls the extension to reviews and the classifications "design proposals". It states that "the manuscript does not establish their diagnostic accuracy". The interface says this in its statement of basis.

## Central question and unit (B9, opening)

> Does each criticism identify a problem in this manuscript, and would the proposed remedy address it?

The unit is "one objection to one claim in a specified manuscript version". The module keeps three things apart:

- the validity of the objection;
- the suitability of the requested remedy;
- the editorial consequences.

## Workspaces (B9 §1)

| Requirement | Implementation |
|---|---|
| Author, reviewer and editor modes; keep the workspaces separate | The mode is chosen at the start and fixed for the workspace. Each mode has its own storage key (`judicium.prs.saved.author` and so on). Nothing is copied between modes |
| Never copy confidential editorial comments into an author-facing export | The author-facing export is built from an allowlist (`P.authorFacing`). Acceptance test 6 |
| Remind users of confidentiality and AI rules | Shown on the start screen and at the top of every workspace, with an acknowledgement box |
| Accept anonymised excerpts and invented practice cases | All fields are free text. Hints ask for neutral report labels and anonymised manuscript labels |
| Never request reviewer identities | No field asks for one. The report-label hint says "never a name" |
| Disable remote processing, analytics and automatic saving | CSP `connect-src 'none'`. No analytics, no autosave (tests) |
| Offer an empty template | *Empty template* prints a blank evidence matrix with the seven check prompts and the five finding dimensions |

## Reconstructing an objection (B9 §2)

| Field or prompt | Source |
|---|---|
| Manuscript version reviewed; exact passage; location; reviewer wording; proposed remedy; journal criterion | B9 §2 |
| Split compound comments; preserve the original text | B9 §2. *Split off a part* creates a child objection. The parent keeps the original wording and is shown above each part |
| Link a later reply or revision to the original objection | B9 §2. The response and the revision are stored on the objection itself |
| Strongest defensible reading: what the author claims, which grounds support the objection, how the reviewer interprets the claim, why that interpretation matters, what would resolve the disagreement | B9 §2, asked "before entering a judgement" |
| Seven checks with their prompts | B9 §2 (table, verbatim) |
| Claim kind; remedy kind; empirical premise | B9 §2 *Method fit*; §6 test 2; IC9-3 |
| Universal reading / limiting passage | B9 §2 *Textual accuracy*; §6 test 1; IC9-4 |
| Section and direction (expand/shorten) | B9 §2 *Consistency*; §6 test 3; IC9-5 |
| Same issue as | B9 §6 test 4; IC9-6 |

## Findings (B9 §3)

The user selects the findings. Each needs a written reason and a passage reference. The five dimensions are recorded separately and never combined.

| Dimension | Findings |
|---|---|
| Reading of the manuscript | Supported · plausible ambiguity · contradicted by text · insufficient material |
| Objection | Substantiated · partly substantiated · reasoned disagreement · unsupported as stated · unresolved |
| Consequence | Central conclusion · bounded claim · explanation · presentation · unclear |
| Remedy | Necessary for the retained claim · one of several options · disproportionate · unrelated · unresolved |
| Response | Resolved · partly resolved · rebutted with reasons · still open · no response yet |

B9 §3: "It cannot infer substantive validity from tone, confidence, reviewer agreement or the editorial decision." No check reads tone, and none counts agreement between reports as support (K2). The interface repeats B9's sentence: "A hostile tone does not invalidate an argument, and a courteous report can still be mistaken."

## Automatic consistency checks

These flag missing or incompatible entries. **No check selects a finding.**

| Id | Condition | Source |
|---|---|---|
| O0 | No claim attached | B9 opening (unit of analysis) |
| O1 | Marked compound, not split | B9 §2 |
| O2 | No passage, and a reading other than *insufficient material* | B9 §3 ("If a passage is missing, request it and leave the reading unresolved"); IC9-7 |
| O3 / O3i | Universal reading of a claim the passage limits: request context / *supported* reading incompatible | B9 §6 test 1; §2 *Textual accuracy* |
| O4 / O4i | Empirical remedy for a conceptual claim without a named premise: ask / a remedy finding other than *unresolved* is incompatible | B9 §6 test 2; §2 *Method fit* |
| O5 / O6 | A finding without a reason / without a passage reference | B9 §3 |
| O7 | Objection (partly) substantiated while the reading is *contradicted by text* | IC9-8 |
| O8 | Objection substantiated with no grounds recorded | B9 §2 *Grounds*; IC9-8 |
| O11 | A finding's inputs changed after it was made | B9 *Delivery* |
| V1 | Disputed wording appears in a location not shown as changed | B9 §4 ("A promise in a response letter cannot close a case when the disputed wording remains"); §6 test 5 |
| V2 | Response marked *resolved* while V1 applies | B9 §4 |
| V3 | A revision is claimed but not verified | B9 §7 ("Never claim a revision has been made until the user verifies it"); IC9-9 |
| K1 | Expand and shorten requested for the same section | B9 §6 test 3; IC9-5 |
| K2 | A shared issue raised in more than one report: "Repetition supplies no independent grounds" | B9 §6 test 4 |
| K3 | A recommendation without a rationale | B9 §4 ("Flag a missing rationale for editorial consideration") |
| K4 | A recommendation linked to no remaining objection | B9 §4 ("Ask which remaining objection supports the recommendation"); IC9-10 |

**Never done** (B9 §4): averaging reviewer votes, rating reviewers, recommending acceptance or rejection. Recommendations are shown side by side.

## Versions (B9 §4)

- **What is compared.** Each objection is evaluated against the version the reviewer saw (*version* field). The revised abstract, main text, tables and conclusion are then checked one by one: whether the disputed wording appears there, and whether it changed.
- **Exception for rebuttal.** Where the response is *rebutted with reasons*, unchanged wording does not reopen the issue. M9 §5: if the authors supply adequate evidence, "the editor should withdraw the objection. In that case revision is inapplicable." (IC9-11)
- **Preserving the earlier judgement.** The earlier judgement is preserved: the reading, objection, consequence and remedy findings stay as recorded. Only the response finding refers to the revision.

## Demonstration case (B9 §5; M9 §§1, 3–5)

| Example | Source | Expected |
|---|---|---|
| Demonstration | B9 §5; M9 §1 | Review split into two objections. "The causal claim is unsupported" (rival explanation). "Interview every committee member" (remedy needing separate justification, *one of several options*). Reply: "We now acknowledge the change in recording practice." The abstract is unchanged, so V1 keeps it open |
| Resolved by narrowing | B9 §5 | Revised wording "Fewer objections appeared in the minutes after the reform." Changed in every location and verified, so no V checks. The remaining uncertainty records that "the causal question remains unanswered" |
| Methods only | M9 §4 | Reply: "We agree that registration and speech can vary independently. We have clarified the distinction in the methods." Methods changed, abstract unchanged, so V1 keeps it open. *What would resolve* quotes the editor's request in M9 §4 |
| Objection withdrawn | M9 §5 | Rebutted with evidence, so unchanged wording does not reopen the issue |

- **Invented details.** Version labels, report labels and verification locations are invented for practice and marked *[invented label]* or *[practice case]*.
- **Whose findings these are.** The findings recorded in the demonstrations are the brief's own judgements, cited. They show what a user would record; the software did not produce them.

## Acceptance tests (B9 §6)

| Test | Expected | Where checked |
|---|---|---|
| 1. Universal claim the passage limits to one sample | Flag the mismatch; request full context | `tests/peerreview.test.mjs`; example Test 1 |
| 2. Survey requested for a conceptual distinction | Ask which empirical premise; keep unresolved | same; Test 2 |
| 3. Expansion and shortening on different sections | Preserve both; no conflict flag | same; Test 3 |
| 4. Two reviewers repeat the same unsupported assertion | Store both and one shared issue; repetition supplies no independent grounds | same; Test 4 |
| 5. Correction only in the discussion | Keep the disputed abstract open | same; Test 5; browser check |
| 6. Author-response export | No confidential notes or reviewer identifiers, including metadata | same; browser check of the downloaded file |

## Reports and transfers (B9 §7)

- **Evidence matrix.** One row per objection, with these columns: location, strongest reading, grounds, findings, proposed action, revised wording, verification, remaining uncertainty.
- **Author mode.** Response matrix with agreement, partial agreement, reasoned rebuttal and request for clarification. A revision is described as "claimed, not verified" until verified.
- **Reviewer mode.** Unsupported criticisms and the smallest adequate remedy.
- **Editor mode.** Remaining decision-relevant issues, with recommendations and rationales side by side.
- **Attribution.** All judgements are labelled as the user's. Report sections are tagged as source material, user judgement, automatic check or open question.
- **Transfers.** An objection can be marked for transfer to Module 04 (disputed inference), Module 03 (authorship question) or Module 08 (priority dispute).
  - Each transfer carries only claim, passage, location, objection wording and grounds.
  - Confidential notes are included only if the user ticks the option in the preview; it is off by default.
  - **Module 03 reads the authorship-question file** (METHODOLOGY-03.md, *Transfer from Module 09*). Modules 04 and 08 cannot yet read these files.

## Implementation choices

**The author approved IC9-1 to IC9-18 on 17 December 2026.**

- **IC9-1** The mode is fixed per workspace. *Change workspace* starts a new, empty workspace. Saved copies are kept per mode.
- **IC9-2** *Clear session* deletes the saved copies of all three modes as well as the open workspace.
- **IC9-3** Claim kind (empirical, conceptual, mixed) and remedy kind (empirical, conceptual or argumentative, presentation) are recorded by the user. O4 fires only for a conceptual claim with an empirical remedy.
- **IC9-4** Test 1 is detected from two user answers: does the objection read the claim as universal, and does the passage limit it? The software does not parse the text.
- **IC9-5** Sections are compared by their names, ignoring case and surrounding spaces. Requests on differently named sections never conflict.
- **IC9-6** Shared issues are formed by linking an objection to another ("same issue as"), grouped transitively. K2 fires only when the group spans more than one report label.
- **IC9-7** A missing passage is an open question. Choosing any reading other than *insufficient material* without one is flagged as incompatible.
- **IC9-8** O7 and O8 are consistency checks added by the developer; B9 asks for incompatible entries to be flagged but does not list them.
- **IC9-9** A revision counts as claimed when revised wording is entered, a location is marked *changed*, or the response is *resolved* or *partly resolved*. Agreement in the letter alone is not a revision.
- **IC9-10** Recommendation categories (accept, minor, major, reject, other) are a common editorial set, not taken from B9.
- **IC9-11** A response *rebutted with reasons* suspends V1 and V2, following M9 §5.
- **IC9-12** A split comment is not counted as a separate open issue; its parts are.
- **IC9-13** Findings are stamped with their inputs when their value or reason is set. *Confirm finding* re-stamps them after review.
- **IC9-14** The author-facing export includes the response status (*resolved*, *still open* …) but not the reasons for findings, the report labels, confidential notes, the session title or the version history.
- **IC9-15** Confidential notes are hidden in the printed report and never appear in the report view.
- **IC9-16** Locations checked for revision are abstract, main text, tables and conclusion, as listed in B9 §4. The discussion counts as main text.
- **IC9-17** Report labels are kept in the user's own export and in the editor's report, and excluded from author-facing files.
- **IC9-18** No score, count-based verdict or ranking is computed anywhere.
