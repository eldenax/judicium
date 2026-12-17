# Limitations

## Of the instrument

- **It depends entirely on what the user enters.** It does not establish the truth of claims, verify evidence, determine legal compliance or replace professional judgement. A user who answers *Yes* to "Does the bridge cover this gap?" gets a classification that assumes the answer is correct.
- **It is not a safety or quality verdict.** *Warrant extension required* means a gap has been found, not that a system is unsafe (manuscript §7).
- **Warrant is not legality.** A well-supported claim can still be used unlawfully. Administrative authority, fair procedure and rights of challenge are separate constraints that the checker does not assess (§6).
- **It may duplicate existing processes.** Where an assurance case or administrative review already identifies the transition and gives someone authority to assess it, the checkpoint adds nothing (§3, §8). The checker asks about this in Stage 6 and says so in the report, but cannot know it independently.
- **Materiality is a judgment.** The checker structures the question but does not decide whether a change is material. Two users can reasonably answer differently.
- **No scores, by design.** The checker does not rank transitions or say how large a gap is. Any future quantitative scoring would need its own methodological justification and validation.
- **Linked transitions are flagged, not propagated.** If a transition starts from a claim that was not established as warranted, the checker says so but does not change that transition's classification (implementation choice IC-7).
- **Not empirically validated.** See [VALIDATION.md](VALIDATION.md).

## Of the theoretical basis

These are stated in the manuscript and carry over to the instrument.

- The manuscript makes no priority claim to contextual validity, assurance maintenance or the need to reconsider evidence after change. Assurance-case maintenance, Assurance 2.0 and administrative reviewability already address much of the problem (§2, §5.2, §8).
- The proposed value is narrower: to name a particular cross-team inference and assign it an owner where existing arrangements leave that unclear (§5.2). Whether this improves decisions is an open empirical question (§9).
- The public-benefit case is hypothetical and illustrates the distinction. It is not evidence of effectiveness (§7).

## Of the software

- Data is kept in the browser's local storage on one device. Clearing browser data deletes it. Export to JSON to keep a copy.
- Printing and PDF output depend on the browser's print dialogue.
- The Norwegian interface is a working translation awaiting review. The examples are in English only.
- Accessibility has been built in at a basic level but has not been tested with assistive technology.
