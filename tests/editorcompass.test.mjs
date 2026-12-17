// Tests for Module 03: Editor Compass (one material objection, built from the revised manuscript M9 only).
// The four capacities are recorded side by side and never combined; the software writes no judgement.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../core/i18n.js";
import "../core/record.js";
import "../core/workspace.js";
import "../modules/editor-compass/classify.js";
import "../modules/editor-compass/strings.en.js";
import "../modules/editor-compass/strings.nb.js";
import "../modules/editor-compass/examples.js";
import "../modules/peer-review/classify.js";

const J = globalThis.JUDICIUM;
const E = J.edc;
const W = J.workspace;
const ex = () => J.record.clone(E.EXAMPLES[0].data);
const ids = (c) => E.check(c).checks.map((x) => x.id);
const blank = () => E.newCase("t");

test("the manuscript's four capacities, in order, and what each failure calls for", () => {
  assert.deepEqual(E.CAPACITIES, ["reconstruction", "discrimination", "defense", "revision"]);
  assert.deepEqual(E.CALLS_FOR, { reconstruction: null, discrimination: "comparison", defense: "evidence", revision: "change" });
});

test("the check result carries no total, score or combined rating of the capacities", () => {
  const r = E.check(ex());
  assert.deepEqual(Object.keys(r).sort(), ["checks", "dependent", "open", "unresolved"]);
  const src = readFileSync(new URL("../modules/editor-compass/classify.js", import.meta.url), "utf8");
  assert.doesNotMatch(src, /score|percent|weight|total/i);
});

test("an empty worksheet raises open questions only", () => {
  const r = E.check(blank());
  assert.deepEqual(r.checks, []);
  const keys = r.open.map((x) => x.key);
  for (const k of ["out.sentence", "out.location", "out.objection", "out.status", "out.undertakes", "out.stopping", "out.uses", "out.decision", "out.preparedBy"]) assert.ok(keys.includes(k), k);
  assert.equal(keys.filter((k) => k === "out.capacity").length, 4);
});

test("a condition of publication needs a warrant and a stopping condition (W1, W2, S1)", () => {
  const c = blank();
  c.objection.status = "condition";
  assert.deepEqual(ids(c), ["W1", "S1"]);
  c.warrant = { inference: "a", difficulty: "b", difference: "c" };
  c.stopping.furtherIssue = "the further issue";
  assert.deepEqual(ids(c), []);
  c.objection.undertakes = "proposes";
  assert.deepEqual(ids(c), ["W2"]);
  c.objection.status = "question";
  assert.deepEqual(ids(c), []);
});

test("capacity checks: evident needs a place, revision is inapplicable only after a defense (C1, C2)", () => {
  const c = blank();
  c.capacities.discrimination.shown = "evident";
  assert.deepEqual(E.check(c).checks, [{ id: "C1", params: { cap: "discrimination" } }]);
  c.capacities.discrimination.where = "reply, point 2";
  c.capacities.revision.shown = "na";
  assert.deepEqual(ids(c), ["C2"]);
  c.capacities.defense = { shown: "evident", where: "reply, point 3", note: "" };
  assert.deepEqual(ids(c), []);
});

test("closure is checked against the capacities and the reach of the correction (D1–D8)", () => {
  const c = blank();
  c.closure.decision = "justified";
  assert.deepEqual(ids(c), ["D1", "D8"]);
  c.stopping.narrowing = "narrow it";
  c.closure.decision = "corrected";
  assert.deepEqual(ids(c), ["D2", "D6"]);
  c.capacities.revision = { shown: "evident", where: "abstract", note: "" };
  c.uses = [Object.assign(E.newUse("u1"), { location: "abstract", depends: "yes", state: "consistent" }), Object.assign(E.newUse("u2"), { location: "recommendation", depends: "yes", state: "unverified" })];
  assert.deepEqual(E.check(c).checks, [{ id: "D3", params: { n: 1 } }]);
  c.uses[1].state = "consistent";
  assert.deepEqual(ids(c), []);
  c.closure.decision = "open";
  assert.deepEqual(ids(c), ["D4"]);
  c.closure.fact = "a fact";
  c.closure.relyOnProduction = "yes";
  assert.deepEqual(ids(c), ["D5"]);
  c.closure.decision = "reject";
  assert.deepEqual(ids(c), ["D7"]);
  c.closure.declined = "yes";
  assert.deepEqual(ids(c), []);
});

test("attribution is kept separate (A1) and does not change the closure checks", () => {
  const c = ex();
  const before = ids(c);
  c.attribution.discrepancy = "yes";
  assert.deepEqual(ids(c), before.concat(["A1"]));
  assert.ok(E.check(c).open.some((x) => x.key === "out.invited"));
  c.attribution.personClaim = "A named coauthor checked both instructions before submission.";
  c.attribution.evidence = "The coauthor says access to the second was granted during revision.";
  c.attribution.invited = "yes";
  assert.deepEqual(ids(c), before);
});

test("the example follows the manuscript's second exchange and raises no check", () => {
  const c = ex();
  const r = E.check(c);
  assert.deepEqual(r.checks, []);
  assert.equal(c.sentence.text, "The reform suppressed dissent.");
  assert.equal(c.capacities.reconstruction.shown, "evident");
  assert.equal(c.capacities.revision.shown, "notEvident");
  assert.equal(r.dependent, 3);
  assert.equal(r.unresolved, 3);
  assert.equal(c.closure.letter, J.i18n.t("about.letterText"));
});

test("the transfer from Module 09 is read and one item fills the first stage only", () => {
  const P = J.prs;
  const tr = { format: "judicium-transfer", from: "peer-review", to: "authorship-answerability", caseId: "pr-1",
    items: [{ claim: "C", passage: "The reform suppressed dissent.", location: "Abstract", objection: "O", grounds: "G", confidential: "secret" }, null] };
  const r = E.readTransfer(tr);
  assert.equal(r.items.length, 1);
  const c = E.applyItem(blank(), r.caseId, r.items[0]);
  assert.deepEqual(c.origin, { caseId: "pr-1", from09: true });
  assert.equal(c.sentence.text, "The reform suppressed dissent.");
  assert.equal(c.objection.confidential, "secret");
  assert.equal(c.capacities.defense.shown, "");
  assert.equal(c.closure.decision, "");
  assert.equal(E.readTransfer({ format: "x" }).error, "transfer.notTransfer");
  assert.equal(E.readTransfer(Object.assign({}, tr, { to: "question-genealogy" })).error, "transfer.wrongTarget");
  assert.equal(E.readTransfer(Object.assign({}, tr, { items: 1 })).error, "transfer.malformed");
  assert.ok(P, "Module 09 logic is loaded");
});

test("export and import round-trip; malformed data is refused", () => {
  const rec = J.record.create(E.MODULE, "0.1.0", ex(), "t");
  const res = W.parse(W.exportText(rec, E.SCHEMA, {}), E.MODULE, E.validate);
  assert.ok(res.ok);
  assert.deepEqual(res.record.data, rec.data);
  assert.equal(E.validate({ sentence: {} }), "import.malformed");
  assert.equal(E.validate(null), "import.noData");
});

test("every string used by the logic exists in English and Norwegian, and the key sets match", () => {
  const en = J.i18n.missing("en"), nb = J.i18n.missing("nb");
  assert.deepEqual(en, []);
  assert.deepEqual(nb, []);
  const c = blank();
  c.objection.status = "condition";
  c.closure.decision = "open";
  c.capacities.defense.shown = "evident";
  c.attribution.discrepancy = "yes";
  const r = E.check(c);
  for (const lang of ["en", "nb"]) {
    J.i18n.setLang(lang);
    for (const x of r.checks) assert.doesNotMatch(J.i18n.t("chk." + x.id), /^chk\./);
    for (const x of r.open) assert.doesNotMatch(J.i18n.t(x.key), /^out\./);
  }
  J.i18n.setLang("en");
});
