# Test log · Modules 08 and 09

Date: 17 December 2026. Tests were run by Claude (Anthropic), an AI system, in this repository's development container: Node.js test runner and headless Chromium (Playwright).

**Status of both modules: conceptual prototype.** The software checks below passed. The author decided on 17 December 2026 to keep this label. **No empirical validation has been undertaken.** That would need studies with real users and is reported separately in VALIDATION.md.

## Automated tests (`npm test`)

| File | Tests | Result |
|---|---|---|
| `tests/genealogy.test.mjs` (Module 08) | 18 | pass |
| `tests/peerreview.test.mjs` (Module 09) | 18 | pass |
| Whole suite (Modules 04–09) | 120 (117 when Modules 08 and 09 were added; three Module 06 tests added since) | pass |

The tests cover the following.

**Module 08**
- The five acceptance tests in the brief.
- The rule that "earliest located in this search" is the only priority wording.
- That no gap is inferred and no novelty score is computed.
- Stale marking when a source or passage changes.
- Transfers to Modules 01 and 04.
- Import validation.
- That every string key exists in both languages.

**Module 09**
- The six acceptance tests in the brief.
- The demonstration case and its three variants.
- The split of compound comments.
- That the five dimensions are kept separate.
- That the author-facing export omits confidential notes, report labels and reasons.
- That transfers include confidential notes only on request.
- Stale marking.
- Import validation.
- That every string key exists in both languages.

## Browser checks (headless Chromium, offline)

The checks below were run on the built files in `dist/`, with all network requests blocked and logged.

| Check | Module 08 | Module 09 |
|---|---|---|
| Loads with no console errors and no network requests | pass | pass |
| English and Norwegian interface and report render | pass | pass |
| Nothing written to browser storage while typing (in memory by default) | pass | pass |
| *Save on this device* writes one key (`judicium.rqg.saved` / `judicium.prs.saved.<mode>`) | pass | pass |
| *Clear session* empties the workspace and deletes saved copies | pass | pass |
| Export carries module, schema version, language, case ID and revision date | pass | pass |
| JSON round trip (export, clear, import) returns an equal record | pass | pass |
| Malformed JSON import is refused with a message; the open record is unchanged | pass | pass |
| Changed input marks a dependent finding for review; confirming clears the mark | pass | pass |
| Arrow keys move between tabs | pass | pass |
| No horizontal overflow at 375 px | pass | pass |
| Print layout | pass (4 pages) | pass after a fix to the evidence-matrix table |
| Module 09: author-facing file contains no confidential notes or report labels | n/a | pass |
| Module 09: start screen, three modes and empty template (5 blank rows) | n/a | pass |

## Faults found and fixed during testing

- **Late change event (Modules 08 and 09).** A field that still had focus fired a `change` event during re-rendering. It could write its old value into a record that had just been loaded or imported. Re-rendering now ignores input events. Modules 04–07 have the same pattern. There it was reachable only through scripted clicks, and it has not been changed.
- **Shared example object (Module 09).** Examples shared one "strongest reading" object, so editing one objection changed others. Each objection now receives its own copy.
- **Test key scan (Module 08).** The string-completeness test also matched `text("…")` calls and reported a missing key that was not one. The pattern was corrected.
- **Module 09 print layout.** The evidence matrix was cut off at the page edge. It now uses a fixed table layout and smaller type in print.

## Not tested

- Screen readers and other assistive technology.
- Browsers other than Chromium.
- Use by real authors, reviewers or editors.
- Accuracy of the Norwegian text, which awaits the author's review.
- Import of transfer files by Modules 01, 03 and 04, which cannot read them yet.
