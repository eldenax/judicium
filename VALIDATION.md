# Validation

**Status of Modules 04, 05, 06 and 07: functional research prototype — empirical validation pending. Modules 08 and 09: conceptual prototype (label kept by the author's decision of 17 December 2026). Modules 01, 02 and 03: conceptual prototype.**

This document separates what has been checked from what has not.

## What has been checked

| Check | What it shows | What it does not show |
|---|---|---|
| Automated tests of the decision rules (`npm test`) | The software applies the rules in METHODOLOGY.md as written, and each example produces the classification it is meant to illustrate. | That the rules are the right operationalisation of the principle. |
| Source mapping (METHODOLOGY.md) | Each question, rule and classification can be traced to the manuscript, to the development instructions or to a listed implementation choice. | That the author agrees with each implementation choice. This review is pending. |
| Browser checks (headless Chromium, desktop and phone widths) | The interface loads, classifies, saves, exports, prints and switches language without errors or network requests. | Usability for real users, or accessibility with assistive technology. Only basic structural accessibility (labels, landmarks, keyboard-operable tabs, focus styles) was built in and checked by inspection. |

## What has not been checked

- Whether using the checker leads to better decisions, better reasons or more effective correction than existing practice.
- Whether different users classify the same case the same way (inter-rater reliability).
- Whether users understand the classifications as intended.
- Whether the Norwegian interface is accurate throughout. The author has reviewed and approved proposed corrections for Modules 04 to 09 (CHANGELOG.md); the remaining Norwegian text has not been reviewed line by line, and the Norwegian texts written for Module 02 have not been reviewed.
- Accessibility with screen readers and other assistive technology.

## How validity could be studied

The manuscript itself states what would count as evidence of added value (§9). A design consistent with it:

1. **Comparative study.** Two groups receive the same evidence, training and authority to review. One follows a mature assurance-and-reviewability process. The other follows the same process with the checker used at cross-team handoffs. Cases include changes in legal purpose with no technical change, valid reuse within a documented scope, and challenges to the adequacy of the evaluation criterion (§9).
2. **Outcomes.** Independent reviewers judge whether participants recognised unsupported extensions, avoided unnecessary escalation, and recorded reasons that matched the available evidence. Decision time and the affected person's ability to obtain correction are also measured (§9).
3. **Interpretation.** If the checker adds paperwork without improving those outcomes, its practical case fails. If both groups perform equally well, it describes a responsibility already discharged elsewhere rather than offering a distinct advance (§9).
4. **Instrument-level studies** that come before the comparative study: inter-rater agreement on the seven classifications for a fixed case set, and think-aloud sessions to find questions that users misread.

No such study has been conducted. The status label will change only when one has been.

## Module 05

Checked in the same way as Module 04: automated tests of every rule (`tests/answerability.test.mjs`), including tests that strength in other conditions never makes up for an impaired or displaced one, that proxies never change a classification, that the cognitive route is deferred until a bearer is constituted, and that it reports *possible* inaccessibility only when every route is closed; a source mapping (METHODOLOGY-05.md); and browser checks at desktop and phone widths, including import of a Module 04 record.

Not checked: whether auditors using it reach the same classification for the same institution; whether its results agree with expert judgments of answerability; whether it helps identify non-constitution that existing audits miss. The article itself names the evidence that matters: organisational evidence about the practices through which reasons are taken up, not outcome measures (§3). A first study could have independent auditors apply the audit to documented cases, such as the Dutch childcare-benefits case, using the parliamentary documents and the Dutch Data Protection Authority report the article cites, and compare their classifications and reasons.

## Module 06

Checked: automated tests (`tests/indicator.test.mjs`) of every rule, including the three acceptance tests in the author's brief, the three cases of manuscript §6 and the three-account calculation of §4.4 (equal predictions, near equality with LR = 1.0125, missing evidence); that equality is never inferred from rounded or missing values; that self-confirmation requires all three conditions; that recursive reinforcement alone never establishes self-confirmation; and that findings are never aggregated. Browser checks covered the calculator, live findings, several rivals, imports from Modules 04 and 05, both languages, the report and PDF output, with no errors or network requests.

Not checked: whether reviewers using the compass agree on findings for the same case; whether their likelihood estimates are calibrated; whether the compass helps institutions notice overstatement or self-confirmation that existing indicator reviews miss. The manuscript has its own empirical research agenda, which a validation study should follow set out in §8.3 of the manuscript.

## Module 07

Checked: automated tests (`tests/formation.test.mjs`) of every rule, including that the four core conditions never compensate for one another; that latent formation is distinguished from formation that is not enacted; that practical ownership is distinguished from reflective appropriation; that one autonomy deficiency is reported without being offset by the others and that developmental dependence is never a deficiency; that formation can be supported, enacted and owned while autonomy is compromised; that restricted information never establishes manipulation without recorded evidence of intention; that structural curvature requires all four conditions and produces no value; that formation is recognised alongside declining performance and improved performance alongside weakened capacities; that lower unassisted performance is not counted as deterioration; that the longitudinal view makes no causal claim; and that the history-lesson examples give the results the manuscript describes. Browser checks covered all six examples, live classification, the compass, the curvature diagram, the longitudinal table, both modes, adding and deleting assessments, deleting all stored records, imports from Modules 04, 05 and 06, both languages, the report and PDF output, at desktop and phone widths, with no errors or network requests.

Not checked: whether users in individual and educator mode reach the same findings for the same change; whether the diagnostic questions elicit the evidence the conditions require; whether findings agree with expert judgements of formation; whether repeated use over time is feasible. A first study could have educators and learners independently assess the same documented changes (for instance, coursework from several points in a course) and compare their findings and reasons, and could use think-aloud sessions to find questions that are misread. The manuscript itself proposes no validation design; it notes that a teacher who suspected a lasting change would need evidence from new cases over time (§7).

## Module 01

Checked: automated tests (`tests/claimbuilder.test.mjs`) of every check, the status rules of the claim–source map, counts and priority, the transfer from Module 08, and that the laid-out argument contains no word the user did not enter apart from labels, numbering and the skills' markers. Browser checks of both languages, the example, a transfer import and the report.

Not checked: whether the worksheet helps users state sharper theses or find unsupported claims; whether two users mapping the same text assign the same types and statuses. A first study could compare claim–source maps of the same manuscript made with and without the worksheet.

## Module 02

Checked: automated tests (`tests/aiusecompass.test.mjs`) that read the published texts (`docs/sources/ai-use-compass-texts.md`) and confirm that every log and declaration sentence, in English, Norwegian and Swedish and in every format, matches them word for word; that the quadrants, reflection lenses and warnings match; that each published norm converts to the level containing it; that no level, norm or generated sentence contains a number; the warning and nudge conditions; the open questions; and an export–import round trip. Browser checks of both languages, both examples and the report.

Not checked: whether users place the same use at the same level; whether named levels lead to different placements than the published sliders; whether the log and declaration are accepted by journals. A first study could ask users to place the same described uses with both versions and compare.

## Module 03

Checked: automated tests (`tests/editorcompass.test.mjs`) of every check (W1, W2, S1, C1, C2, D1–D8, A1), the open questions, the absence of any total or combined rating of the capacities, the example, the transfer from Module 09 and an export–import round trip. Browser checks of both languages, the example, a change of decision, a two-item transfer import and the report.

Not checked: whether editors using the worksheet state stopping conditions that authors can act on; whether two editors reading the same exchange record the same capacities as evident. A first study could give several editors the same invented exchange and compare their records and letters.

## Module 08

Checked: automated tests (`tests/genealogy.test.mjs`) of every check, including the five acceptance tests in the author's brief; browser checks of both languages, a JSON round trip, a malformed import, stale marking, print layout and offline use. Details are in [docs/TESTLOG-08-09.md](docs/TESTLOG-08-09.md).

Not checked: whether researchers who use the module reach better-founded decisions to retain, reformulate, divide or retire a question; whether two users tracing the same question record the same relationships; whether the relationship types and their evidence requirements are understood as intended. No study has been designed yet. [CHECK] whether the Elden Frame protocol notes name evaluation criteria.

## Module 09

Checked: automated tests (`tests/peerreview.test.mjs`) of every check, including the six acceptance tests in the author's brief and the demonstration case; browser checks of the three modes, both languages, a JSON round trip, a malformed import, the author-facing export, print layout and offline use (docs/TESTLOG-08-09.md).

Not checked: the diagnostic accuracy of the classifications, which the brief itself says the manuscript does not establish; whether authors, reviewers and editors using the module reach the same findings for the same objection; whether it helps distinguish substantiated objections from unsupported ones better than an ordinary second reading. A study would need anonymised or invented review cases, since real confidential reviews cannot be used without the journals' consent.
