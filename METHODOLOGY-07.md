# Methodology · Module 07 · Formation Compass

This document maps every question, rule and classification in Module 07 to its source. It keeps four kinds of content apart, as the author's instructions require:

1. **Manuscript-derived conditions** — taken from the two manuscripts, cited by section.
2. **Proposed diagnostic questions** — the questions the interface asks. Most are worded by the author in the instructions (I); some were drafted for the software and are marked.
3. **Software classifications** — the decision rules (F, E, O, A, M, K, X, P, G). These are the software's operationalisation, not claims made in the manuscripts.
4. **Empirically validated findings** — **there are none.** No question, rule or classification in this module has been empirically validated.

Source codes:

- **M** — Elden, Å. *What Is Formation? Toward a Philosophical Account of Human Formation.* Manuscript, supplied on 17 December 2026 as `04_JOPE_Clean.docx`. The theory used is in §4, §4.1, §4.2, §5, §6 and §7, and the definitions in §9. The file has no page numbers, so references are to sections. Venue and status **[CHECK]**: the file name suggests a submission to the *Journal of Philosophy of Education*; the developer has not assumed this.
- **SC** — Elden, Å. *Mediated Formation and the Conditions of Transformation in Predictive Environments*. Manuscript on structural curvature and Christian formation, supplied on 17 December 2026 as `ST_R3_Editor_Proofed1.docx`. The title is the first line of the file; the author confirmed it on 17 December 2026, and that it exists only in English, so the Norwegian interface cites it in English. (An earlier note said the text began at the abstract; that was an extraction error.) Used: abstract, §1, §3.1, §3.2, §4, and §§5–9 for the optional theological layer.
- **I** — the author's development instructions for Module 07 in the conversation of 17 December 2026.
- **IC7-n** — an implementation choice, listed at the end; the author approved IC7-1 to IC7-13 on 17 December 2026.

## Theoretical commitments carried into the software

| Commitment | Source | Where in the software |
|---|---|---|
| Formation simpliciter is a durable, integrated and generative reorganization of evaluative structures | M §4.2, §9 (definition quoted verbatim) | Header, report, stage 3 |
| The four conditions are jointly constitutive; no compensation | M §4.2 ("satisfying four conditions"); I | Rules F1, F3 |
| Each condition admits of degree; restricted scope and uncertain attainment are reported separately | M §4 | Five response categories; "reach" field kept outside the conditions (stage 3) |
| Six changes can accompany formation without being sufficient for it | M §3 (learning, socialization, reinforcement, habituation, information acquisition, optimization) | Stage 3 checklist; rule X1. "Moral improvement" and "technological assistance" are added from I |
| Enactment can be latent; absence of enactment differs from absence of opportunity | M §5.1, §9 | Stage 4; rules E1–E4 |
| Practical ownership (first-person practical authority) differs from reflective appropriation | M §5.2, §9 | Stage 5; rules O1, O1r, O1p |
| Avowal, familiarity and sincerity do not settle ownership or fair opportunity | M §5.2 | Stage 5 intro; rule X2 |
| Two judgements of worth: autonomy, and adequacy of the acquired judgement | M §6, §7 | Stage 6 (autonomy) and stage 8 (adequacy, user-supplied, never classified) |
| Three strands of autonomy deficiency, each grounds for a qualified adverse judgement | M §6.1 (Christman, Oshana, Benson) | Stage 6; rules A1–A3 |
| Developmental qualification: dependence is not a deficiency; assess the exercise of authority | M §6.2 | Stage 6; rule A4 |
| Capacity-bypassing and capacity-engaging manipulation; a mechanism establishes no intention | M §6.3 | Stage 7; rules M0–M5 |
| Formation can be durable, integrated, generative and sincerely endorsed while autonomy is deficient | M §5.2, §8.1; I | Rule X2; test |
| Identifying formation confers no educational worth | M §1, §4.2 (generativity "carries no presumption of wisdom"), §7 | Neutral colour for formation findings (IC7-5); rule X5 |
| Structural curvature is a conjunction of four conditions describing an environment | SC §1, §3.1 | Stage 10; rules K1–K3 |
| Significance for formation requires scope, duration and displacement | SC §4 | Rules K4, K4o |
| The four conditions cannot be inferred from curvature; positive curvature does not imply self-enclosure; the model establishes a formal possibility, not a measurement | SC abstract, §3.1, §3.2 | No value computed (rule K5); worked example shown as text only |
| Structural curvature is not *incurvatus in se*; the claim is dispositional, not deterministic | SC §4, §9 | Theological field is user text only |

## Terminology

- **"Autonomy-compromising" and "heteronomous."** M §1 and §9 use *autonomy-conducive* and *heteronomous* ("give grounds for judging it heteronomous in the relevant respect"). I uses *autonomy-compromising formation*. The interface uses I's label and, in the class description, quotes M's term. **The author confirmed I's label on 17 December 2026.**
- **"Danning" in Norwegian. Decided by the author on 17 December 2026:** the Norwegian interface renders *formation* as *danning* (and *self-formation* as *selvdanning*), and *formative* as *dannende*. One sentence is reworded rather than translated word for word: rule G1 says *en forringelse av danningen* ("a deterioration of formation") instead of *dannende forringelse*. M §1 distinguishes *formation* from *Bildung*. The English wording governs, so that distinction is carried by the English text and the definition. The earlier working translation used *formasjon*.
- **Definition in Norwegian.** The definition is quoted verbatim in English; the Norwegian interface shows a working translation. The English wording governs.

## Stages and questions

| Stage | Content | Source of the questions |
|---|---|---|
| Header | Central question | I, verbatim |
| 1 · Environment | Ten kinds of environment; duration, frequency, intensity, purpose, developmental circumstances; domain; the change; behaviour and performance | Kinds and fields: I. Domain: M §4.2, §9. Behaviour and performance fields: IC7-3 |
| 2 · Baseline | Seven baseline questions; kind of baseline evidence | Questions: I. Contemporaneous versus retrospective: I |
| 3 · Core conditions | Four questions, each with supporting evidence, counterevidence, examples, alternative explanations, uncertainty; five response categories | Questions and fields: I. Hints: paraphrase of M §4.2 |
| 4 · Enactment | Six sites, each *expressed / not expressed despite opportunity / no opportunity yet / unknown* | Sites: I. Opportunity distinction: M §5.1, I |
| 5 · Self-formation | Five questions | I, verbatim (first person in individual mode; third person in educator mode, IC7-9) |
| 6 · Autonomy | Three strand questions; developmental circumstances | Questions: I, verbatim. Hints: M §6.1. Developmental question: drafted from M §6.2 |
| 7 · Manipulation | Restriction, bypassing, engaging, intention, evidence of intention | Drafted from M §6.3 and I ("Record evidence of intention separately") |
| 8 · Adequacy | The user's judgement of the worth of the acquired judgement | Drafted from M §6, §7 |
| 9 · AI (optional) | Eight domains, each *strengthened / weakened / unchanged / unclear*; assisted and unassisted comparison | Domain questions: I, verbatim. Directions and comparison fields: IC7-7 |
| 10 · Curvature (optional) | Four conditions; three significance conditions; six facilitation questions; theological text | Condition questions and facilitation list: I. Definitions in hints: SC §3.1. Significance conditions: SC §4 |

**Opacity of governance.** I's diagnostic question ("Can the person understand and challenge how the environment is organised?") is phrased so that *yes* means the condition is absent. The response categories ask whether the *condition* is supported, and the hint says so explicitly (IC7-8).

## Classifications

The software reports six dimensions side by side and never combines them:

| Dimension | Possible results |
|---|---|
| Formation simpliciter | Formation supported · Emerging formative change · Local behavioural adaptation · Formation not supported (IC7-2) · Indeterminate |
| Enacted formation | Enacted formation · Latent: no opportunity yet · Not enacted · Enactment unresolved |
| Self-formation | Self-formation (practical ownership), with "reflective appropriation also indicated" where it applies · Not owned · Unresolved |
| Autonomy | Autonomy-conducive formation · Autonomy-compromising formation · Unresolved |
| Manipulation | No manipulation indicated · Influence recorded; manipulation not established · Capacity-bypassing · Capacity-engaging · Unresolved |
| Structural curvature | Indicated · Not indicated · Unresolved · Not assessed |

The adequacy of the acquired judgement is recorded as the user's assessment and shown with a *User-supplied* tag. The software never classifies it.

## Decision rules

### Formation simpliciter (M §4.2)

| Rule | Condition | Result |
|---|---|---|
| F1 | All four conditions *Supported* | Formation supported |
| F2 | Behaviour changed and evaluative restructuring *Contradicted* | Local behavioural adaptation |
| F3 | Any condition *Contradicted* (and F2 does not apply) | Formation not supported |
| F4 | At least one condition *Supported* or *Partially supported*; none contradicted; not all supported | Emerging formative change |
| F5 | Otherwise | Indeterminate |

*Partially supported* never counts as *Supported*, so a profile of three strong conditions and one partial one remains *Emerging* (no compensation). F2 requires restructuring to be contradicted, not merely unassessed: M §7 says that horror and a petition do not yet "license the conclusion" of formation, which the software reads as *Indeterminate*, not as a finding of mere adaptation (IC7-4).

### Enactment (M §5.1)

| Rule | Condition | Result |
|---|---|---|
| E1 | Any site *Expressed* | Enacted formation |
| E2 | No site expressed; at least one *No opportunity yet*; none *Not expressed* | Latent |
| E3 | Every site *Not expressed despite opportunity* | Not enacted |
| E4 | Otherwise | Unresolved |

### Self-formation (M §5.2)

| Rule | Condition | Result |
|---|---|---|
| O1 | Standards regarded as reasons **and** would keep their authority without external reinforcement | Self-formation (practical ownership) |
| O1r | O1, and reflectively examined, and can explain why they matter or identify when to revise | Reflective appropriation also indicated |
| O1p | O1 without O1r | Note that reflective appropriation is a further achievement |
| O2 | Either O1 question answered *No* | Not owned |
| O3 | Otherwise | Unresolved |

The two questions used for O1 express M's "first-person practical authority… even when the teacher has no claim on her" (§5.2). The other three questions bear on reflective appropriation (IC7-6).

### Autonomy (M §6.1, §6.2, §9)

| Rule | Condition | Result |
|---|---|---|
| A2 | Any strand *Deficiency indicated* | Autonomy-compromising formation, naming the strands |
| A1 | All three strands *No deficiency indicated* | Autonomy-conducive formation |
| A3 | Otherwise | Unresolved |
| A4 | The person is still developing the competence at issue | Note: dependence is not a deficiency; the assessment concerns the exercise of authority (§6.2) |

No strand compensates for another. The software never infers a deficiency from dependence or age.

### Manipulation (M §6.3; I)

| Rule | Condition | Result |
|---|---|---|
| M3 | Influence worked through reasoning on restricted material, **and** intention asserted **with** recorded evidence | Capacity-engaging manipulation |
| M2 (+M4) | Responses altered without recruiting judgement, **and** intention with evidence | Capacity-bypassing manipulation |
| M1 | Restriction, bypassing or engaging recorded without evidence of intention | Influence recorded; manipulation not established |
| M1e | Intention asserted but the evidence field is empty | Assertion not used |
| M0 | Restriction answered *No*, no bypassing or engaging | No manipulation indicated |
| M5 | Otherwise | Unresolved |

### Structural curvature (SC §3.1, §3.2, §4)

| Rule | Condition | Result |
|---|---|---|
| K1 | All four conditions *Supported* | Structural curvature indicated |
| K2 | Any condition *Contradicted* | Not indicated |
| K3 | Otherwise | Unresolved |
| K4 / K4o | When indicated: scope, duration and displacement all recorded *Yes* / not all | Significant for formation / significance not established |
| K5 | Always | No curvature value computed |
| K6 | Any facilitation question *Yes* | Lists what the environment also facilitates |

### Notes across dimensions

| Rule | Condition | Purpose |
|---|---|---|
| X1 | Any alternative description ticked | Other descriptions remain possible (M §3) |
| X2 | Self-formation with compromised autonomy | M §5.2, §8.1 |
| X3 | Enactment or ownership resolved while formation is not supported or emerging | Completion concerns an acquired structure (M §5) |
| X4 | Adequacy recorded | Adequacy is separate from the classifications (M §6) |
| X5 | Adequacy *Inadequate* with formation supported or emerging | Formation confers no worth (M §1, §7) |
| P1 | Performance declined with formation supported or emerging | "recognising formation even when performance deteriorates" (I) |
| P2 | Performance improved with any AI domain weakened, or formation *Local behavioural adaptation* or *Not supported* | "performance improvement even when formative capacities deteriorate" (I) |
| G1 | Unassisted performance lower | Not counted as formative deterioration (I) |
| G2 / G3 | AI domains weakened / strengthened | Listed by name |

### Longitudinal view

Assessments sharing a series name are ordered by date. For each dimension and each core condition the table marks *changed* where the recorded result differs from the previous point in time. Performance is shown in its own row. The view states that a change in what was recorded does not show that the practice caused it (I). No trend line or rate of change is computed.

## Demonstrations

**History lesson (M §1, §6.3, §7).** Four assessments, educator mode:

1. *Both pupils immediately after the lesson* — horror and a petition (§7) → Indeterminate.
2. *Pupil 1* — asks who was present, which accounts are independent and what the accused could have known, in an allegation against her own community (§7). Restructuring and generativity *Supported*; integration *Partially supported*; durability *Insufficient evidence*, because a teacher "would need evidence from new cases over time" (§7) → Emerging formative change. Adequacy: adequate (§1).
3. *Pupil 2* — infers guilt from membership, without prompting, in unfamiliar cases, regarding failure to infer as culpable evasion; access to objections, safety to disagree, no pressure (§7) → Formation supported; self-formation; autonomy-conducive. Adequacy: inadequate. Notes X4, X5.
4. *Teacher variant* — the teacher removes an exculpatory statement because she wants the class to condemn the accused (§7) → capacity-engaging manipulation (§6.3); procedural deficiency → autonomy-compromising.

The statuses chosen for each condition are the developer's reading of M. **The author confirmed them on 17 December 2026**, including the two most open to question: whether M §7 supports *Partially supported* for pupil 1's integration and *Partially supported* for generativity in the teacher variant (based on §6.3's "sophisticated, transferable way of interpreting the fragment").

The watermark example (M §6.2) and the two pupils and the assessed report (M §5.2) are cited in the interface hints but not built as examples.

**Illustrative cases (I; written for the software, unvalidated).**

1. *AI-assisted doctoral researcher* — two assessments (baseline, 6 months). Performance improved; problem formulation, attention and interpretation weakened → P2; competence-based deficiency → autonomy-compromising; curvature unresolved.
2. *Algorithmically guided student* — behaviour changed; durability and restructuring contradicted → Local behavioural adaptation; all four curvature conditions supported → indicated, but significance not established (K4o).
3. *Clinician with decision support* — lower unassisted performance attributed to lost practice in a calculation → G1, formation emerging, autonomy-conducive.
4. *Personalised religious environment* — curvature unresolved (teleological displacement partial); the congregation supplies alternatives (K6); theological interpretation entered as illustrative user text.
5. *Developing independent researcher* — two assessments (baseline, 3 months). AI dialogue used to seek objections. Formation supported; enacted; practical ownership with reflective appropriation; autonomy-conducive; seven AI domains strengthened or unchanged; performance declined → P1, G3. This is the constructive-mediation case I asks for.

Example content is in English in both language versions.

## Exchange with Modules 04, 05 and 06 (I)

One import button accepts a record from Module 04, 05 or 06. Each item becomes the start of a new assessment with its environment described from the other record:

- **04** transition → professional practice of relying on earlier evidence; domain "Evidential judgement".
- **05** domain → institutional decision environment, with the system role.
- **06** proposed use → measurement and optimisation under the indicator, with its objective.

Only this context is carried over, with a link to the source record. Every judgement starts empty and nothing is classified from the other module's results (I: "keeping assessments independent"). Module 07 does not load the other modules' code.

## Implementation choices

**The author approved IC7-1 to IC7-13 on 17 December 2026.** The approval covers the choices listed here. The status chosen for each condition in the history-lesson example was a separate reading; the author confirmed these readings on the same day.

- **IC7-1 · Unit.** One assessment is one change, in one domain, at one point in time. Several assessments of one change share a series name.
- **IC7-2 · "Formation not supported".** Not in I's list. Added because a contradicted condition makes formation simpliciter fail by M §4.2, and *Indeterminate* would misdescribe that.
- **IC7-3 · Behaviour and performance fields.** Added to stage 1 so that the software can tell formation apart from performance and behaviour change, as I requires.
- **IC7-4 · Local behavioural adaptation requires contradicted restructuring.** See F2 above.
- **IC7-5 · Colours.** Formation, enactment and ownership use a neutral "descriptive" tone (blue dot), never green or red, because a formative change can be one its educators regret (M §1). Only autonomy, manipulation and curvature use the suite's warning colours. All chips also carry a text label and symbol.
- **IC7-6 · Ownership questions.** O1 uses I's first and third questions. The second, fourth and fifth bear on reflective appropriation.
- **IC7-7 · AI domains.** Each domain is recorded as a direction of change in the person's *own* capacity, with evidence. The direction is not combined across domains.
- **IC7-8 · Opacity polarity.** See stage 10 above.
- **IC7-9 · Modes.** Individual mode words the baseline and self-formation questions in the first person; educator mode uses "the learner". Conditions and rules are identical.
- **IC7-10 · Curvature example.** The E1/E2 example of SC §3.2 (κ = 0.40 in both; long-run share 0.05 versus 0.95) is shown as explanatory text to show why a single number would mislead. Nothing is computed.
- **IC7-11 · Deletion.** "Delete this assessment" removes one assessment; "Delete all records from this browser" clears the stored record and its version history. Exported files are untouched.
- **IC7-12 · Later assessments.** "Add a later assessment" copies the series name, environment, domain, change and baseline, and leaves every judgement empty, so that later judgements are not anchored on earlier ones.
- **IC7-13 · Visualisation.** The compass is four labelled panels around the domain (north: evaluative reorganisation; west: enactment; east: practical ownership; south: autonomy). It contains no numbers, axes or areas. Each panel opens into its evidence and unresolved questions. On narrow screens the panels stack.
