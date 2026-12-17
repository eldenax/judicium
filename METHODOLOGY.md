# Methodology: Warrant Continuity Checker (Module 04)

This document maps every assessment question, decision rule and classification in the Warrant Continuity Checker to its theoretical source. Anything that goes beyond the source is marked as an **implementation choice**.

## Sources and how they are cited

| Code | Source |
|---|---|
| **M** | Elden, Å. (2026). *The Warrant Continuity Principle: Evidential Responsibility at Institutional Decision Handoffs in Generative AI Governance*. Research manuscript (submission draft, 16 November 2026). Section numbers (§) refer to this manuscript. |
| **I** | Åke Elden, *JUDICIUM – Development instructions*, given to the developer on 17 December 2026. These instructions set out the seven-stage workflow, the six proposed classifications, the integrity statement and the architecture as an operationalisation of M. |
| **IC** | Implementation choice made during development and not stated in M or I. Each one is listed in the table at the end of this document; the author approved IC-1 to IC-12 on 17 December 2026. |

The checker quotes M only where the text appears in the manuscript. The principle is reproduced verbatim from M §4.

> Institutional authorisation may confer authority to act, but cannot, by itself, extend the epistemic warrant of the claims on which action relies. It follows that a materially different application needs an evidential bridge, a narrower claim or an explicitly justified decision under uncertainty. Approval cannot substitute for that choice. (M §4)

## The organising distinction

The checker is not a general argument or inference checker. Its one organising question is whether institutional authority has travelled further than the evidence for the claim it relies on (I, M §3: "Warrant concerns the support available for a proposition. Permission concerns who may decide."). Three consequences follow in the software:

1. **Authorisation is a separate report dimension.** Whether a use is authorised is recorded in Stage 7, but it never enters the evidential classification (rule R9; M §4, §5: "A signature cannot settle that question. The signature proves that someone signed.").
2. **Relying on approval is a named pathway that the checker refuses.** "Rely on the approval or authorisation already given" is offered as a Stage 7 option. Across a material gap it is classified as unsupported (rule R6a; M §4).
3. **A further approval is not a bridge.** "A further approval or sign-off of the earlier assessment" is listed among the bridge forms so that it can be recognised, and it does not count (M §6: "Another approval of the old assessment won't do.").

## Unit of analysis

The **warrant-transition event (WTE)**: "the moment an earlier assessment is recruited to support a materially different claim" (M, abstract; §5: "Call that transfer a warrant-transition event."). The software represents a WTE as a pair of claims, an original claim with its evidence and validity scope and a subsequent claim relied on in a decision, together with the answers to Stages 3 to 7 (I §2).

- Multiple WTEs per record, and linking a WTE to an earlier one, come from I §6 ("Multiple linked warrant-transition events"). The *flag* raised when a linked WTE starts from a claim that was not itself established as warranted (rule R11) is an **IC** (IC-7).
- M §4 states that "A transfer within an established validity scope raises no new burden merely because time has passed", and §6 that "Repetition alone does not make evidence stale". The checker therefore never treats elapsed time on its own as a material change. The Stage 3 hint for *Time and operating conditions* says so.

## Assessment questions by stage

The seven stages and their questions come from I §3. The table gives the source in M for each question. Where I adds a question that M does not state, the row says so.

### Stage 1: Original claim

| Question | Source |
|---|---|
| What was originally established? | I §3. M §3: "the receiving institution records the earlier claim and its validated scope"; M §7: C0. |
| What evidence supported it? | I §3. M §7: E0. |
| Under which conditions was it established? | I §3. M §6: "retrieves the earlier claim and its validity scope"; M §7: "its boundary includes the tested task, populations, error-handling process and human responsibility for legal eligibility determinations". |
| What limitations were acknowledged? | I §3. M §1: "its limitations documented". |

### Stage 2: Subsequent claim

| Question | Source |
|---|---|
| What proposition is now being relied upon? | I §3. M §6: "A transition review begins with the proposition the institution intends to rely on." M §7: C1. |
| What decision depends on it? | I §3. M §4: "when a consequential decision is defended by invoking an earlier assessment". |
| Who is responsible for that decision? | I §3. M §5: "an accountable official". |
| What consequences may follow, and for whom? | I §3. M §4: "Public decisions intensify the duty because the person affected cannot simply decline the institutional relationship." |
| Is an approval, sign-off or review record being cited as evidence for the subsequent claim, rather than only as authorisation? | M §4: the principle covers transfers "across approval stages when a procedural record is presented as independent confirmation"; M §7, stage two (claim-record check). Not in I; added on checking I against M (IC-3). |

### Stage 3: Materiality

M §6 states the materiality condition: "Reopening is required when a credible difference in claim, purpose, population, legal standard or relevant assumption could alter the evidential inference or the consequential decision. A stable, prospectively justified validity envelope can cover routine reuse. A minor administrative change does not demand a fresh inquiry." M §5: a WTE "matters when the new claim, population, purpose or governing criterion could change what the original evidence supports."

For each dimension the checker asks two questions: has it changed, and could the change alter what the original evidence supports, or the decision (M §6)? A dimension is a **material gap** only when both answers are *Yes*.

| Dimension | Source |
|---|---|
| The proposition itself | M §6 ("claim"), M §5 ("new claim"), M §4 ("proposition-relativity of evidence"). I §5: "identify the change in proposition". |
| Purpose | M §6, M §5, M §4 ("across purposes when a tool's output is made to answer a different question"). I §2. |
| Population | M §6, M §5. I §2. |
| Legal or normative standard | M §6 ("legal standard"). I §2. |
| Time and operating conditions | M §4 ("across time when conditions materially change"). I §2 lists *Time* and *Operational conditions* separately; the checker merges them because M treats time as relevant only through changed conditions (IC-2). |
| Institutional setting | I §2. M §5 (decision team inheriting an assessment), §10. |
| Decision stage | I §2. M §4 ("across approval stages"). |
| Level of generalisation | I §2. Not named in M. |
| Organisational responsibility | I §2. M §7: the validated boundary included "human responsibility for legal eligibility determinations". |
| Other relevant assumption | M §6 ("relevant assumption"). |

The *governing criterion* (M §5) is assessed separately in Stage 5, as I §3 sets out.

### Stage 4: Evidential bridge

| Element | Source |
|---|---|
| Bridge required where the proposed use exceeds the earlier scope | M §6: "Where the proposed use exceeds the earlier scope, the owner must identify what would bridge the gap." |
| Forms: independent empirical validation; additional analysis; relevant expert testimony; legal analysis; justified theoretical argument; demonstrated applicability to the new context | I §3. M §6 lists "a new validation study, legal analysis, expert testimony or a narrower operational rule". |
| Form: a narrower operational rule | M §6. Not in I's list; added on checking I against M (IC-4). |
| Form: a further approval of the earlier assessment, which does not count | M §6: "Another approval of the old assessment won't do." Listed so that the refusal is explicit (IC-5). |
| "How does it support the new proposition?" (required) | I §3: "Require users to explain how the additional evidence supports the new proposition." M §6: "The bridge must bear on the new claim." |
| Coverage, asked for each material gap separately | IC-6. M §6 requires that the bridge "bear on the new claim"; asking gap by gap makes visible which part of the new claim remains unbridged. |

### Stage 5: Criterion adequacy

| Question | Source |
|---|---|
| What criterion was the original assessment measured against? | I §3. M §1: "A conformity assessment establishes compliance with specified criteria; it does not necessarily establish the adequacy of those criteria for every subsequent purpose." |
| Does that criterion test what the subsequent decision requires? | I §3. M §6: "The reviewer must have authority to examine whether the criterion fits the decision, not merely whether the system passed it." M §7, stage three: "A high extraction score answers the wrong question." |

An inadequate criterion (*No*) is treated as a material gap that a bridge must cover. M §4 says the burden also arises from "a credible challenge to its evidential basis" (IC-1).

### Stage 6: Institutional responsibility

| Question | Source |
|---|---|
| Is an identifiable decision owner responsible for this transition? | M §6: "The decision owner can be a team or designated office. It needn't be a single omniscient reviewer. What it cannot be is an empty field in a governance form." M §5: "neither may be charged with checking the inference that connects the two." |
| Capacity to obtain relevant evidence | M §6 ("must be able to obtain the relevant evidence"). I §3. |
| Capacity to examine contested assumptions | I §3. |
| Capacity to challenge assessment criteria | M §6 ("authority to examine whether the criterion fits the decision"). I §3. |
| Capacity to refer unresolved questions to competent specialists | M §6 ("refer criterion disputes to an authorised specialist"). I §3 generalises this to unresolved questions. |
| Capacity to revise or suspend the decision | I §3. M §10: "someone authorised to reopen the assessment". |
| Capacity to provide a reasoned determination | M §6 ("issue a reasoned determination"). I §3. |
| Does an existing assurance case or administrative review already identify this transition and give someone authority to assess it? | M §3: "Existing assurance records can serve this purpose; a second form is pointless when the first already answers the question." M §8: "If mature assurance already identifies the transfer and gives someone authority to assess it, the checkpoint adds nothing." Not in I; added on checking I against M (IC-8). |

Responsibility is reported as its own dimension. It does not change the evidential classification (IC-9): M treats ownership as a condition for the inference to be *assessed*, not as evidence that it holds.

### Stage 7: Decision and justification

| Element | Source |
|---|---|
| Pathway: the existing evidence covers the subsequent claim | M §5: "establish that the evidence covers the present claim"; M §6: "If the new claim falls within that scope, existing evidence can be used." |
| Pathway: rely on the evidential bridge | M §4, M §5 ("obtain the missing support"). |
| Pathway: narrow the claim | M §4 ("a narrower claim"); M §7 ("limit the recommendation to nonbinding issue spotting"). |
| Pathway: act under explicitly acknowledged uncertainty | M §4, M §5 ("an authorised choice under uncertainty"), M §6, M §7 stage four. |
| Pathway: rely on the approval already given | M §4 ("Approval cannot substitute for that choice"). Included so that it can be refused (IC-5). |
| Narrowed claim and whether it stays within the validated scope | M §4. The scope question is IC-10. |
| Uncertainty: what remains unestablished | M §6: "It must describe the uncertainty accurately." |
| Uncertainty: why the decision cannot wait, and on what lawful grounds | M §3: "A hospital or public agency may face a choice that cannot wait for perfect evidence." M §6: "The institution may still have lawful grounds to act." M §7: "subject to applicable law". |
| Uncertainty: restrictions and safeguards | M §3: "A defensible decision can acknowledge its limits and specify safeguards." M §7 stage four (advisory recommendations, specialist review, disclosure). |
| Uncertainty: reassessment trigger | M §7 stage four: "a defined monitoring period triggers reassessment". |
| Uncertainty: who authorises and answers for the decision | M §7: "a bounded, accountable decision under specified uncertainty". |
| Is the use formally authorised? By whom? | I §4: keep decision authorisation as a separate dimension. |

## Decision rules

The rules are implemented in `modules/warrant-continuity/classify.js` and tested in `tests/classify.test.mjs`. They are applied in the order below. Every classification shows the rules that produced it.

Definitions used by the rules:

- **Material gap:** a Stage 3 dimension answered *changed: Yes* and *material: Yes*; or Stage 5 answered *No*; or the Stage 2 approval-record question answered *Yes*.
- **Unresolved item:** a Stage 3 dimension, the Stage 5 question or the Stage 2 record question that is unanswered or answered *Not known*.
- **Complete bridge:** every material gap is answered *covered: Yes*, at least one qualifying bridge form is selected, and the explanation of support is filled in.

| Rule | Condition | Result | Source |
|---|---|---|---|
| R0 | Original claim, its evidence or the subsequent claim is missing | Indeterminate | I §4 ("Insufficient information"); IC |
| R1 | No material gap and no unresolved item | Warrant maintained | M §6 ("If the new claim falls within that scope, existing evidence can be used.") |
| R2 | No material gap, but unresolved items remain | Indeterminate | I §4; M §6 (materiality must be judged) |
| G | At least one material gap | (gap list shown) | M §4 |
| R3 | Pathway *narrow*, narrowed claim stated, stated to lie within the original scope | Claim narrowed | M §4 |
| R3b | Pathway *narrow*, but claim missing or scope not established | Indeterminate | IC-10 |
| R4 | Complete bridge and no unresolved item | Warrant extended | M §4, §6 |
| R5 | Pathway *uncertainty* with all five fields filled | Action under acknowledged uncertainty | M §4, §6, §7 |
| R5b | Pathway *uncertainty*, fields incomplete | Indeterminate | IC-11 |
| R6a | Pathway *approval* across a material gap | Unsupported warrant extension | M §4 |
| R6b | Pathway *covered* across a material gap that no bridge covers | Unsupported warrant extension | M §4 ("The earlier assessment may remain entirely correct. The new inference may still be unsupported."); M §7 ("The principle is violated only where the institution claims an enlarged evidential achievement without grounds") |
| R7a | Pathway *bridge* (or failed narrowing) and a gap answered *not covered*, or the only bridge is a further approval | Unsupported warrant extension | M §6 |
| R7b | Pathway *bridge* and coverage not established | Indeterminate | IC |
| R7c | Bridge said to cover every gap but not explained | Indeterminate | I §3 |
| R8 | Material gap and no pathway chosen | Warrant extension required | M §7 stage one ("The reapplication test therefore returns 'warrant extension required', not 'system unsafe'.") |
| R9 | Authorised, and the classification leaves a gap (unsupported, uncertainty, required) | Note only; classification unchanged | M §4, §5 |
| R10 | No identifiable decision owner | Note only; reported in the responsibility dimension | M §5, §6 |
| R11 | Linked from a WTE classified as unsupported, required or indeterminate | Note only | IC-7 |

## Classifications

I §4 proposed six classifications, "subject to checking them against the manuscript". Checking them against M produced one addition and one clarification.

| Classification | Meaning in the checker | Source |
|---|---|---|
| Warrant maintained | The existing evidence remains applicable. | I §4; M §6 ("covered") |
| Warrant extended | Additional justification supports the materially different claim. | I §4; M §4 ("evidential bridge") |
| Claim narrowed | The claim has been restricted to what the evidence supports. | I §4; M §4 ("a narrower claim") |
| Action under acknowledged uncertainty | Action is separately justified despite unresolved evidential limitations. | I §4; M §4, §6 ("being handled under acknowledged uncertainty") |
| **Warrant extension required** | A material gap exists and no route has been chosen yet. Not a finding that the system is unsafe. | **Added from M §7**, stage one. Not in I. Approved by the author on 17 December 2026. |
| Unsupported warrant extension | The subsequent claim is relied on beyond its evidential support. | I §4; M §7 ("claims an enlarged evidential achievement without grounds") |
| Indeterminate | Not enough information has been supplied. | I §4 |

**Decision.** The author approved the seven-class scheme on 17 December 2026.

**Why the addition.** M §7 separates two states that I's table would have merged. *Warrant extension required* means a gap has been found and is still open. *Unsupported warrant extension* means the institution relies on the claim anyway. M is explicit that the principle "is violated only where the institution claims an enlarged evidential achievement without grounds for that enlargement, not merely because it changes its workflow." Classifying every open gap as unsupported would misstate M.

**Clarification.** M §6 describes three outcomes: a disputed transition "is covered, requires further grounds or is being handled under acknowledged uncertainty". The seven classifications refine these three. *Covered* corresponds to maintained, extended and narrowed. *Requires further grounds* corresponds to required and unsupported. *Acknowledged uncertainty* stays as it is.

## Separate report dimensions

As I §4 requires, each WTE is reported on three dimensions that the software never combines:

1. **Evidential status**: derived from the classification.
2. **Decision authorisation**: the user's Stage 7 answer, shown as given.
3. **Decision responsibility**: derived from Stage 6.

An authorised decision under uncertainty can coexist with an unresolved evidential gap. The report shows both.

## No numerical scoring

The checker computes no scores, percentages, weights or indices (I §4). A test (`No classification output contains a number used as a score`) enforces this. The only number shown is the count of open questions, which is a count and not a rating.

## Provenance in the report

Following I §6, every part of the report is labelled as one of:

- **User**: information supplied by the user, reproduced unchanged.
- **Software**: classifications and reasons generated from the user's answers.
- **Open**: questions that still require human judgement.

Exported JSON keeps the user's data in `data` and the software's output in `derived`. On import, `derived` is discarded and recomputed, so a classification can never be edited into a file and read back as if the software had produced it.

## Examples

- **Public-benefit eligibility.** This follows M §5.1 and §7 (hypothetical in M). It has five variants: approval-centred (unsupported), restricted deployment (acknowledged uncertainty), nonbinding issue spotting (narrowed), commissioned evaluation (extended) and routine reuse within scope (maintained). Text taken from M is close to M's wording. Details that M leaves open are marked *[illustrative]* in the example text: the name of the decision owner, the length of the monitoring period and the judgment on institutional setting.
- **Academic research, healthcare, education, organisational governance.** These are illustrative applications written for the software (I §5). They are not drawn from M and do not describe real cases.

## Implementation choices

**The author approved IC-1 to IC-12 on 17 December 2026.** Approving IC-12 approves how the translation is labelled. The Norwegian text itself still awaits a full review; the author approved 11 corrections to it on 17 December 2026 (see CHANGELOG.md).

| ID | Choice | Why |
|---|---|---|
| IC-1 | An inadequate criterion counts as a material gap that a bridge must cover. | M §4: the burden arises from "a credible challenge to its evidential basis"; M §7: the criterion challenge must be actionable. |
| IC-2 | *Time* and *operating conditions* are merged into one dimension. | M §4 treats time as relevant only "when conditions materially change". |
| IC-3 | Stage 2 asks whether an approval record is cited as evidence; *Yes* makes it a gap. | M §4 (approval stages), M §7 stage two. Not in I. |
| IC-4 | "A narrower operational rule" is added as a bridge form. | M §6 lists it. M §4 also treats a narrower claim as a separate route; both are kept. |
| IC-5 | "Further approval" is offered as a bridge form and "rely on approval" as a pathway, so that the checker can refuse them explicitly. | M §4, §6. |
| IC-6 | Bridge coverage is asked separately for each material gap. | Makes the unbridged part of the claim visible. |
| IC-7 | A linked WTE that starts from an unestablished claim is flagged (R11). The flag does not change its classification. | I §6 asks for linked events. M does not discuss chains. |
| IC-8 | Stage 6 asks whether an existing process already covers the transition, and the report says the checkpoint adds nothing if it does. | M §3, §8. Not in I. |
| IC-9 | Responsibility never changes the evidential classification. | Keeps evidence, authority and ownership as separate dimensions. |
| IC-10 | A narrowed claim counts only if the user states that it lies within the original validated scope. | Without this, any rewording could count as narrowing. |
| IC-11 | Action under uncertainty requires all five fields, otherwise Indeterminate. | M §4 requires an *explicitly justified* decision; an incomplete record is treated as unfinished rather than unsupported. |
| IC-12 | The Norwegian interface is a working translation and has not yet been reviewed by the author. The English principle is shown as authoritative. | See AUTHORSHIP.md. |

## Notes on the manuscript draft

These do not affect the software. They were noticed while mapping sources and are passed on for the author.

- §5.3 ("The decision and its limits") has a heading but no text.
- Two reference entries (Amershi et al. 2019; Autio et al. 2024) appear inside §6, before the section on the worked application, as well as in the reference list.
- The abstract follows the opening paragraph of §1 rather than preceding the introduction.
