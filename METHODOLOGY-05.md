# Methodology · Module 05 · Institutional Answerability Audit

This document maps every question, rule and classification in Module 05 to its source. Implementation choices made during development are listed separately (IC5-1 to IC5-15). The author approved IC5-1 to IC5-14 on 17 December 2026; IC5-15 and the amendment to IC5-14 were added and approved on 18 December 2026.

Source codes used below:

- **A** — Elden, Å., & Trncik, V. (2026). *When Institutions Cannot Answer: Two Routes to AI-Mediated Unanswerability*. *Philosophies*, 11. Section and page numbers refer to the 31-page PDF supplied by the author on 17 December 2026.
- **I** — the author's development instructions for Module 05 (17 December 2026), including the seven conditions with diagnostic questions, propositions P1–P5, the two routes, the proposed classifications, the non-compensation rule and the central diagnostic question.
- **N** — the author's notes on Constitutive Answerability Theory (CAT), dated 23 November 2026, as summarised in **I**. The developer has not seen the notes themselves.
- **IC5-n** — an implementation choice, listed at the end.

## Status of the theoretical basis

The published article (**A**) is the substantive foundation of the module. It is co-authored by Åke Elden and Viktor Trncik.

Constitutive Answerability Theory is identified throughout as **a developing theoretical synthesis**, not yet established in its own manuscript. Its proposed standalone title is *The Constitution of Institutional Agency: Answerability, Epistemic Delegation, and the Limits of Algorithmic Authority*. The interface says so in the header, on the report and on the Method tab. Where the module rests on CAT rather than on the article, this document says so.

**[CHECK] Bibliographic details.** The PDF footer reads "Philosophies 2026, 11, 0" and "https://doi.org/10.3390/philosophies11060000". Both look like proof placeholders. The software cites the article as *Philosophies*, 11, with no issue, article number or DOI, until the final details are confirmed.

## Central diagnostic question (I)

> When an affected person asks the institution to justify what it has done, does an institutionally authorised and practically capable bearer exist that can understand the relevant grounds, respond to objections and revise the determination where warranted?

The question is shown verbatim at the top of the page and in every report.

**Terminology note.** The question says *understand*. The article reserves *understanding* for the human sense and uses *grasp* for the institutional bearer's capacity (A §2, p. 4, and Table 1, p. 5; definition of institutional grasp, p. 7). The interface uses *grasp* in the questions and rule texts, and keeps the question in the author's wording. The author may wish to align the two.

## Unit of analysis

An audit concerns a **decision domain**: a class of determinations made by one institution. Non-constitution is relative to a decision domain, so an institution can be answerable for some classes of decisions and not for others (A §2, Table 1, p. 5; §3, p. 10). A record can hold several audits, for example the selection stage and the entitlement stage of the same procedure (IC5-1).

The institutional route is assessed for the class of decisions. The cognitive route, which is optional, is assessed for one particular determination within it (A §4).

## Stage 1 · Decision domain

| Question | Source |
|---|---|
| Which class of decisions is being audited? (required) | A §2, p. 5; §3, p. 10 |
| Which institution makes these determinations, and under what authority? | A §2, p. 7 |
| What epistemic work does the AI system perform? | A §2, p. 7: synthesising, prioritising, ranking, evidential filtering, option-framing and recommendation |
| Who is affected, and how? | I, central question |
| Who is supposed to answer for these determinations? | A §2; I |

Only the class of decisions is used as a positive input to classification (rule A0). The named bearer and the institution's authority are recorded but never used as evidence that a bearer is constituted. This is how the software applies P1 (IC5-14). The absence of a named bearer is used in one direction only: it withholds *supported* (rule A6b, IC5-15).

## Stage 2 · Seven background conditions (A §3, pp. 8–9; I)

| Condition | Diagnostic question (I) | Sign of displacement shown (A §3, p. 9) |
|---|---|---|
| Engagement with reasons | Can the institution examine the substantive grounds of its decisions? | Officials are removed from engagement with the grounds of decision |
| Critical reflection | Can it question the assumptions underlying those grounds? | Deliberation is replaced by confirmation of outputs selected elsewhere |
| Integration of expertise | Can it integrate the knowledge of relevant participants? | Expertise is fragmented without reintegration into a judgment any bearer can own |
| Continuity | Is there continuity between inquiry and determination? | Human approval is reduced to signature, compliance checking or procedural ratification |
| Revisability | Can decisions be modified when new reasons arise? | Authorised actors lack practical power to revise, suspend or withdraw determinations |
| Uptake of contestation | Can objections affect the outcome? | Appeals merely reprocess the same inputs through the same system |
| Institutional memory | Can the institution learn from previous errors? | Institutional memory is preserved as data while the accountable history of judgment, correction and learning disappears |

The article names the conditions in §3 (p. 8) and gives the corresponding signs on p. 9. The diagnostic questions are the author's (I). Each condition is recorded as *present*, *impaired*, *displaced* or *not known* across the class of decisions (IC5-2). The article says that indicators of lost grasp admit of degrees, and that officials who occasionally defer to outputs show impaired agency, not non-constitution (p. 9).

## Stage 3 · Threshold (A §3, pp. 9–10)

| Question | Source |
|---|---|
| Is some site in the decision structure placed to weigh the grounds supplied by the system against the evidence of the case, and to decide on that basis? | A p. 10: the threshold |
| Can an authorised team reconstruct the rationale through records, evaluate its relevance, hear counterevidence and modify the decision? | A p. 10: the threshold is defeasible; grasp may be distributed rather than absent |

## Stage 4 · Proxies relied on (A §3; §6.1, pp. 19–20; I)

Generated explanations, audit trails, human sign-off, an appeal route, validation of accuracy, procedural compliance review and retrospective blame are listed as proxies. The article states that observable forms of answerability can survive the loss of its constitutive conditions, and that verifying accuracy, documentation, approval, procedural review and the availability of an explanation may not establish that a bearer has been constituted (§6.1; §6.2, p. 20). Proxies are reported, but they never change a classification (rule PX, IC5-6).

## Stage 5 · Cognitive route (optional; A §4, §5)

| Question | Source |
|---|---|
| Examine a particular determination? | A §5, sequencing rule (p. 18) |
| Describe the determination | A §4 |
| Do its grounds decompose into separately assessable contributions? | A §4, p. 12 |
| Five routes to the deciding grounds: self-derivation, a record checkable from below, task decomposition, causal or counterfactual tests, calibrated expertise | A §4, pp. 13–15 |
| Does the institution answer by defending warranted reliance? | A §5, §6.3, §8.3 |

Validation against outcomes, independent replication and a second agreeing system are **not** counted as routes to the grounds. The article says they reach reliability, not the grounds (§4, pp. 14–15). The interface tells the user to record them under warranted reliance (IC5-9).

## Decision rules

Each rule carries an id, which the interface shows next to its reason. Rule texts in both languages are in `strings.en.js` and `strings.nb.js`. The logic is in `classify.js`.

### Institutional route (Route A)

| Rule | Condition | Result | Source |
|---|---|---|---|
| A0 | No class of decisions named | Insufficient evidence for assessment | A §2 (domain-relative) |
| A1 | No site placed to weigh the grounds, **and** no authorised team can reconstruct | Institutional non-constitution indicated | A p. 10 (threshold) |
| A1c | (with A1) Lists the displaced conditions | — | A p. 9 (convergence) |
| — | (with A1) No condition recorded as displaced: a note asks the user to check the two parts against each other | — | IC5-3 |
| A2 | Threshold not established either way | Insufficient evidence for assessment | IC5-5 |
| A3 / A3d | A site is placed (A3), or grasp is distributed (A3d) | Continue | A p. 10 |
| A4 | Any condition impaired or displaced | Answerability partially supported | I (non-compensation); A p. 9 (degrees); IC5-4 |
| A5 | Any condition not known | Insufficient evidence for assessment | IC5-5 |
| A6b | All seven conditions present, but no bearer named | Conditions supported, but no bearer identified | IC5-15 |
| A6 | All seven conditions present and a bearer named | Answerability supported | I; IC5-4; IC5-15 |
| PX | Proxies listed and the result is not *supported* | Reported only; does not change the result | A §6.1; IC5-6 |

### Cognitive route (Route B), reported separately

| Rule | Condition | Result | Source |
|---|---|---|---|
| B0 | Not examined | Not assessed | IC5-7 |
| B1 / B1i | Route A is non-constitution (B1) or insufficient (B1i) | Deferred | A §5, sequencing rule (p. 18); §7 |
| B2 | No determination described | Insufficient evidence for assessment | A §4 |
| B3 | Grounds decompose | No reach concern identified | A §4, p. 12 |
| B4 | At least one route available | No reach concern identified | A §4, p. 15 |
| B5 | Grounds do not decompose and all five routes are recorded unavailable | Possible cognitive inaccessibility | A §4, p. 15: "unresolved reach, not a demonstrated failure of reach" |
| B6 | Otherwise | Insufficient evidence for assessment | IC5-5 |
| B7 / B7a | (with B5) The result is conditional on answering requiring access to the grounds rather than warranted reliance (B7); if the institution defends warranted reliance, the fork in §8.3 is stated (B7a) | Annotation only | A §5, §6.3, §8.3 |

The two routes are never combined into one verdict (IC5-11). Route B states only that inaccessibility is *possible*. It never reports a failure of reach as established.

## Classifications

The author proposed five classifications (I). The software uses them as follows:

| Proposed (I) | In the software |
|---|---|
| Answerability supported | Route A: *supported* (a bearer is named) |
| — | Route A: *noBearer*: conditions supported, but no bearer identified (IC5-15) |
| Answerability partially supported | Route A: *partial* |
| Institutional non-constitution indicated | Route A: *nonConstitution* |
| Possible cognitive inaccessibility | Route B: *possible* |
| Insufficient evidence for assessment | Route A: *insufficient*; Route B: *insufficient* |

Route B has three further states, which describe its position in the sequence rather than a finding: *not assessed*, *deferred* (no bearer constituted yet) and *no reach concern identified*. This follows from the instruction that Route B is conditional and reported separately (I) and from the sequencing rule (A §5). **The author approved these three states on 17 December 2026.**

## Reconciliations between the instructions and the article

1. **Threshold and non-compensation.** The article says that no single indicator is decisive and that convergence supports the diagnosis (p. 9), and it sets a functional threshold (p. 10). The instructions say that strength in one dimension cannot compensate for the absence of another. The software applies both. The threshold alone decides *non-constitution*. *Supported* requires all seven conditions present, and any impaired or displaced condition gives *partial* (IC5-3, IC5-4). A condition that is displaced but above the threshold therefore never yields *non-constitution*, which matches the article's distinction between impaired agency and non-constitution.
2. **Distributed grasp.** The threshold is defeasible: an authorised team that can reconstruct, evaluate, hear counterevidence and modify is enough (p. 10). The software treats this as an alternative to a single site (rule A3d).
3. **Unresolved reach.** The instructions name *Possible cognitive inaccessibility*. The article puts the burden of proof on whoever asserts failure of reach (p. 15). The software therefore gives *possible* only when the user records every route as unavailable, and *insufficient* when any is unknown.
4. **Sequencing.** The cognitive route is assessed only after a bearer has been constituted (A §5). Where Route A is non-constitution or insufficient, Route B is *deferred*, whatever the user enters.
5. **Warranted reliance.** The article leaves open whether warranted reliance can bear the justificatory burden (§6.3, §8.3). The software does not settle it. It states the condition on the result (B7) or the fork (B7a).

## Propositions P1–P5 (I, N)

The propositions come from the author's CAT notes, which the developer has not seen. The correspondences below were drafted by the developer from the article and approved by the author on 17 December 2026.

| Proposition (I) | Closest passage in A | How the software applies it |
|---|---|---|
| P1 · Formal authority is insufficient | §1, p. 2 (an institution may remain legally authorised while the answerable site is absent); §2, p. 7 (offices, mandates and outputs do not by themselves constitute the agent) | Authority and the named bearer are recorded but never used as evidence of constitution (IC5-14); human sign-off is a proxy |
| P2 · Grasp requires organised integration | §2, p. 7 (grasp is constituted through the institution's organisation of judgment); §3, p. 8 (integration of dispersed expertise) | The seven conditions; distributed grasp (A3d) |
| P3 · Technical reliability cannot substitute | §2, p. 7 (grasp is not output reliability); §4, pp. 14–15 (track record reaches reliability, not the grounds); §6.2, p. 20 | Validation is a proxy (PX); track-record methods are not routes to the grounds (IC5-9) |
| P4 · Answerability requires institutional continuity | §3, p. 8 (continuity between inquiry and determination); §8.1, pp. 24–25 (deliberative continuity; institutional memory) | Continuity and memory are conditions; neither can be compensated (IC5-4) |
| P5 · Delegation requires a defensible route to answerability | §8.3, p. 28 (limit authority where no defensible route to answerability remains) | The response shown for each result (IC5-12) |

## Responses

Each result is followed by the kind of response the article associates with it (IC5-12):

- *Non-constitution*: institutional reconstruction. The five requirements of A §8.1 (pp. 24–25): engagement with the grounds, deliberative continuity, practical authority to revise, suspend or withdraw, contestational uptake before a determination becomes final, and institutional memory. A nominal human, longer explanations or more documentation do not by themselves constitute the bearer (§3, §6.1, §8.1).
- *Partial*: restore the impaired or displaced practices before relying on the domain's outputs, using the same requirements (A §8.1; impaired agency, A p. 9).
- *Possible cognitive inaccessibility*: constraint rather than repair, at three loci, subject to the scope condition, which excludes the system from the class of decisions where no locus suffices (A §8.2, pp. 25–26).
- *Supported*: no reconstruction indicated; keep the conditions under which the bearer is constituted (A §8.3, priority without substitution).

## Exchange with Module 04

The module runs on its own. It can also import a record exported by the Warrant Continuity Checker (I: "independently executable while allowing information exchange"). Each warrant-transition event becomes one audit (IC5-13):

| Module 04 field | Module 05 field |
|---|---|
| Transition title | Audit title |
| Subsequent decision | Class of decisions |
| Named responsibility owner, else subsequent owner | Who is supposed to answer |
| Consequences of the subsequent decision | Who is affected |
| Record id and title, transition id and classification | Link shown on the audit (read-only) |

Module 04's classification is recomputed from the imported data and shown for reference. It never enters a Module 05 rule. The two modules answer different questions: whether the evidence supports the claim relied on, and whether a constituted bearer can answer for that reliance.

## Examples

| Example | Source |
|---|---|
| Toeslagenaffaire, selection stage | A §1, pp. 2–3 (case description and its sources) and §3, p. 10. Conditions not described in the article are left *not known* |
| Toeslagenaffaire, entitlement stage | A §1, p. 3 (no general hardship clause, rigid guidelines). Condition statuses are the developer's reading [CHECK] |
| Toeslagenaffaire, repaired selection stage | A §4, p. 13: the article's own counterfactual. Hypothetical |
| Building permits | Illustrative, written for the software |
| University admissions | Illustrative, written for the software |

## Implementation choices (IC5-1 to IC5-14 approved by the author on 17 December 2026; IC5-15 and the amended IC5-14 on 18 December 2026)

- **IC5-1** One audit per class of decisions; several audits per record.
- **IC5-2** Four condition statuses: present, impaired, displaced, not known.
- **IC5-3** The threshold questions, not the count of displaced conditions, decide non-constitution. If the threshold is crossed with no condition displaced, the software adds a consistency note instead of changing the result.
- **IC5-4** Non-compensation: *supported* requires all seven conditions present; any impaired or displaced condition gives *partial*.
- **IC5-5** Unknown answers give *insufficient evidence* and are listed as open questions.
- **IC5-6** Proxies are reported but never change a classification.
- **IC5-7** The cognitive route is optional and has a *not assessed* state.
- **IC5-8** Route B gives *possible* only when the grounds do not decompose and all five routes are recorded unavailable.
- **IC5-9** Track-record methods are recorded under warranted reliance, not as routes.
- **IC5-10** Warranted reliance annotates the Route B result but does not change it.
- **IC5-11** Route A and Route B are shown side by side and never merged into one verdict.
- **IC5-12** Each result shows a response drawn from A §8.
- **IC5-13** The Module 04 import mapping above.
- **IC5-14** The named bearer and the institution's authority are never evidence that a bearer is constituted. (Amended and approved on 18 December 2026: the absence of a named bearer now withholds *supported*; see IC5-15.)
- **IC5-15** If every condition is present and a site is placed, but no bearer is named, the result is *Conditions supported, but no bearer identified*, not *Answerability supported*. A bearer may be a person, an office or an authorised team, so distributed agency remains possible. Naming a bearer is necessary for *supported* but never sufficient. Route B is still assessed. Added on 18 December 2026 at the author's instruction, following an external review; the rule and its wording were drafted by Claude and approved by the author the same day.

No numbers, scores, percentages or weights are computed anywhere. The tests check this.
