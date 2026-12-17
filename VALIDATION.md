# Validation

**Status of Modules 04, 05 and 06: functional research prototype — empirical validation pending.**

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
- Whether the Norwegian interface is accurate (it awaits the author's review).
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

Checked: automated tests (`tests/indicator.test.mjs`) of every rule, including the three acceptance tests in the author's brief (equal predictions, near equality with LR = 1.0125, missing evidence); that equality is never inferred from rounded or missing values; that self-confirmation requires all three conditions; that recursive reinforcement alone never establishes self-confirmation; and that findings are never aggregated. Browser checks covered the calculator, live findings, several rivals, imports from Modules 04 and 05, both languages, the report and PDF output, with no errors or network requests.

Not checked: whether reviewers using the compass agree on findings for the same case; whether their likelihood estimates are calibrated; whether the compass helps institutions notice overstatement or self-confirmation that existing indicator reviews miss. The manuscript has its own empirical research agenda, which a validation study should follow once the manuscript text is available [SOURCE NEEDED: manuscript section].
