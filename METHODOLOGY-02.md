# Methodology · Module 02 · AI Use Compass

This document maps every text, placement and check in Module 02 to its source. Departures from the source are listed at the end as implementation choices IC2-1 to IC2-16. The author approved IC2-1 to IC2-14 on 17 December 2026; IC2-15 and IC2-16 were added and approved on 18 December 2026.

## Source

- **AUC**: the AI Use Compass published by the author. It consists of the web page on the `gh-pages` branch of `eldenax/ai-use-compass` and the file `skills/ai-use-compass/references/texts.md` on `main` (commit c944d29). texts.md was generated from the web page and says: "Use these texts verbatim".
- A copy of texts.md is kept unchanged in `docs/sources/ai-use-compass-texts.md`. The tests in `tests/aiusecompass.test.mjs` read it and check that the module reproduces it word for word.
- The M9 manuscript names the compass as Supplementary Material S1. **[CHECK]** whether the S1 version submitted with M9 matches the published page.
- The author decided on 17 December 2026 to replace the 0–100 sliders with named, ordered levels and to state the norms as minimum levels, so that no number appears. This is the author's decision, not an implementation choice. How it is carried out is set out in IC2-1 and IC2-2.

## What is taken verbatim

The following come from AUC unchanged, in English and Norwegian. Where AUC has a placeholder such as `{inst}`, it is filled exactly as on the published page.

| Element | AUC location (texts.md) |
|---|---|
| The five kinds of work, their labels and the phrase used in sentences | *Kinds of work* |
| The ten uses, their labels, their purpose phrases and the reason for each norm | *Uses* |
| The axis questions and end labels; the special-categories checkbox | *Axes* |
| The four quadrants, their names and descriptions | *Quadrants* |
| The four reflection lenses, asked for every quadrant that has a use, starting with q4 | *Reflection lenses*; published page, `drawReflection` |
| The norms introduction and principles 2–4 | *Norms* |
| "Meets the suggested norm."; "Also needs an approved tool and privacy clearance."; the advice under "Below the suggested norm" | *Norms* |
| Both warnings about special categories of personal data, and when each is shown | *Warnings*; published page, `drawReflection` |
| The nudge towards preferred tools, and when it is shown | published page, `nudge` |
| The fallbacks when no institution is given | *Warnings* |
| The seven common tools, up to two preferred tools and an "Other tool" field | published page, `COMMON_TOOLS`, `cfg.pref` |
| Every sentence of the AI use log, in English, Norwegian and Swedish | *AI use log* |
| Every sentence of the journal declaration, in all three formats, for I and we, in three languages, including the one-tool variant, the low-ownership sentence, the no-AI variant and the placeholders | *Journal declaration* |
| Interface labels for the setup, steps 1–5, the log and the declaration | published page, dictionary `T` |

## Levels

Each axis has four levels. Each level is one of the four bands the published page itself uses to read the scale ("How to read the numbers"). The log sentence for each level is the published sentence for that band.

| Ownership level | Published band | Log clause (EN) |
|---|---|---|
| Main responsibility, output checked independently | 75–100 | I kept the main responsibility for the reasoning and checked the output independently |
| Substantial responsibility | 50–74 | I kept substantial responsibility for the reasoning and reviewed the output before using it |
| AI contributed materially | 25–49 | the AI contributed materially to the reasoning, and I reviewed and adapted its output |
| AI did much of the thinking | 0–24 | the AI did a substantial part of the thinking, so the output needed careful independent checking |

| Transparency level | Published band | Log sentence (EN) |
|---|---|---|
| Fully disclosed | 75–100 | This use was fully documented or disclosed. |
| Mostly documented | 50–74 | This use was mostly documented. |
| Partly documented | 25–49 | This use was only partly documented. |
| Not documented | 0–24 | This use was not systematically documented. |

**Quadrants.** AUC: "ownership ≥ 50 and transparency ≥ 50 → q1; ownership ≥ 50 only → q2; transparency ≥ 50 only → q3; neither → q4." Fifty is a band boundary, so the rule carries over exactly: the upper two levels of each axis count as "≥ 50".

**Low ownership in the detailed declaration.** AUC adds a sentence "if any use has ownership < 50". This also falls on a band boundary: the sentence is added when any use is at one of the two lower ownership levels.

## Norms

Each published minimum becomes the lowest level whose whole band meets it (IC2-2). A threshold on a band boundary converts exactly; one inside a band rounds up to the next level, by the author's decision of 17 December 2026.

| Use | Published ownership ≥ | Level | Published transparency ≥ | Level |
|---|---|---|---|---|
| Planning, outlining and structuring | 60 | Main responsibility ↑ | 50 | Mostly documented |
| Searching for literature and sources | 70 | Main responsibility ↑ | 60 | Fully disclosed ↑ |
| Summarising or explaining texts | 70 | Main responsibility ↑ | 50 | Mostly documented |
| Generating ideas or research questions | 60 | Main responsibility ↑ | 60 | Fully disclosed ↑ |
| Design, method and approach | 75 | Main responsibility | 75 | Fully disclosed |
| Data analysis or coding | 75 | Main responsibility | 75 | Fully disclosed |
| Drafting text | 80 | Main responsibility (top band) | 85 | Fully disclosed (top band) |
| Language editing or translation | 50 | Substantial responsibility | 40 | Mostly documented ↑ |
| References and citations | 80 | Main responsibility (top band) | 50 | Mostly documented |
| Feedback on my own draft | 70 | Main responsibility ↑ | 50 | Mostly documented |

↑ rounded up: stricter than the published number. *Top band*: the threshold lies inside the highest band, so no stricter level exists.

**Precision.** Nine of the twenty thresholds lie on a band boundary (50 or 75) and carry over exactly. Eleven lie inside a band. Eight of these round up and become stricter than published: ownership 60 (planning, ideas) and 70 (literature, summarising, feedback) require *Main responsibility*; transparency 60 (literature, ideas) requires *Fully disclosed*, and 40 (language editing) *Mostly documented*. A use can therefore fall below a level norm where a slider position just above the published number would have met it. Three lie inside the top band, where no stricter level exists: ownership 80 (drafting, references) and transparency 85 (drafting). For these alone the module can report "meets" where the published page would report "below". The author chose rounding up over the containing band on 17 December 2026. One consequence: every use except language editing now requires *Main responsibility*.

## Automatic checks and open questions

| Id | Condition | Source |
|---|---|---|
| Quadrant | Each placed use is assigned to a quadrant | AUC *Quadrants* |
| Norm | Each placed use is compared with its norm on both axes; the result names the axis or axes below the norm | AUC *Norms*; IC2-3 |
| Warnings | Special categories marked; non-preferred tools used while preferred tools are configured; nudge | AUC *Warnings*; published page |
| D1 | "I did not use generative AI" is ticked while tools or uses are still selected. No declaration is produced until it is resolved | IC2-8; IC2-15 |
| Confirmation | No declaration is produced until the author confirms it is true of the work; an edit that changes it withdraws the confirmation | IC2-16 |
| Open | No kind of work; no tool; no use; a ticked use not placed on an axis; an occupied quadrant without reflection notes; declaration not confirmed, or changed since it was confirmed | IC2-8; IC2-16 |

No check decides whether a placement is accurate or whether a use was acceptable.

## Report

The report separates what the user entered (work, tools, placements, reflection notes), what the software generated from the published templates (map, log, declaration), the automatic checks and the open questions. Each heading carries its provenance label (IC2-12).

## Implementation choices (approved by the author, 17 December 2026)

- **IC2-1 · Level names.** The level labels are shortened from the band descriptions in AUC "How to read the numbers": *Main responsibility, output checked independently*; *Substantial responsibility*; *AI contributed materially*; *AI did much of the thinking*; *Fully disclosed*; *Mostly documented*; *Partly documented*; *Not documented*. Norwegian labels are shortened from the Norwegian band descriptions in the same way.
- **IC2-2 · Norms rounded up.** Each published minimum becomes the lowest level whose whole band meets it: exact on a band boundary, rounded up inside a band, the top level above 75 (see *Precision*). Decided by the author on 17 December 2026, in place of the containing band first proposed. The published numbers are kept in `classify.js` as `NORMS_PUBLISHED` and the test checks the conversion.
- **IC2-3 · Adapted texts that contained numbers.** Principle 1 "Ownership never goes below 50" becomes "never goes below substantial responsibility". Principle 5 "no score makes such use sustainable" becomes "no position on the axes makes such use sustainable". "How to read the numbers" becomes "How to read the levels" and names the levels without numbers. The norm line "ownership ≥ {own} · transparency ≥ {trans}" becomes "ownership at least “{level}” · transparency at least “{level}”". The gap text drops the published "(−n)". Column headings "Min. ownership" and "Min. transparency" become "Ownership at least" and "Transparency at least".
- **IC2-4 · No count in the sustainability check.** The published summary "Sustainability check: {m} of {n} uses meet the suggested norm" is replaced by the names of the uses that meet the norm, those below it and those not yet placed, so that no tally can be read as a score.
- **IC2-5 · Map as a grid.** The published scatter plot with coloured dots is replaced by a four-by-four grid of levels with the quadrants shaded. Each cell names its uses. A solid border marks a use that meets its norm, a dashed border one below it, and ⚠ a use involving special categories of personal data (published: a red ring). The legend is reworded accordingly.
- **IC2-6 · Reflection notes.** An optional notes field under the reflection questions of each occupied quadrant. AUC asks the questions but has no field for answers. Notes for a quadrant that later becomes empty are kept and shown read-only.
- **IC2-7 · The below-norm card.** As on the published page, each use below its norm is listed with its norm and the reason for it. The published numbering of uses ("1. Planning…") is dropped.
- **IC2-8 · Open questions and check D1.** Not in AUC. They list what is missing and flag a contradiction between "no AI used" and selected tools or uses.
- **IC2-9 · Memory and storage.** Entries are held in memory and saved only on request, as in the other JUDICIUM modules; the published page saves every change in the browser automatically. The setup link for institutions, the preferred tools' notes and links, and the Word (.doc) download are not included. JSON export and import are added.
- **IC2-10 · Languages.** The interface is in English and Norwegian. The log is written in the interface language, as on the published page. The declaration offers English, Norwegian and Swedish, as on the published page, with "Same as the interface" as the default.
- **IC2-11 · Generated text is copied, not edited in place.** The published page lets the user edit the log in its text box. Here the log and the declaration are regenerated from the entries and can be copied or downloaded as text, then edited elsewhere. This keeps the report consistent with the entries.
- **IC2-12 · Report and provenance labels.** A printable report with the four provenance labels used across JUDICIUM: *your entry*, *generated*, *automatic check*, *open question*.
- **IC2-13 · New interface texts.** The guiding question ("In each use of AI, who did the thinking, and how openly is the use reported?"), the notice under the integrity statement, the line on keeping every sentence true, the stage introductions, the help texts for setup and the log (shortened from AUC because the setup link and autosave are not included) and the About tab were written for this module.
- **IC2-14 · Status and examples.** The status label is *Conceptual prototype*. The two examples are invented, labelled as such and use the placeholders "University of Example" and "Example Assistant".

### Added on 18 December 2026 (approved by the author)

- **IC2-15 · No declaration from a contradictory record.** Not in AUC, where the declaration is always shown. When "I did not use generative AI" is ticked while tools or uses are selected, the software shows why no declaration is produced instead of the declaration, and copying and downloading are disabled. The published wording of the declaration is unchanged. Added on 18 December 2026 at the author's instruction, following an external review; the rule and its wording were drafted by Claude and approved by the author the same day.
- **IC2-16 · The author confirms the declaration.** Not in AUC. Every format states something about the author's own conduct (for example, that the content was reviewed and edited), which the software cannot know. The declaration is produced only after the author ticks *I confirm that this declaration is true of this work, including anything it says about how AI output was reviewed and checked*. The confirmation is tied to the declaration's content: any edit that changes it withdraws the confirmation, but a change of output language alone does not. The report shows the same message while the declaration is withheld. Added on 18 December 2026 at the author's instruction, following an external review; the rule and its wording were drafted by Claude and approved by the author the same day.

## Norwegian text

Every Norwegian text taken from AUC is the author's published Norwegian. The texts written for this module (IC2-1, IC2-3, IC2-13 and the shared interface strings) are an AI-drafted working translation and have not been reviewed by the author.
