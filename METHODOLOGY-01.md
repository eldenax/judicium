# Methodology · Module 01 · Academic Claim Builder

This document maps every field and check in Module 01 to its source. Departures from the source are listed at the end as implementation choices IC1-1 to IC1-12; the author approved them on 17 December 2026.

## Source

The author's three Claude skills in `eldenax/claim-builder` (commit 0ee4c2c):

- **BA**: `skills/build-argument/SKILL.md`, sections 1–5 and *Output format*.
- **SC**: `skills/state-contribution/SKILL.md`, sections 1–4.
- **MC**: `skills/map-claims-to-sources/SKILL.md`, sections 1–3.

The skills instruct an AI assistant to draft the texts. By the author's decision of 17 December 2026, the module is a **structured worksheet**: the user writes every thesis, premise, objection, statement and claim, and the software checks the worksheet for consistency but writes no content.

## Stages and fields

| Stage | Field | Source |
|---|---|---|
| 1 | The claim restated in one sentence | BA §1 |
| 1 | Ambiguous in a way that changes the argument (scope, modality, what a key term means)? Readings; chosen reading | BA §1 |
| 1 | Thesis, one sentence, as precise as the claim allows | BA §2 |
| 1 | Kind of claim: conceptual, normative, empirical, metaphysical, interpretive | BA §2 |
| 1 | Scope: all, most, some; necessarily, typically | BA §2 |
| 1 | Terms the argument turns on, each with a definition | BA §2 |
| 2 | Numbered premises P1, P2, …, each a single claim; conclusion C | BA §3 |
| 2 | The inference: deductive (name the form, such as modus ponens) or non-deductive (abductive, inductive, analogical) | BA §3 |
| 2 | Added premise, marked **[added premise]** | BA §3 |
| 2 | Support for each premise: a definition, an intuition or case, an empirical finding, another argument | BA §3 |
| 2 | A premise that needs a source the user has not given is marked **[SOURCE NEEDED]** | BA §3 |
| 3 | Two or three strongest objections: target (premise or inference), the objection in its strongest form, one or two replies, whether the reply concedes anything | BA §4 |
| 3 | Attribution to a named author or position only when sure; otherwise **[CHECK]** | BA §4 |
| 4 | Verdict: the premise that carries most weight, where the argument is weakest, what would most strengthen it | BA §5 |
| 4 | The argument laid out in the skill's output format | BA *Output format*; IC1-3 |
| 5 | "Work only from the manuscript" | SC (introduction) |
| 5 | Candidate contributions, of seven kinds, each with the passage where it shows | SC §1 |
| 5 | Tests: argued for in the text ("a promise, not a contribution"); novelty relative to the cited literature, **[CHECK: novelty against the wider literature]** beyond it; which debate it moves | SC §2 |
| 5 | Main contribution; the paper's own framing and any mismatch | SC §3 |
| 5 | One-sentence claim ("This paper argues that … ."); contribution paragraph (3–5 sentences); abstract version (about 2 sentences); what the paper does not claim (1–2 sentences) | SC §4 |
| 6 | "Never add, invent or guess a reference, page number, quotation or date to fill a gap. Mark the gap instead." | MC (introduction) |
| 6 | Each claim a reader could ask "how do you know?" about; the author's own argued conclusions skipped | MC §1 |
| 6 | Types E, A, Q, D, N, C | MC §1 |
| 6 | Citation in text; status Covered, Check, Missing, Not needed | MC §2 |
| 6 | What to look up for a Missing claim, without naming a work that cannot be confirmed | MC §3 |
| 6 | Note when a cited work seems unlikely to support the claim | MC §2 |
| 6 | Counts by status; highest priority: Missing and Check items the argument depends on most | MC §3 |

## Automatic checks

No check writes content or judges the argument.

| Id | Condition | Source |
|---|---|---|
| B1 | Claim marked ambiguous, no reading chosen | BA §1 |
| B2 | Thesis longer than one sentence | BA §2; IC1-5 |
| B3 | A term without a definition | BA §2 |
| A1 | A premise of more than one sentence | BA §3 ("Each premise should be a single claim"); IC1-5 |
| A2 | A premise that needs a source has none: [SOURCE NEEDED] | BA §3 |
| O1 | An objection targets a premise that no longer exists | IC1-6 |
| O2 | An objection without a reply | BA §4 |
| O3 | A reply concedes something, but the concession is not stated | BA §4 |
| O4 | An attribution not confirmed: [CHECK] | BA §4 |
| O5 | More than three objections | BA §4 ("two or three") |
| V1 | The weightiest premise no longer exists | IC1-6 |
| K1 | A candidate without the passage where it shows | SC §1 |
| K2 | A candidate not argued for in the text: "a promise, not a contribution" | SC §2 |
| K3 | The chosen main contribution no longer exists | IC1-6 |
| K4 | The main contribution is marked as not argued for | SC §2–3 |
| K5 | The framing claims a different main contribution: "point out the mismatch plainly" | SC §3 |
| K6–K9 | Statement lengths: one sentence; three to five; about two (more than three flagged); one or two | SC §4; IC1-5 |
| M1 | Attribution or quotation with no source but a status other than Missing | MC §2 ("Attributions (A) and quotations (Q) always need a source") |
| M2 | Quotation without a page or section marked Covered: best status is Check | MC §2 |
| M3 | Covered, but the source's text not seen or confirmed: best status is Check | MC §2 |
| M4 | Covered, but no source cited | MC §2 (table) |
| M5 | Not needed, for a type other than N or C | MC §2 (table) |
| M6 | Not needed without a reason | MC §2 ("with a one-line reason") |
| M7 | Missing, but a source is cited | MC §2 (table); IC1-7 |
| M8 | Check, but no source cited | MC §2 (table); IC1-7 |
| T1 | The question imported from Module 08 was not approved there | METHODOLOGY-08.md, *Transfers* |

Open questions list empty fields that the skills require (IC1-8).

## Transfer from Module 08

The module reads the `judicium-transfer` file that Module 08 writes for it (`to: "academic-claim-builder"`). It takes the question, its case ID and approval flag, and the inspected sources (author, title, date, identifier, locator). Sources are added to the source list without duplicates and marked *from Module 08*. Nothing else in the worksheet changes.

## Implementation choices (approved by the author, 17 December 2026)

- **IC1-1 · Order of the stages.** build-argument first (stages 1–4), then state-contribution (5), then map-claims-to-sources (6). The skills are independent and set no order.
- **IC1-2 · Ambiguity.** The skill asks the assistant to list readings and ask the user; here the user marks the claim as ambiguous (yes, no, unknown) and writes the readings and the chosen reading.
- **IC1-3 · Laid-out argument.** The worksheet shows the user's entries in the skill's output format. The software adds only the labels, P-numbers, the conclusion's "C." and the markers [added premise], [SOURCE NEEDED] and [CHECK]. A test checks that no other word appears. In the Norwegian interface the labels are Norwegian; the markers stay in English, as in the skills.
- **IC1-4 · "Needs a source" per premise.** BA §3 says to write [SOURCE NEEDED] "when it needs a source the user has not given". The user says whether the premise needs a source; the marker appears when it does and none is given.
- **IC1-5 · Sentence counts.** One-sentence and length checks count sentence ends (., ?, !) followed by a space or the end, ignoring common abbreviations and initials. The count is approximate; the checks are prompts, not verdicts.
- **IC1-6 · References after deletion.** Deleting a premise, candidate or source clears every field that pointed to it, and checks O1, V1 and K3 catch older records.
- **IC1-7 · Status consistency.** M7 and M8 follow from the definitions in the MC table: *Missing* means no source is cited and *Check* means one is.
- **IC1-8 · Open questions.** Not in the skills. They list fields the skills require that are still empty, including "at least two objections".
- **IC1-9 · Source list and transfer.** An optional source list, so premises and claims can point to a work; it receives sources from Module 08. The skills have no such list.
- **IC1-10 · "Seen or confirmed".** MC §2: "Only mark Covered when you have seen the source's text or the user has confirmed it." Here the user is the one who has seen it, so a single checkbox records it.
- **IC1-11 · Counts.** MC §3 asks for counts by status; the module shows them as tallies of the user's statuses. They are not a score and are not combined.
- **IC1-12 · Interface, status and example.** The guiding question, the notice, the line "A modest claim that is defended beats a bold one that is not" (from SC §4), the help texts and the About tab were written for this module. The status label is *Conceptual prototype*. The single example is invented, continues the question of the Module 08 worked example, lists no source, and marks what it would need as [SOURCE NEEDED].

## Norwegian text

The Norwegian interface is an AI-drafted working translation and has not been reviewed by the author. The skills' markers are kept in English.
