# Changelog

All notable changes to JUDICIUM are recorded here. Each module is versioned separately. Versions follow [Semantic Versioning](https://semver.org/).

## Unreleased

- Recorded the author's approval of the seven-class scheme, including *Warrant extension required* (METHODOLOGY.md, AUTHORSHIP.md).

## Shared core 0.1.0 · 2026-12-17

- Added the shared record format (`judicium-record`, format version 1) with JSON export and import, named versions, restore, and browser-local storage.
- Added English and Norwegian Bokmål string handling with an English fallback.
- Added the shared visual identity (`core/judicium.css`): light and dark schemes, print styles, and classification states that do not rely on colour alone.
- Added a build script that produces one self-contained HTML file per module.

## Module 04 · Warrant Continuity Checker 0.1.0 · 2026-12-17

First functional research prototype. Empirical validation is pending.

- Seven-stage assessment of warrant-transition events, based on Elden (2026), *The Warrant Continuity Principle*.
- Seven classifications, each shown with the rules that produced it. *Warrant extension required* was added to the six proposed classifications after checking them against §7 of the manuscript (see METHODOLOGY.md).
- Evidential status, decision authorisation and decision responsibility reported as separate dimensions.
- Multiple linked transitions per record.
- Printable report that labels user-supplied information, software-generated classifications and open questions.
- Public-benefit example following §7 of the manuscript, plus four illustrative examples.
- Automated tests for every decision rule, the examples, the string tables and the record format.
