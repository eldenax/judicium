// Tests for Module 09: Peer Review Second Opinion, including the six acceptance tests of the brief.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../core/i18n.js";
import "../core/record.js";
import "../core/workspace.js";
import "../modules/peer-review/classify.js";
import "../modules/peer-review/strings.en.js";
import "../modules/peer-review/strings.nb.js";
import "../modules/peer-review/examples.js";

const J = globalThis.JUDICIUM;
const P = J.prs;
const W = J.workspace;
const ex = (id) => J.record.clone(P.EXAMPLES.find((e) => e.id === id).data);
const objChecks = (c, i) => P.check(c).objections[i].result.checks.map((x) => x.id);
const caseChecks = (c) => P.check(c).checks.map((x) => x.id);

test("Acceptance 1: a universal reading of a limited claim is flagged and context requested", () => {
  const c = ex("t1");
  assert.ok(objChecks(c, 0).includes("O3"));
  c.objections[0].findings.reading.value = "supported";
  assert.ok(objChecks(c, 0).includes("O3i"), "a 'supported' reading is incompatible");
  c.objections[0].limited = "no";
  assert.ok(!objChecks(c, 0).includes("O3"));
});

test("Acceptance 2: a survey for a conceptual distinction asks for the empirical premise and stays unresolved", () => {
  const c = ex("t2");
  assert.ok(objChecks(c, 0).includes("O4"));
  c.objections[0].findings.remedy.value = "necessary";
  assert.ok(objChecks(c, 0).includes("O4i"));
  c.objections[0].findings.remedy.value = "unresolved";
  assert.ok(!objChecks(c, 0).includes("O4i"));
  c.objections[0].premise = "That committee members themselves distinguish recording from voicing.";
  assert.ok(!objChecks(c, 0).includes("O4"));
});

test("Acceptance 3: expand and shorten on different sections raise no conflict; on the same section they do", () => {
  const c = ex("t3");
  assert.ok(!caseChecks(c).includes("K1"));
  assert.equal(c.objections.length, 2, "both requests are preserved");
  c.objections[1].section = "methods";
  assert.ok(caseChecks(c).includes("K1"));
});

test("Acceptance 4: a repeated assertion is stored twice as one shared issue without independent grounds", () => {
  const c = ex("t4");
  const r = P.check(c);
  assert.equal(c.objections.length, 2);
  assert.equal(r.issues.length, 1);
  const k2 = r.checks.find((x) => x.id === "K2");
  assert.ok(k2);
  assert.equal(k2.params.n, 2);
  // Comments within one report are not counted as repetition across reports.
  c.objections[1].report = "Report A";
  assert.ok(!caseChecks(c).includes("K2"));
});

test("Acceptance 5: a correction only in the discussion keeps the abstract open", () => {
  const c = ex("t5");
  const r = P.check(c).objections[0].result.checks;
  const v1 = r.find((x) => x.id === "V1");
  assert.deepEqual(v1.params.items, ["abstract"]);
  assert.ok(r.some((x) => x.id === "V3"), "the revision is not yet verified");
  c.objections[0].findings.response.value = "resolved";
  assert.ok(objChecks(c, 0).includes("V2"), "'resolved' is incompatible while the abstract is unchanged");
  assert.equal(P.remaining(c).length, 1);
});

test("Acceptance 6: the author-facing export contains no confidential notes or reviewer identifiers, including metadata", () => {
  for (const id of ["t4", "t5", "demo"]) {
    const c = ex(id);
    c.objections.forEach((o) => {
      o.confidential = "SECRET-NOTE";
      o.report = "Reviewer Jane Doe";
    });
    const rec = J.record.create("peer-review", "0.1.0", c, "Title naming Reviewer Jane Doe");
    const text = JSON.stringify(P.authorFacing(c, "en", rec.modified));
    assert.ok(!text.includes("SECRET-NOTE"), id);
    assert.ok(!text.includes("Jane Doe"), id);
    assert.ok(!text.includes("Title naming"), id);
    const obj = JSON.parse(text);
    for (const k of ["module", "schemaVersion", "language", "caseId", "revisionDate"]) assert.ok(k in obj, k);
    assert.ok(!("versions" in obj) && !("title" in obj) && !("id" in obj));
    for (const item of obj.items) assert.ok(!("report" in item) && !("confidential" in item) && !("findings" in item));
  }
});

test("Demonstration: the abstract still says 'suppressed dissent', so the objection stays open", () => {
  const c = ex("demo");
  const a = c.objections.find((o) => o.id === "o1a");
  assert.deepEqual(P.openLocations(a), ["abstract"]);
  assert.ok(P.remaining(c).some((o) => o.id === "o1a"));
  // The original comment is preserved and its two sentences are separate objections.
  assert.equal(c.objections[0].wording, "The causal claim is unsupported. Interview every committee member.");
  assert.equal(c.objections.filter((o) => o.parentId === "o1").length, 2);
  assert.ok(!objChecks(c, 0).includes("O1"), "the compound comment has been split");
});

test("Demonstration: narrowing throughout resolves the issue; the causal question is recorded as remaining", () => {
  const c = ex("narrowed");
  const a = c.objections.find((o) => o.id === "o1a");
  assert.deepEqual(P.openLocations(a), []);
  assert.ok(!P.remaining(c).some((o) => o.id === "o1a"));
  assert.match(a.uncertainty, /causal question remains unanswered/);
});

test("Manuscript §4 variant: clarifying the methods while the abstract keeps the verb leaves it open", () => {
  const c = ex("methods");
  const i = c.objections.findIndex((o) => o.id === "o1a");
  assert.ok(objChecks(c, i).includes("V1"));
});

test("Manuscript §5 variant: an objection rebutted with evidence is not reopened by the unchanged wording", () => {
  const c = ex("withdrawn");
  const i = c.objections.findIndex((o) => o.id === "o1a");
  assert.ok(!objChecks(c, i).includes("V1"));
  assert.ok(!P.remaining(c).some((o) => o.id === "o1a"));
});

test("A missing passage leaves the reading unresolved", () => {
  const c = ex("t3");
  const r = P.check(c).objections[0].result;
  assert.ok(r.open.some((x) => x.key === "out.passage"));
  c.objections[0].findings.reading.value = "supported";
  assert.ok(objChecks(c, 0).includes("O2"));
  c.objections[0].findings.reading.value = "insufficient";
  assert.ok(!objChecks(c, 0).includes("O2"));
});

test("Findings need a reason and a passage reference; a changed input marks them for review", () => {
  const c = ex("t1");
  const o = c.objections[0];
  o.findings.objection.value = "unsupported";
  let ids = objChecks(c, 0);
  assert.ok(ids.includes("O5") && ids.includes("O6"));
  o.findings.objection.reason = "The passage limits the claim to one committee.";
  o.findings.objection.ref = "Results, para. 2";
  W.stamp(o.findings.objection, P.findingInputs(c, o, "objection"));
  ids = objChecks(c, 0);
  assert.ok(!ids.includes("O5") && !ids.includes("O6") && !ids.includes("O11"));
  o.passage = "In the two committees studied, …";
  assert.ok(objChecks(c, 0).includes("O11"));
});

test("Incompatible entries: substantiated objection on a contradicted reading, or without grounds", () => {
  const c = ex("t1");
  const o = c.objections[0];
  o.findings.objection.value = "substantiated";
  o.findings.reading.value = "contradicted";
  const ids = objChecks(c, 0);
  assert.ok(ids.includes("O7"));
  assert.ok(ids.includes("O8"));
});

test("Recommendations are never averaged; missing rationale and unlinked recommendations are flagged", () => {
  const c = ex("t4");
  c.recommendations = [
    Object.assign(P.newRecommendation("r1"), { report: "Report A", recommendation: "reject" }),
    Object.assign(P.newRecommendation("r2"), { report: "Report B", recommendation: "minor", rationale: "Presentation only.", objections: { x: true } }),
  ];
  const r = P.check(c);
  assert.ok(r.checks.some((x) => x.id === "K3" && x.params.rec === "r1"));
  assert.ok(r.checks.some((x) => x.id === "K4" && x.params.rec === "r1"));
  assert.ok(!r.checks.some((x) => x.params && x.params.rec === "r2"));
  assert.ok(!("recommendation" in r) && !("average" in r) && !("score" in r));
});

test("Transfers are minimal; confidential notes travel only when asked", () => {
  const c = ex("t4");
  c.objections[0].transfer = "inference";
  const t = P.transfer(c, "warrant-continuity", false);
  assert.equal(t.items.length, 1);
  assert.deepEqual(Object.keys(t.items[0]).sort(), ["claim", "grounds", "location", "objection", "passage"]);
  assert.ok(!JSON.stringify(t).includes("confidential note"));
  assert.ok(!JSON.stringify(t).includes("Report A"));
  const t2 = P.transfer(c, "warrant-continuity", true);
  assert.ok("confidential" in t2.items[0]);
  assert.equal(P.transfer(c, "question-genealogy", false).items.length, 0);
  assert.equal(P.transfer(c, "nowhere"), null);
});

test("Export metadata and exact JSON round trip; malformed imports are rejected", () => {
  J.i18n.setLang("nb");
  const rec = J.record.create("peer-review", "0.1.0", ex("demo"), "Round trip");
  const text = W.exportText(rec, P.SCHEMA, { checks: [] });
  const obj = JSON.parse(text);
  assert.equal(obj.module, "peer-review");
  assert.equal(obj.schemaVersion, "prs-1");
  assert.equal(obj.language, "nb");
  assert.equal(obj.caseId, "demo-committee-minutes");
  assert.equal(obj.revisionDate, rec.modified);
  const back = W.parse(text, "peer-review", P.validate);
  assert.ok(back.ok);
  assert.deepEqual(back.record.data, rec.data);
  J.i18n.setLang("en");
  assert.equal(W.parse("{oops", "peer-review", P.validate).error, "import.notJson");
  const bad = J.record.create("peer-review", "0.1.0", { mode: "editor", claims: [], objections: "x", recommendations: [] }, "");
  assert.equal(W.parse(J.record.serialise(bad), "peer-review", P.validate).error, "import.malformed");
  const badMode = J.record.create("peer-review", "0.1.0", { mode: "admin", claims: [], objections: [], recommendations: [] }, "");
  assert.equal(W.parse(J.record.serialise(badMode), "peer-review", P.validate).error, "import.malformed");
});

test("Both languages define every key; notices are verbatim; the label is 'Conceptual prototype'", () => {
  assert.deepEqual(J.i18n.missing("nb"), []);
  J.i18n.setLang("en");
  assert.equal(
    J.i18n.t("notice"),
    "This prototype organises a second reading of the material supplied. It cannot establish reviewer motives, detect AI authorship, certify fairness or determine publishability. A qualified human reader remains responsible for the assessment."
  );
  assert.equal(J.i18n.t("status.prototype"), "Conceptual prototype");
  const src = readFileSync(new URL("../modules/peer-review/app.js", import.meta.url), "utf8");
  const keys = [...src.matchAll(/[^\w.]t\("([a-zA-Z0-9.]+)"/g)].map((m) => m[1]).filter((k) => !k.endsWith("."));
  for (const k of keys) assert.ok(J.i18n.has(k), k);
  for (const id of ["O0", "O1", "O2", "O3", "O3i", "O4", "O4i", "O5", "O6", "O7", "O8", "O11", "V1", "V2", "V3", "K1", "K2", "K3", "K4"]) assert.ok(J.i18n.has("chk." + id), id);
  for (const d of P.DIM_KEYS) for (const v of P.DIMENSIONS[d]) assert.ok(J.i18n.has("val." + d + "." + v), d + v);
});

test("Workspaces are separate, nothing is saved automatically and nothing is sent", () => {
  const src = readFileSync(new URL("../modules/peer-review/app.js", import.meta.url), "utf8");
  assert.equal([...src.matchAll(/Wk\.save\(/g)].length, 1);
  assert.match(src, /"judicium\.prs\.saved\." \+ mode/);
  assert.ok(!/setInterval|record\.store\.save/.test(src));
  assert.ok(!/fetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(src));
});
