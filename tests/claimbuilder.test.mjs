// Tests for Module 01: Academic Claim Builder (structured worksheet).
// The software must write no content: the layout contains only the user's words, numbering and the skills' markers.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import "../core/i18n.js";
import "../core/record.js";
import "../core/workspace.js";
import "../modules/claim-builder/classify.js";
import "../modules/claim-builder/strings.en.js";
import "../modules/claim-builder/strings.nb.js";
import "../modules/claim-builder/examples.js";

const J = globalThis.JUDICIUM;
const C = J.acb;
const W = J.workspace;
const ex = () => J.record.clone(C.EXAMPLES[0].data);
const ids = (c) => C.check(c).checks.map((x) => x.id);
const L = {
  thesis: "Thesis", form: "Form", support: "Support for premises", objections: "Objections", against: "Against", reply: "Reply", concedes: "Concedes", verdict: "Verdict", weightiest: "Carries most weight", inferenceTarget: "the inference",
  inference: { deductive: "Deductive", abductive: "Abductive", inductive: "Inductive", analogical: "Analogical" },
  supportKind: { definition: "A definition", intuition: "An intuition or case", empirical: "An empirical finding", argument: "Another argument" },
};

test("the skills' categories are carried over exactly", () => {
  assert.deepEqual(C.KINDS, ["conceptual", "normative", "empirical", "metaphysical", "interpretive"]);
  assert.deepEqual(C.TYPES, ["E", "A", "Q", "D", "N", "C"]);
  assert.deepEqual(C.STATUS, ["covered", "check", "missing", "notneeded"]);
  assert.equal(C.CONTRIB.length, 7);
  assert.equal(C.MARK_SOURCE, "[SOURCE NEEDED]");
  assert.equal(C.MARK_NOVELTY, "[CHECK: novelty against the wider literature]");
});

test("sentence counting tolerates abbreviations and initials", () => {
  assert.equal(C.sentences(""), 0);
  assert.equal(C.sentences("One claim, e.g. this one."), 1);
  assert.equal(C.sentences("As J. S. Mill said. Then more."), 2);
  assert.equal(C.sentences("No full stop"), 1);
  assert.equal(C.sentences("A. B? C!"), 2);
});

test("an empty worksheet raises open questions, not checks", () => {
  const r = C.check(C.newCase("t"));
  assert.deepEqual(r.checks, []);
  const keys = r.open.map((x) => x.key);
  ["out.stated", "out.thesis", "out.kind", "out.scope", "out.premises", "out.conclusion", "out.inference", "out.objections", "out.weightiest", "out.candidates", "out.main", "out.rows"].forEach((k) => assert.ok(keys.includes(k), k));
});

test("build-argument: thesis, ambiguity, terms and premises", () => {
  const c = C.newCase("t");
  c.claim.ambiguous = "yes";
  c.claim.thesis = "First sentence. Second sentence.";
  c.terms.push(Object.assign(C.newTerm("t1"), { term: "warrant" }));
  c.premises[0].text = "One. Two.";
  c.premises[0].needsSource = "yes";
  const r = ids(c);
  ["B1", "B2", "B3", "A1", "A2"].forEach((k) => assert.ok(r.includes(k), k));
  c.premises[0].citation = "Author (2020)";
  assert.ok(!ids(c).includes("A2"));
});

test("objections: target, reply, concession and unconfirmed attribution", () => {
  const c = C.newCase("t");
  c.objections = [Object.assign(C.newObjection("o1"), { text: "X", target: "gone", attribution: "Someone" }), Object.assign(C.newObjection("o2"), { text: "Y", target: "p-1", reply1: "R", concedes: "yes" })];
  const r = ids(c);
  ["O1", "O2", "O3", "O4"].forEach((k) => assert.ok(r.includes(k), k));
  c.objections.push(C.newObjection("o3"), C.newObjection("o4"));
  c.objections[2].text = "Z";
  c.objections[3].text = "W";
  assert.ok(ids(c).includes("O5"));
});

test("state-contribution: promise not contribution, mismatch and statement lengths", () => {
  const c = ex();
  const r = C.check(c);
  const got = r.checks.map((x) => x.id);
  assert.ok(got.includes("K2")); // candidate 2 is not argued for
  assert.ok(got.includes("K5")); // framing mismatch
  c.contribution.main = "cand-2";
  assert.ok(ids(c).includes("K4"));
  c.contribution.paragraph = "One. Two.";
  assert.ok(C.check(c).checks.some((x) => x.id === "K7" && x.params.n === 2));
  c.contribution.paragraph = "One. Two. Three.";
  assert.ok(!ids(c).includes("K7"));
  c.contribution.abstract = "One. Two. Three. Four.";
  assert.ok(ids(c).includes("K8"));
});

test("map-claims-to-sources: the status rules", () => {
  const c = C.newCase("t");
  const row = (o) => Object.assign(C.newRow(), { claim: "x" }, o);
  const rc = (o) => C.rowChecks(c, row(o));
  assert.deepEqual(rc({ type: "A", status: "covered", seen: true }), ["M1", "M4"]);
  assert.deepEqual(rc({ type: "Q", citation: "Author", status: "covered", seen: true }), ["M2"]);
  assert.deepEqual(rc({ type: "Q", citation: "Author", locator: "p. 3", status: "covered", seen: true }), []);
  assert.deepEqual(rc({ type: "E", citation: "Author", status: "covered", seen: false }), ["M3"]);
  assert.deepEqual(rc({ type: "E", status: "notneeded", reason: "r" }), ["M5"]);
  assert.deepEqual(rc({ type: "N", status: "notneeded" }), ["M6"]);
  assert.deepEqual(rc({ type: "E", citation: "Author", status: "missing" }), ["M7"]);
  assert.deepEqual(rc({ type: "E", status: "check" }), ["M8"]);
  assert.deepEqual(rc({ type: "C", status: "notneeded", reason: "Textbook knowledge." }), []);
  // A source chosen from the list counts as a citation.
  c.sources.push(Object.assign(C.newSource("s1"), { author: "A" }));
  assert.deepEqual(rc({ type: "E", sourceId: "s1", status: "missing" }), ["M7"]);
});

test("counts and priority follow the skill's report", () => {
  const c = ex();
  assert.deepEqual(C.counts(c), { covered: 0, check: 1, missing: 1, notneeded: 1, unset: 0 });
  assert.deepEqual(C.priority(c).map((r) => r.id), ["row-1", "row-2"]);
});

test("the layout contains only the user's words, numbering and markers", () => {
  const c = ex();
  const out = C.layout(c, L);
  assert.ok(out.startsWith("Thesis: " + c.claim.thesis));
  assert.ok(out.includes("P3. " + c.premises[2].text + " [added premise]"));
  assert.ok(out.includes("- P1: A definition · What journal disclosure templates ask for. [SOURCE NEEDED]"));
  assert.ok(out.includes("C.  " + c.conclusion));
  assert.ok(out.includes("1. Against P2: " + c.objections[0].text));
  assert.ok(out.includes("2. Against the inference: "));
  // Every word in the layout comes from the entries or the labels.
  const allowed = new Set(
    [JSON.stringify(c), JSON.stringify(L), "[SOURCE NEEDED] [added premise] [CHECK] C. P1 P2 P3 1. 2. ( ) : · ;"].join(" ").toLowerCase().match(/[\p{L}\d]+/gu)
  );
  out.toLowerCase().match(/[\p{L}\d]+/gu).forEach((w) => assert.ok(allowed.has(w), "unexpected word: " + w));
  // An empty worksheet lays out empty fields; nothing is filled in.
  const empty = C.layout(C.newCase("t"), L);
  assert.equal(empty, "Thesis: \n\nC.  \nForm: \n\nSupport for premises\n\nVerdict: ");
});

test("transfer from Module 08: accepted, merged without duplicates, and rejected when misaddressed", () => {
  const file = { format: "judicium-transfer", from: "question-genealogy", to: "academic-claim-builder", caseId: "q1", approved: false, question: "Q?", evidence: [{ author: "A", title: "T", date: "2001", identifier: "", locator: "p. 2" }] };
  const tr = C.readTransfer(file);
  assert.ok(!tr.error);
  const c = C.newCase("t");
  C.applyTransfer(c, tr);
  C.applyTransfer(c, C.readTransfer(file));
  assert.equal(c.sources.length, 1);
  assert.equal(c.sources[0].from08, true);
  assert.equal(c.origin.question, "Q?");
  assert.ok(ids(c).includes("T1"));
  assert.equal(C.readTransfer({ ...file, to: "warrant-continuity" }).error, "transfer.wrongTarget");
  assert.equal(C.readTransfer({ format: "judicium-record" }).error, "transfer.notTransfer");
  assert.equal(C.readTransfer({ ...file, evidence: "x" }).error, "transfer.malformed");
});

test("the example is invented, invents no reference and round-trips through export", () => {
  const e = C.EXAMPLES[0];
  assert.match(e.title.en, /^Invented example/);
  assert.equal(e.data.sources.length, 0);
  e.data.rows.filter((r) => r.type === "A").forEach((r) => assert.equal(r.citation, "[SOURCE NEEDED]"));
  const rec = J.record.create("academic-claim-builder", "0.1.0", J.record.clone(e.data), "x");
  const res = W.parse(W.exportText(rec, C.SCHEMA, {}), "academic-claim-builder", C.validate);
  assert.ok(res.ok);
  assert.deepEqual(res.record.data, e.data);
});

test("import validation", () => {
  assert.equal(C.validate(null), "import.noData");
  assert.equal(C.validate({}), "import.malformed");
  assert.equal(C.validate({ claim: {}, rows: {} }), "import.malformed");
  assert.equal(C.validate({ claim: {} }), null);
});

test("no numerical score in any string, and every English key has a Norwegian string", () => {
  assert.deepEqual(J.i18n.missing("nb"), []);
  for (const l of ["en", "nb"]) {
    J.i18n.setLang(l);
    ["panel.heading", "panel.map", "about.checksText"].forEach((k) => assert.ok(!/%|score|poeng/i.test(J.i18n.t(k)), k));
  }
  J.i18n.setLang("en");
});
