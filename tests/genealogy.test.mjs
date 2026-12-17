// Tests for Module 08: Research Question Genealogy, including the five acceptance tests of the brief.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../core/i18n.js";
import "../core/record.js";
import "../core/workspace.js";
import "../modules/question-genealogy/classify.js";
import "../modules/question-genealogy/strings.en.js";
import "../modules/question-genealogy/strings.nb.js";
import "../modules/question-genealogy/examples.js";

const J = globalThis.JUDICIUM;
const Q = J.rqg;
const W = J.workspace;
const ex = (id) => J.record.clone(Q.EXAMPLES.find((e) => e.id === id).data);
const checkIds = (c) => Q.check(c).checks.map((x) => x.id);

test("Acceptance 1: differently named questions with identical answer conditions ask for a substantive difference", () => {
  const c = ex("t1");
  const ids = checkIds(c);
  assert.ok(ids.includes("C1"));
  assert.ok(ids.includes("C2"));
  c.comparison.difference = "A case where the grounds are available but cannot be challenged.";
  c.comparison.same.answer = "no";
  assert.ok(!checkIds(c).includes("C1"));
  assert.ok(!checkIds(c).includes("C2"));
});

test("Acceptance 2: the same word for different objects keeps the distinction", () => {
  const c = ex("t2");
  const r = Q.check(c);
  const t1 = r.checks.filter((x) => x.id === "T1");
  assert.equal(t1.length, 1);
  assert.equal(t1[0].params.term, "responsibility");
  assert.ok(!r.checks.some((x) => x.id === "T2"));
  // Without a recorded judgement, the software asks rather than assuming continuity.
  c.links = [];
  assert.ok(checkIds(c).includes("T2"));
  assert.ok(!checkIds(c).includes("T1"));
});

test("Acceptance 3: an earlier uncited parallel changes the timeline but creates no influence", () => {
  const c = ex("t3");
  const before = c.links.map((l) => [l.from, l.to, l.type]);
  const tl = Q.timeline(c);
  assert.equal(tl.earliest, "t3c");
  assert.deepEqual(c.links.map((l) => [l.from, l.to, l.type]), before);
  assert.ok(!c.links.some((l) => l.from === "t3c" || l.to === "t3c"));
  // Removing the parallel restores the earlier ordering.
  c.sources = c.sources.filter((s) => s.id !== "t3c");
  assert.equal(Q.timeline(c).earliest, "t3a");
});

test("Acceptance 4: removing the only supporting passage returns the relationship to review", () => {
  const c = ex("t4");
  assert.equal(Q.linkStatus(c, c.links[0]).status, "supported");
  c.links[0].passage = "";
  const st = Q.linkStatus(c, c.links[0]);
  assert.equal(st.status, "review");
  assert.ok(st.reasons.some((r) => r.id === "L2"));
});

test("Acceptance 5: no sources keeps the result at insufficient coverage, whatever is selected", () => {
  const c = ex("t5");
  const r = Q.check(c);
  assert.equal(r.novelty, "coverage");
  assert.ok(r.checks.some((x) => x.id === "F2"));
  const blank = Q.newCase("b");
  assert.equal(Q.check(blank).novelty, "coverage");
  // A search alone is not coverage; an inspected source is also needed.
  blank.searches.push(Q.newSearch("s"));
  assert.equal(Q.check(blank).novelty, "coverage");
});

test("Chronological precedence never establishes influence; a later 'source' is flagged", () => {
  const c = ex("t3");
  c.links[0].trace = "";
  assert.equal(Q.linkStatus(c, c.links[0]).status, "review");
  const l = Q.newLink("x");
  Object.assign(l, { from: "t3b", to: "t3a", type: "influence", passage: "p", trace: "t", reason: "r" });
  c.links.push(l);
  assert.ok(Q.linkStatus(c, l).reasons.some((r) => r.id === "L7"));
});

test("Every outcome confirming the premise asks for reformulation and flags findings", () => {
  const c = ex("worked");
  c.question.everyOutcomeConfirms = "yes";
  c.findings.dispute.on = true;
  const ids = checkIds(c);
  assert.ok(ids.includes("Q2"));
  assert.ok(ids.includes("F3"));
});

test("Compound question without a split is flagged; a split part clears it", () => {
  const c = Q.newCase("c");
  c.question.components.causal = true;
  c.question.components.normative = true;
  assert.ok(checkIds(c).includes("Q1"));
  c.revisions.push(Object.assign(Q.newRevision("r"), { text: "Part", reason: "split", part: true }));
  assert.ok(!checkIds(c).includes("Q1"));
});

test("Equivalence with originality language in the contribution is flagged", () => {
  const c = ex("t1");
  c.findings.equivalent.on = true;
  c.findings.equivalent.reason = "Same answer conditions.";
  c.decision.contribution = "This is the first account of contestability.";
  assert.ok(checkIds(c).includes("F4"));
});

test("A changed input marks dependent judgements for review", () => {
  const c = ex("t4");
  const l = c.links[0];
  W.stamp(l, Q.linkInputs(l));
  assert.ok(!W.stale(l, Q.linkInputs(l)));
  l.passage = "[Test passage: G, p. 13.]";
  assert.ok(W.stale(l, Q.linkInputs(l)));
  assert.ok(Q.linkStatus(c, l).reasons.some((r) => r.id === "L8"));
  c.decision.approved = true;
  W.stamp(c.decision, Q.decisionInputs(c));
  assert.ok(!checkIds(c).includes("D1"));
  c.sources[0].paraphrase = "changed";
  assert.ok(checkIds(c).includes("D1"));
});

test("No score anywhere: the check result holds no numbers about novelty", () => {
  for (const e of Q.EXAMPLES) {
    const r = Q.check(e.data);
    assert.ok(["coverage", "recorded", "open"].includes(r.novelty));
    assert.equal(typeof r.novelty, "string");
    assert.ok(!("score" in r));
  }
});

test("Export carries module, schema version, language, case ID and revision date; round trip is exact", () => {
  J.i18n.setLang("nb");
  const rec = J.record.create("question-genealogy", "0.1.0", ex("t2"), "Round trip");
  const text = W.exportText(rec, Q.SCHEMA, { checks: ["T1"] });
  const obj = JSON.parse(text);
  assert.equal(obj.module, "question-genealogy");
  assert.equal(obj.schemaVersion, "rqg-1");
  assert.equal(obj.language, "nb");
  assert.equal(obj.caseId, "test-2-shared-word");
  assert.equal(obj.revisionDate, rec.modified);
  const back = W.parse(text, "question-genealogy", Q.validate);
  assert.ok(back.ok);
  assert.deepEqual(back.record.data, rec.data);
  assert.equal(back.record.derived, undefined, "derived checks are not read back");
  J.i18n.setLang("en");
});

test("Malformed and foreign imports are rejected", () => {
  assert.equal(W.parse("{not json", "question-genealogy", Q.validate).error, "import.notJson");
  assert.equal(W.parse(JSON.stringify({ format: "other" }), "question-genealogy", Q.validate).error, "import.notJudicium");
  const rec = J.record.create("question-genealogy", "0.1.0", { question: "x", sources: "y" }, "");
  assert.equal(W.parse(J.record.serialise(rec), "question-genealogy", Q.validate).error, "import.malformed");
  const other = J.record.create("formation-compass", "0.1.0", {}, "");
  assert.equal(W.parse(J.record.serialise(other), "question-genealogy", Q.validate).error, "import.otherModule");
});

test("Imported data is coerced to plain values and prototype keys are dropped", () => {
  const rec = J.record.create("question-genealogy", "0.1.0", ex("t5"), "");
  const text = J.record.serialise(rec).replace('"question": {', '"__proto__": {"polluted": true}, "question": {');
  const back = W.parse(text, "question-genealogy", Q.validate);
  assert.ok(back.ok);
  assert.equal({}.polluted, undefined);
});

test("Transfers are minimal and carry no notes", () => {
  const c = ex("worked");
  const to01 = Q.transfer(c, "academic-claim-builder");
  assert.equal(to01.question, c.revisions[0].text);
  assert.equal(to01.approved, false);
  assert.deepEqual(to01.evidence, [], "unverified leads are not sent as evidence");
  const c4 = ex("t4");
  c4.links[0].passage = "";
  const to04 = Q.transfer(c4, "warrant-continuity");
  assert.equal(to04.steps.length, 1);
  assert.deepEqual(Object.keys(to04.steps[0]).sort(), ["from", "passage", "reason", "to", "type"]);
});

test("Both languages define every key, and the notice is verbatim", () => {
  assert.deepEqual(J.i18n.missing("nb"), []);
  J.i18n.setLang("en");
  assert.equal(
    J.i18n.t("notice"),
    "This report describes the sources examined. Earlier formulations, independent traditions and contrary evidence may remain undiscovered."
  );
  assert.equal(
    J.i18n.t("disclaimer"),
    "JUDICIUM is a research-based reflective and analytical instrument. Its assessments depend on information supplied by the user. It does not independently establish the truth of claims, verify evidence, determine legal compliance or replace professional judgement."
  );
  assert.equal(J.i18n.t("status.prototype"), "Conceptual prototype");
});

test("Every string key used by the interface exists", () => {
  const src = readFileSync(new URL("../modules/question-genealogy/app.js", import.meta.url), "utf8");
  const keys = [...src.matchAll(/[^\w.]t\("([a-zA-Z0-9.]+)"/g)].map((m) => m[1]).filter((k) => !k.endsWith("."));
  for (const k of keys) assert.ok(J.i18n.has(k), k);
  for (const id of ["Q1", "Q2", "Q3", "S1", "S2", "S3", "L", "L0", "L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8", "T1", "T2", "C1", "C2", "C3", "F1", "F2", "F3", "F4", "D1"])
    assert.ok(J.i18n.has("chk." + id), id);
});

test("No autosave: the module writes to storage only from the explicit save action", () => {
  const src = readFileSync(new URL("../modules/question-genealogy/app.js", import.meta.url), "utf8");
  const saves = [...src.matchAll(/Wk\.save\(/g)].length;
  assert.equal(saves, 1);
  assert.ok(!/setInterval|record\.store\.save/.test(src));
  assert.ok(!/fetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(src));
});
