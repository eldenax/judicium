// Tests for the Warrant Continuity Checker's classification rules and shared core.
// Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import "../core/i18n.js";
import "../core/record.js";
import "../modules/warrant-continuity/classify.js";
import "../modules/warrant-continuity/strings.en.js";
import "../modules/warrant-continuity/strings.nb.js";
import "../modules/warrant-continuity/examples.js";

const J = globalThis.JUDICIUM;
const W = J.wcc;

function base() {
  const w = W.newWTE("t");
  w.original.claim = "C0";
  w.original.evidence = "E0";
  w.subsequent.claim = "C1";
  W.DIMENSIONS.forEach((d) => (w.materiality[d].changed = "no"));
  w.criterion.adequate = "yes";
  w.subsequent.recordAsEvidence = "no";
  return w;
}
function withGap(w) {
  w.materiality.proposition = { changed: "yes", material: "yes", note: "" };
  return w;
}
const ids = (r) => r.rules.map((x) => x.id);

test("R0: missing claims make the transition indeterminate", () => {
  const r = W.classify(W.newWTE("x"));
  assert.equal(r.classification, "indeterminate");
  assert.ok(ids(r).includes("R0"));
});

test("R1: no material change and an adequate criterion maintain warrant", () => {
  const r = W.classify(base());
  assert.equal(r.classification, "maintained");
  assert.equal(r.evidential, "covered");
});

test("A change that is not material does not reopen the question (§6)", () => {
  const w = base();
  w.materiality.conditions = { changed: "yes", material: "no", note: "" };
  assert.equal(W.classify(w).classification, "maintained");
});

test("R2: unanswered materiality leaves the transition indeterminate", () => {
  const w = base();
  w.materiality.population.changed = "unknown";
  const r = W.classify(w);
  assert.equal(r.classification, "indeterminate");
  assert.ok(ids(r).includes("R2"));
});

test("R8: a material gap with no route chosen returns 'warrant extension required'", () => {
  const r = W.classify(withGap(base()));
  assert.equal(r.classification, "required");
});

test("R6a: relying on approval across a material gap is unsupported", () => {
  const w = withGap(base());
  w.decision.pathway = "approval";
  w.decision.authorised = "yes";
  const r = W.classify(w);
  assert.equal(r.classification, "unsupported");
  assert.ok(ids(r).includes("R6a"));
  assert.ok(ids(r).includes("R9"), "authorisation is reported as not extending warrant");
});

test("R6b: claiming existing evidence covers a material gap is unsupported", () => {
  const w = withGap(base());
  w.decision.pathway = "covered";
  assert.equal(W.classify(w).classification, "unsupported");
});

test("R9: authorisation never changes the evidential classification", () => {
  for (const auth of ["yes", "no", "unknown", ""]) {
    const w = withGap(base());
    w.decision.pathway = "approval";
    w.decision.authorised = auth;
    assert.equal(W.classify(w).classification, "unsupported", `authorised=${auth}`);
  }
  for (const auth of ["yes", "no"]) {
    const w = base();
    w.decision.authorised = auth;
    assert.equal(W.classify(w).classification, "maintained");
  }
});

test("R4: a qualifying, explained bridge covering every gap extends warrant", () => {
  const w = withGap(base());
  w.bridge.forms.validation = true;
  w.bridge.support = "tests the new claim";
  w.bridge.coverage.proposition = "yes";
  w.decision.pathway = "bridge";
  const r = W.classify(w);
  assert.equal(r.classification, "extended");
});

test("A bridge must be explained (R7c) and must cover every gap (R7a/R7b)", () => {
  const w = withGap(base());
  w.criterion.adequate = "no";
  w.bridge.forms.validation = true;
  w.bridge.coverage.proposition = "yes";
  w.bridge.coverage.criterion = "yes";
  w.decision.pathway = "bridge";
  assert.equal(W.classify(w).classification, "indeterminate"); // not explained
  w.bridge.support = "explained";
  assert.equal(W.classify(w).classification, "extended");
  w.bridge.coverage.criterion = "unknown";
  assert.equal(W.classify(w).classification, "indeterminate");
  w.bridge.coverage.criterion = "no";
  assert.equal(W.classify(w).classification, "unsupported");
});

test("A further approval of the old assessment is not a bridge (§6)", () => {
  const w = withGap(base());
  w.bridge.forms.reapproval = true;
  w.bridge.support = "the committee re-approved it";
  w.bridge.coverage.proposition = "yes";
  w.decision.pathway = "bridge";
  const r = W.classify(w);
  assert.equal(r.classification, "unsupported");
  assert.ok(r.notes.some((n) => n.key === "note.reapproval"));
});

test("R3: a narrowed claim inside the original scope", () => {
  const w = withGap(base());
  w.decision.pathway = "narrow";
  w.decision.narrowedClaim = "narrow";
  w.decision.narrowedWithin = "yes";
  assert.equal(W.classify(w).classification, "narrowed");
  w.decision.narrowedWithin = "unknown";
  assert.equal(W.classify(w).classification, "indeterminate");
  w.decision.narrowedWithin = "no";
  assert.equal(W.classify(w).classification, "indeterminate"); // falls back to the bridge, which is undetermined
});

test("R5: action under uncertainty needs every justification field", () => {
  const w = withGap(base());
  w.decision.pathway = "uncertainty";
  const u = w.decision.uncertainty;
  u.gap = "g";
  u.justification = "j";
  u.safeguards = "s";
  u.reassessment = "r";
  assert.equal(W.classify(w).classification, "indeterminate");
  u.accountable = "a";
  const r = W.classify(w);
  assert.equal(r.classification, "uncertainty");
  assert.equal(r.evidential, "gapAcknowledged", "the gap stays a gap");
});

test("An inadequate criterion and an approval record cited as evidence are gaps", () => {
  const w = base();
  w.criterion.adequate = "no";
  w.subsequent.recordAsEvidence = "yes";
  assert.deepEqual(W.gaps(w), ["criterion", "record"]);
});

test("R10 and responsibility are reported separately from the classification", () => {
  const w = base();
  w.responsibility.ownerIdentified = "no";
  const r = W.classify(w);
  assert.equal(r.classification, "maintained");
  assert.equal(r.responsibility.status, "noOwner");
  assert.ok(ids(r).includes("R10"));
});

test("R11: a transition linked from an unestablished claim is flagged", () => {
  const a = withGap(base());
  a.id = "a";
  const b = base();
  b.id = "b";
  b.from = "a";
  const all = W.classifyAll([a, b]);
  assert.equal(all.a.classification, "required");
  assert.ok(ids(all.b).includes("R11"));
});

test("classifyAll survives a link cycle", () => {
  const a = base();
  a.id = "a";
  a.from = "b";
  const b = base();
  b.id = "b";
  b.from = "a";
  const all = W.classifyAll([a, b]);
  assert.equal(Object.keys(all).length, 2);
});

test("Examples produce the outcomes they are meant to show", () => {
  const expected = {
    b1: "unsupported",
    b2: "uncertainty",
    b3: "narrowed",
    b4: "extended",
    b5: "maintained",
    r1: "required",
    r2: "unsupported",
    h1: "extended",
    e1: "narrowed",
    g1: "required",
  };
  for (const ex of W.EXAMPLES) {
    const all = W.classifyAll(ex.record.wtes);
    for (const w of ex.record.wtes) {
      assert.equal(all[w.id].classification, expected[w.id], `${ex.id}/${w.id}`);
    }
  }
});

test("No classification output contains a number used as a score", () => {
  for (const ex of W.EXAMPLES) {
    const all = W.classifyAll(ex.record.wtes);
    for (const r of Object.values(all)) {
      for (const [k, v] of Object.entries(r)) {
        assert.notEqual(typeof v, "number", `field ${k} is numeric`);
      }
    }
  }
});

test("Every English string has a Norwegian counterpart, and vice versa", () => {
  assert.deepEqual(J.i18n.missing("nb"), []);
});

test("Every rule, class, dimension and form has strings in both languages", () => {
  const keys = [
    ...W.CLASSIFICATIONS.map((c) => `class.${c}`),
    ...W.CLASSIFICATIONS.map((c) => `classDesc.${c}`),
    ...W.DIMENSIONS.map((d) => `dim.${d}`),
    ...W.BRIDGE_FORMS.map((f) => `form.${f}`),
    ...W.CAPACITIES.map((c) => `cap.${c}`),
    ...W.PATHWAYS.map((p) => `path.${p}`),
    ..."R0 R1 R2 G R3 R3b R4 R5 R5b R6a R6b R7a R7b R7c R8 R9 R10 R11".split(" ").map((r) => `rule.${r}`),
  ];
  for (const lang of ["en", "nb"]) {
    J.i18n.setLang(lang);
    for (const k of keys) assert.notEqual(J.i18n.t(k), k, `${lang}: ${k}`);
  }
  J.i18n.setLang("en");
});

test("The integrity statement and principle are verbatim", () => {
  J.i18n.setLang("en");
  assert.equal(
    J.i18n.t("disclaimer"),
    "JUDICIUM is a research-based reflective and analytical instrument. Its assessments depend on information supplied by the user. It does not independently establish the truth of claims, verify evidence, determine legal compliance or replace professional judgement."
  );
  assert.equal(
    J.i18n.t("principle.text"),
    "Institutional authorisation may confer authority to act, but cannot, by itself, extend the epistemic warrant of the claims on which action relies. It follows that a materially different application needs an evidential bridge, a narrower claim or an explicitly justified decision under uncertainty. Approval cannot substitute for that choice."
  );
});

test("Record round-trip: export, parse, discard derived, keep versions", () => {
  const rec = J.record.create("warrant-continuity", "0.1.0", { wtes: [base()] }, "t");
  J.record.snapshot(rec, "v1");
  const text = J.record.serialise(rec, { anything: true });
  const parsed = J.record.parse(text, "warrant-continuity");
  assert.ok(parsed.ok);
  assert.equal(parsed.record.derived, undefined);
  assert.equal(parsed.record.versions.length, 1);
  assert.equal(J.record.parse("{", "warrant-continuity").error, "import.notJson");
  assert.equal(J.record.parse('{"format":"x"}').error, "import.notJudicium");
  assert.equal(J.record.parse(text, "other").error, "import.otherModule");
});

test("Restoring a version snapshots the current state first", () => {
  const rec = J.record.create("m", "0", { a: 1 });
  J.record.snapshot(rec, "one");
  rec.data.a = 2;
  J.record.restore(rec, 0, "auto");
  assert.equal(rec.data.a, 1);
  assert.equal(rec.versions.length, 2);
  assert.equal(rec.versions[1].data.a, 2);
});
