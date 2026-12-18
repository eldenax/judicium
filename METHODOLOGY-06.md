# Methodology · Module 06 · Indicator Integrity Compass

This document maps every question, rule and finding in Module 06 to its source, and lists the software's own assumptions separately (IC6-1 to IC6-19).

Source codes used below:

- **M** — Elden, Å. (2026). *When environmental targets are met: What success tells us about sustainability indicators*. Research manuscript, revision 5 (23 pages). NLA University College. Supplied as `Elden_Indicator_Integrity_Full_Manuscript_Rev5.pdf` on 17 December 2026. The theory is in §4.1–§4.4, §5, §7 and §8; §6 holds three hypothetical cases.
- **B** — *JUDICIUM / Module 06 software specification: Indicator Integrity Compass. Development brief* (3 pages), supplied by the author on 17 December 2026 under the file name `Sustainability_Indicators_Rev5.docx`.
- **I** — the author's development instructions for Module 06 in the conversation of 17 December 2026.
- **IC6-n** — an implementation choice, listed at the end.

## Status of the sources

The developer first received the brief (B) under the manuscript's file name, twice. The full manuscript (M) arrived later the same day as a 23-page PDF, and the references below have been checked against it.

**Page table.** The instructions give §4.1 pp. 7–8; §4.2 p. 8; §4.3 p. 9; §4.4 pp. 9–10; §5 pp. 11–13; §6.1 pp. 13–14; §6.2 pp. 14–15; §6.3 pp. 15–16; §6.4 p. 16; §7 pp. 16–18; §8 pp. 18–20. Checked against the page footers of the PDF, every range is correct except one: **§8 runs pp. 18–21**, because the last sentence of §8.3 falls on p. 21. §9 is on p. 21.

**What the check confirmed.**

- The principle (§4.2, p. 8) matches B and I word for word.
- Both calculations are confirmed:
  - Table 1 (§4.3, p. 9): 600/400 and 120/400 child-minutes, tolerance 50.
  - LR = 1.0125 against a claimed doubling (§4.4, p. 10).
- The three conditions of self-confirmation are confirmed (§4.4, p. 10).
- The three credibility criteria for a rival are confirmed (§7.2, p. 17): a defensible basis, application to the options, and the ability to alter the choice by more than the tolerance.
- The factors for proportionate review are confirmed (§8.1, pp. 18–19): consequences of error, difficulty of reversal and cost of learning, plus naming the accepted uncertainty, who bears the risk and what would prompt fresh inquiry.

**What the check corrected.**

- **The §4.3 example.** It had been built from B's acceptance test, and the developer's reading of it was wrong. It treated the indicator as a pedestrian screening rule. In M the indicator is canopy, and screening is the eligibility condition that made canopy informative (§1, p. 1). The example has been rebuilt from M.
- **Added:** the third account H₃ of §4.4 (poor tree survival; priors 0.40/0.10/0.50, likelihoods 0.90/0.90/0.10). It shows confidence in the indicator rising, from 0.40 to 0.72, while the odds of H₁ against H₂ stay at four to one.
- **Added:** the near-equality example now carries the prior of 0.581 and the 7/12 decision threshold from §4.4 (p. 10).

**Points for the author's decision (both decided):**

1. **Recursion signs. Decided 17 December 2026: the narrower condition applies.** The six signs of Stage 8 come from B and I, not M. M's recursive form is narrower. It needs three things:
   - the decision also determines what the institution will subsequently be able to observe (§4.4, p. 10);
   - a comparison showing that a specified feature of the arrangement reduced the opportunity for correction (§5.3, p. 13);
   - evidence that the resulting record influenced renewal (§5.3, p. 13).

   Rule S2 now requires all three, each recorded as supported. The six signs are kept as observations, and on their own they never upgrade a finding (rule S2s). Before this decision, any sign recorded *yes* upgraded established self-confirmation to *recursive*.
2. **Value of information (§7.3, pp. 17–18). Decided 17 December 2026: added as an optional calculator in Stage 9.** See "Value of information" below. The bound argument of §4.3 (a lower bound of sixty passages suffices) is still recorded in words only and is not computed.

## Where B and I differ

1. **Module notice. Decided: the I version is kept** (the author's forwarded instructions of 17 December 2026 say to retain it in the app and in exported reports). I says to "include the following statement": *"The Indicator Integrity Compass is a research-based analytical prototype grounded in the Principle of Indicator Non-Self-Validation. Its assessments depend on the information and assumptions supplied by users. … Its diagnostic implementation remains subject to empirical validation."* B gives a shorter version: *"The Indicator Integrity Compass is a research prototype. Findings depend on the information and judgements supplied by users. … Its diagnostic implementation awaits empirical validation."* The software uses the wording from I, alongside the suite's integrity statement.
2. **Self-confirmation conditions.** I describes them as assessments; B says to record each as *supported*, *contradicted* or *unresolved*, with reasons. The software follows B.
3. **Exchange.** I asks for structured exchange with Modules 04 and 05. B specifies what is exchanged: claims and evidence with 04, decision ownership with 05. The software follows B.
4. **Unit.** B says to create a separate record for each proposed use. The software makes each proposed use a separate item, and a record file can hold several (IC6-1).

## The principle (M §4.2, p. 8; B; I)

> Success under an indicator gives no additional support to its proposed use over a credible rival account that predicts the success equally well under the conditions in which it was achieved.

Shown verbatim in English. The Norwegian interface shows a working translation and states that the English wording governs.

**Scope (I §11; B).** The restriction applies to the comparison between two accounts. The same achievement may be genuine evidence of achievement and may count against a third explanation (B). The software never generalises the principle into a claim that successful indicators cannot support their own adequacy: it shows *Discriminatory support* whenever the comparison favours H₁, and the Method tab says what the principle does not claim.

## The comparison (M §4.2–§4.4; B; I)

E is the recorded achievement, D the original design, H₁ the account supporting the proposed use, H₂ a credible rival that could change the decision. For positive priors and likelihoods:

posterior odds (H₁ : H₂ | E, D) = prior odds (H₁ : H₂ | D) × P(E | H₁, D) / P(E | H₂, D)

Implemented in `I.compare` in `classify.js`.

- Numbers are optional, and the software never supplies them (I; B). Missing or invalid estimates give *Indeterminate* (rule C7n).
- Equality is decided on the values entered, never on the rounded display (B, "Never infer equality from missing values or rounded displays"; IC6-6).
- Priors are optional. Posterior odds are shown only when both prior weights are given (IC6-7). The interface reminds the user to count information from the design only once (B).
- A reasoned qualitative comparison is accepted (B, stage 6). Without reasons, it is *Indeterminate* (rule C6; B, "Missing evidence").

## Stages

| Stage | Questions | Source |
|---|---|---|
| 1 · Define the indicator | Measure, calculation, objective, success criterion, who set it | I §4; B |
| 2 · Establish the achievement | Result, target, whether met, evidence, conditions (D), independent assessment of the outcome and its finding | I §4; B |
| 3 · Identify the proposed inference | Eight inferences, multiple selection; H₁; where stated; claimed strength and optional factor | I §4; B. Claimed strength: IC6-9 |
| 4 · Examine enabling conditions | Eight conditions; whether each remains; why the measure stays useful | I §4; B |
| 5 · Specify credible rivals | Account, basis, relevance, potential to change the decision, tolerance; several rivals | I §4; B |
| 6 · Compare the evidence | Numeric or qualitative comparison; plausible range; priors; separating observation; whether collected; excluded evidence; full record | I §4, §6; B |
| 7 · Trace the decision | Owner, decision, passage, role; attribution per rival; equivalence from Stage 6; uptake | M §4.4 (p. 10); B |
| 8 · Recursive reinforcement | Recursive form: three conditions, each supported / contradicted / unresolved, with a note. Six signs, recorded as observations; information lost | Signs: B, I §4. Recursive form: M §4.4 (p. 10), §5.3 (p. 13) |
| 9 · Proportionate review | Consequences, reversibility, cost, risk, independent check, reviewer, trigger; proceeding under acknowledged uncertainty | M §8.1 (pp. 18–19); I §4; B "Safeguards" |

## Findings

Every rival gets three findings, which are kept apart and never combined (B, "Do not combine them into an integrity score"; I §5).

| Dimension | Findings | Source |
|---|---|---|
| Comparative evidence | Discriminatory support (with the user's stated strength) · Evidential equivalence · Rival account favoured · Indeterminate | I §3, §5; B |
| Claimed support | Supported throughout the plausible range · Supported at the point estimate only · Claim within the evidence · Compatible with some plausible assumptions only · Evidential overstatement · Unresolved · Not assessed | I §5, §6; B; IC6-19 |
| Institutional self-confirmation | Institutional self-confirmation · Recursive self-confirmation · Not established · Unresolved · Not assessed | M §4.4 (p. 10); recursive form: M §4.4 (p. 10), §5.3 (p. 13), as decided by the author |

The seven classifications proposed in I §5 all appear. *Indeterminate* is used for the evidence dimension; the other two dimensions use *Unresolved* and *Not assessed* for their open states (IC6-12). I §3 also asks the software to distinguish *weak discriminatory evidence*. This appears as *Discriminatory support · slight*, from the user's own judgement of strength, because no source gives a numerical cut-off between weak and strong support (IC6-8).

## Decision rules

### Rival credibility (M §7.2, p. 17; B, stage 5; I §4, stage 5)

A rival is *credible* when it has an account, a basis, applies to the decision (yes) and could change it beyond the tolerance (yes). If either of the last two is *no*, it is *not decision-relevant as recorded* (rule C0n). Otherwise its credibility is unresolved (rule C0). Comparisons are made only with credible rivals.

### Comparative evidence

| Rule | Condition | Finding | Source |
|---|---|---|---|
| C2n / C2q | Estimates equal / judged equal with reasons | Evidential equivalence | M §4.2; B |
| C3n / C3q | LR > 1 / H₁ judged stronger | Discriminatory support | I §3 |
| C4n / C4q | LR < 1 / rival judged stronger | Rival account favoured | I §3 |
| C5 | Plausible range puts LR on both sides of one | Annotation: direction not robust | B, near equality ("check whether plausible variation reverses the result"); IC6-5 |
| C5s | Direction holds across the range | Annotation | IC6-5 |
| C6 | Qualitative comparison without reasons | Indeterminate | B, missing evidence |
| C7 / C7n / C7q | No comparison, missing estimates, no qualitative choice | Indeterminate | B; I §3 |
| C9 / C9f | Informative evidence excluded / full record not considered | Annotation | I §4 stage 6; B stage 6 |

A note after slight support says that a small update can legitimately change a close decision (I §6; B, citing §4.4). After equivalence, the software asks for an observation that could separate the accounts, and flags one that was named but not collected (B, §4.3 acceptance test).

### Claimed support (I §6; B)

| Rule | Condition | Finding |
|---|---|---|
| O0 | No claim recorded | Not assessed |
| O7 | The institution claims no gain | Claim within the evidence |
| O5 | Comparison indeterminate | Unresolved |
| O1 / O2 | No plausible range: a claimed factor (for example 2 for "doubled") exceeds / does not exceed the LR | Overstatement / within |
| O1r | With a plausible range: the claimed factor exceeds its upper end | Overstatement (IC6-19) |
| O2c | With a range: above the point estimate, not above the upper end | Compatible with some plausible assumptions only (IC6-19) |
| O2p | With a range: not above the point estimate, above the lower end | Supported at the point estimate only (IC6-19) |
| O2r | With a range: not above the lower end | Supported throughout the plausible range (IC6-19) |
| O3 | Claimed strength exceeds the supported strength (equivalence supports no gain; rival favoured supports less than none) | Overstatement |
| O3f | A claimed increase where the qualitative comparison supports no gain for H₁ | Overstatement |
| O4 / O4f | Strength of a favourable comparison not stated, or a factor against a qualitative comparison | Unresolved |
| O6 | Otherwise | Claim within the evidence |

The ordering *none < slight < substantial < decisive* is an implementation choice (IC6-9).

### Institutional self-confirmation (M §4.4, p. 10)

The three conditions are recorded for each rival:

- **Attribution**: recorded by the user for each rival.
- **Equivalence**: taken from the Stage 6 comparison. Equivalence gives *supported*, any other definite result gives *contradicted*, and indeterminate gives *unresolved* (IC6-10). B: "Mere compatibility is insufficient", so the qualitative option reads "predicted equally well … (not merely compatible with both)".
- **Uptake**: recorded once for the decision under review.

| Rule | Condition | Finding |
|---|---|---|
| S0 | Rival not credible | Not assessed |
| S3 | Any condition contradicted | Not established |
| S4 | Otherwise, any condition unresolved | Unresolved |
| S1 | All three supported | Institutional self-confirmation |
| S2 | S1, and all three conditions of the recursive form supported | Recursive self-confirmation (M §4.4, p. 10; §5.3, p. 13; author's decision, point 1 above) |
| S2n | S1, and any condition of the recursive form contradicted | Stays *institutional self-confirmation* (same sources) |
| S2u | S1, and no condition contradicted but not all supported | Stays *institutional self-confirmation*; each open condition becomes an open question (same sources) |
| S2s | Signs of reinforcement recorded *yes* where S2 does not apply | Reported; the signs do not by themselves establish the recursive form (M §5.3, p. 13) |

This keeps the distinction I §6 requires. With LR = 1.0125, equivalence is contradicted, so the strict diagnosis does not apply, while a claimed doubling is still reported as an overstatement.

### Rules about the proposed use as a whole

| Rule | Condition | Source |
|---|---|---|
| U1 | No credible rival: comparative support stays unresolved, and this does not establish adequacy | I §4 stage 5; B stage 5 |
| U2 | Decision proceeds under acknowledged uncertainty: recorded separately from any claim of validation | B, "Safeguards" |
| R1 | Reinforcement recorded without established self-confirmation: it cannot establish the institution's reasoning | B, citing M §7.2 |

The notes say when the target was not met, when the outcome was not independently assessed, when only achievement (not reliance) is claimed, and which enabling conditions will not remain (I §4, §11; B).

## Demonstrations

Examples are written from M. Fields that M leaves open stay open. Where the example adds a reading, it is marked in the record itself.

| Example | Source in M | Mechanism | Expected findings |
|---|---|---|---|
| Equal predictions | §1 (p. 1), §4.3–§4.4 (pp. 9–10), §8.2 (p. 19) | Eligibility rule; route use of a path outside the programme | H₂: evidential equivalence (LR = 1; odds stay 4 : 1); claimed gain overstated. H₃: discriminatory support (LR = 9) |
| Near equality | §4.4 (p. 10) | Small likelihood difference, close decision | Support · slight; claimed doubling is an overstatement; self-confirmation not established |
| Protected areas | §6.1 (pp. 13–14) | **Selection**: removal of the eligibility restriction | Equivalence; self-confirmation unresolved (attribution and uptake are not stated in M) |
| Phosphorus | §6.2 (pp. 14–15) | **Timing**: monitoring ended before predictions diverge | H₂ (internal loading): equivalence. H₃ (external offset): support; this is M's counterexample to an overly broad principle |
| Urban canopy | §6.3 (pp. 15–16) | **Aggregation**: 680 against 520 child-minutes with identical totals | Equivalence; the council cites the totals and ends mapping, so institutional self-confirmation |
| Six illustrative extensions | Named in B and I; texts written for the software; unvalidated | — | Indeterminate |

Readings added by the developer, **confirmed by the author on 17 December 2026**:

- The claimed strength *slight* in the equal-predictions, protected-areas and urban-canopy examples. M reports that each authority cites the success; it does not grade the claim.
- *Substantial* for H₃ in §4.4.
- That the external-offset model of §6.2 would change the decision.

## Value of information (M §7.3, pp. 17–18)

An optional calculator in Stage 9 helps the user judge proportionate review. **It never enters a finding.** A test checks that the classification is the same with and without it.

| Quantity | Calculation | M §7.3 |
|---|---|---|
| Expected value of each action | p·v(state 1) + (1−p)·v(state 2) | "Funding A yields an expected 552 child-minutes … compared with 400 for B" (p. 17) |
| Expected value of perfect information | p·max(A₁, B₁) + (1−p)·max(A₂, B₂) − the better expected value | "yielding 580 on average … therefore 28 child-minutes per day" (p. 17) |
| Probability of each result of an imperfect check | from p and the check's accuracy in each state | "A low count occurs with probability 0.18" (p. 18) |
| Choice after each result | expected values under the updated probability | "After a low count, A therefore offers an expected 360 … the council switches to B, gaining 40" (p. 18) |
| Expected value of this evidence | Σ over results of P(result) × best expected value after it, minus the better expected value now | "only 0.18 × 40, or 7.2 child-minutes per day" (p. 18) |
| Comparison with cost | cost against the value of the evidence (or of perfect information if no accuracy is given) | "If paying for the count would displace work providing ten child-minutes … should forgo this count" (p. 18) |

Four cautions from §7.3 (p. 18) are always shown beside the result:
- forgoing the evidence leaves it where it was;
- a binding limit on loss could require a different choice;
- one decision's value cannot settle a monitoring budget;
- the question may not arise where the objective is defined in the indicator's units.

The §4.3 example carries the §7.3 figures, and the tests reproduce 552, 580, 28, 0.18, 360, 40 and 7.2.

## Exchange with Modules 04 and 05 (B; I §8)

| From | Field | Into |
|---|---|---|
| 04 | Transition title | Use title |
| 04 | Original claim, its evidence, its conditions | Result obtained, evidence, conditions (D) |
| 04 | Subsequent claim | Where the inference is stated |
| 04 | Subsequent decision; named owner, else subsequent owner | What was decided; decision owner |
| 05 | Audit title; class of decisions; bearer | Use title; what was decided; decision owner |

The other module's classification is recomputed and shown for reference, but never enters a Module 06 rule. An imported use starts as *Indeterminate*.

## Implementation choices

**The author approved IC6-1 to IC6-16 on 17 December 2026.** The approval covers IC6-1 to IC6-16 as listed here. IC6-17 and IC6-18 were added later and approved by the author on 17 December 2026. The two points under "Points for the author's decision" and the readings in the examples were decided separately, also on 17 December 2026. IC6-19 was added and approved by the author on 18 December 2026.

- **IC6-1** Unit: one proposed use per item; several items per record file.
- **IC6-2** Rival credibility requires all three criteria in B; an explicit *no* to relevance or decision impact makes the rival not decision-relevant.
- **IC6-3** The user chooses the comparison mode (numeric or qualitative) for each rival, so the two cannot conflict.
- **IC6-4** Probabilities must be greater than 0 and at most 1. A decimal comma is accepted.
- **IC6-5** The plausible range is optional, needs all four bounds, and must contain the point estimates. LR bounds are low/high and high/low.
- **IC6-6** Displayed values are rounded to six significant figures; classification uses the values entered.
- **IC6-7** Prior odds are entered as two relative weights; posterior odds are shown only when both are given.
- **IC6-8** The strength of support (slight or substantial) is the user's judgement; the software sets no numerical threshold.
- **IC6-9** Claimed strength uses the ordered scale none < slight < substantial < decisive, plus an optional claimed odds factor.
- **IC6-10** Evidential equivalence in Stage 7 is derived from Stage 6, not entered twice.
- **IC6-11** Attribution is recorded per rival; uptake once per decision.
- **IC6-12** *Unresolved* and *Not assessed* are used as open states for the claim and institutional dimensions.
- **IC6-13** Recursive reinforcement upgrades a finding only where self-confirmation is already established; otherwise rule R1 applies.
- **IC6-17** (added after the author's decision of 17 December 2026; approved by the author the same day) The three conditions of the recursive form are recorded once per proposed use, each as supported, contradicted or unresolved. §5.3 speaks of "a specified feature of deployment" in the context of AI. The interface says "a specified feature of the arrangement", so the condition also covers non-algorithmic arrangements. §4.4 describes the recursive form for a committee as well. The counter-evidence of §8.3 (p. 20) is shown as guidance and not computed. If the new arrangement improved access to the decisive evidence, that counts against the recursive diagnosis.
- **IC6-14** Stage 9 produces no finding. Its independent check, reviewer and trigger become open questions when an overstatement or self-confirmation is found.
- **IC6-15** Colours: *Discriminatory support* is shown with the "ok" tone, *Evidential equivalence* with "warning", *Rival favoured*, *Overstatement* and both self-confirmation findings with "serious", and open states neutral. Each carries a symbol and a label, never colour alone.
- **IC6-16** The likelihood chart shows the user's two estimates as bars, with any plausible range as a bracket. The colours are validated categorical slots, labelled H₁ and H₂, with values printed beside them.

No integrity score, total or weighting is computed anywhere. The tests check this.
- **IC6-18** (added after the author's decision of 17 December 2026; approved by the author the same day) The value-of-information calculator is limited to two actions and two states, as in §7.3.
- **IC6-19** A claimed factor is judged against the whole plausible range, not only its upper end. Until 18 December 2026 a claim was *within the evidence* whenever it did not exceed the top of the range, so a gain that is merely possible counted as supported. With a range there are now four results: supported throughout the range (claim ≤ lower end), at the point estimate only, compatible with some plausible assumptions only (above the point estimate, not above the upper end), and overstatement (above the upper end). A range-only claim, like an overstatement, asks for the review questions. Without a range the point estimate is used, as before. Added on 18 December 2026 at the author's instruction, following an external review; the rule and its wording were drafted by Claude and approved by the author the same day. The accuracy of the check is entered separately for each state, and the cost is in the same unit as the values. Ties are reported as such. The calculator is optional, is never used in a finding, and reports no threshold of its own beyond comparing cost with value.
