// Tests for Module 06: Indicator Integrity Compass.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import "../core/i18n.js";
import "../core/record.js";
import "../modules/warrant-continuity/classify.js";
import "../modules/warrant-continuity/examples.js";
import "../modules/answerability-audit/classify.js";
import "../modules/answerability-audit/examples.js";
import "../modules/indicator-integrity/classify.js";
import "../modules/indicator-integrity/strings.en.js";
import "../modules/indicator-integrity/strings.nb.js";
import "../modules/indicator-integrity/examples.js";

const J = globalThis.JUDICIUM;
const I = J.iic;
const ids = (r) => r.rules.map((x) => x.id);

function use() {
  const u = I.newUse("u", "r1");
  u.indicator.measure = "m";
  u.indicator.objective = "o";
  u.achievement.result = "met";
  u.inference.claims.adequacy = true;
  u.inference.h1 = "h1";
  const r = u.rivals[0];
  r.account = "h2";
  r.basis = "b";
  r.relevant = "yes";
  r.changes = "yes";
  return u;
}
const first = (u) => I.classify(u).rivals[0];

test("Brief acceptance test · equal predictions (§4.3): equivalence, and a request for a separating observation", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "qualitative", qual: "equal", reasons: "Both accounts predict the complete earlier record equally well." });
  const r = first(u);
  assert.equal(r.evidence.result, "equivalence");
  assert.ok(r.evidence.outstanding.some((o) => o.key === "out.distinguish"));
  u.rivals[0].distinguish = "A count of use on the new path.";
  assert.ok(first(u).evidence.notes.some((n) => n.key === "note.distinguish"), "an uncollected separating observation is flagged");
});

test("Brief acceptance test · near equality (§4.4): LR 1.0125 is support, and a claimed doubling is an overstatement", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "numeric", p1: "0.81", p2: "0.80", strength: "slight" });
  u.inference.claimedFactor = "2";
  const r = first(u);
  assert.equal(r.evidence.result, "support");
  assert.ok(Math.abs(r.evidence.lr - 1.0125) < 1e-12);
  assert.equal(r.claim.result, "overstatement");
  assert.equal(r.institution.conditions.equivalence, "contradicted", "strict equivalence is absent");
  assert.notEqual(r.institution.result, "selfConfirmation", "overstatement is not self-confirmation");
  assert.ok(r.evidence.notes.some((n) => n.key === "note.slight"), "a small update can still change a close decision");
  assert.ok(r.evidence.outstanding.some((o) => o.key === "out.sensitivity"), "asks whether plausible variation reverses the result");
});

test("Brief acceptance test · missing evidence: indeterminate, never equality", () => {
  const u = use();
  u.rivals[0].mode = "numeric";
  assert.equal(first(u).evidence.result, "indeterminate");
  u.rivals[0].mode = "";
  assert.equal(first(u).evidence.result, "indeterminate");
  Object.assign(u.rivals[0], { mode: "qualitative", qual: "equal", reasons: "" });
  assert.equal(first(u).evidence.result, "indeterminate", "a qualitative comparison needs a reasoned basis");
  assert.ok(ids(first(u).evidence).includes("C6"));
});

test("Equality is decided on the values entered, not on a rounded display", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "numeric", p1: "0.8000001", p2: "0.8" });
  assert.equal(first(u).evidence.result, "support");
  Object.assign(u.rivals[0], { p1: "0,8", p2: "0.80" });
  assert.equal(first(u).evidence.result, "equivalence", "decimal comma accepted");
});

test("Invalid probabilities are rejected, not repaired", () => {
  const u = use();
  for (const [a, b] of [["0", "0.5"], ["1.2", "0.5"], ["x", "0.5"], ["-0.1", "0.5"]]) {
    Object.assign(u.rivals[0], { mode: "numeric", p1: a, p2: b });
    assert.equal(first(u).evidence.result, "indeterminate", `${a}/${b}`);
  }
});

test("Rival favoured when the rival predicts the success more strongly", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "numeric", p1: "0.4", p2: "0.8" });
  assert.equal(first(u).evidence.result, "rivalFavoured");
  Object.assign(u.rivals[0], { mode: "qualitative", qual: "h2", reasons: "r" });
  assert.equal(first(u).evidence.result, "rivalFavoured");
});

test("Sensitivity: a range that straddles one is reported as not robust", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "numeric", p1: "0.81", p2: "0.80", p1lo: "0.75", p1hi: "0.85", p2lo: "0.76", p2hi: "0.84" });
  const r = first(u);
  assert.ok(ids(r.evidence).includes("C5"));
  assert.ok(r.evidence.lrMin < 1 && r.evidence.lrMax > 1);
  Object.assign(u.rivals[0], { p1lo: "0.9" });
  assert.ok(first(u).evidence.notes.some((n) => n.key === "note.rangeInvalid"), "a bound on the wrong side of the estimate is rejected");
});

test("Posterior odds are prior odds times the likelihood ratio, only when priors are given", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "numeric", p1: "0.6", p2: "0.3" });
  assert.equal(first(u).evidence.posterior, null, "no priors are invented");
  Object.assign(u.rivals[0], { prior1: "1", prior2: "3" });
  const p = first(u).evidence.posterior;
  assert.ok(Math.abs(p.prior - 1 / 3) < 1e-12 && Math.abs(p.odds - 2 / 3) < 1e-12);
});

test("No credible rival leaves comparative support unresolved; it never establishes adequacy", () => {
  const u = use();
  u.rivals[0] = I.newRival("r1");
  const res = I.classify(u);
  assert.ok(ids(res).includes("U1"));
  assert.equal(res.rivals[0].evidence.result, "indeterminate");
  assert.notEqual(res.rivals[0].evidence.result, "support");
  u.rivals[0] = Object.assign(I.newRival("r1"), { account: "h2", basis: "b", relevant: "yes", changes: "no", mode: "qualitative", qual: "equal", reasons: "r" });
  const nc = I.classify(u);
  assert.equal(nc.rivals[0].status, "notCredible");
  assert.equal(nc.rivals[0].institution.result, "notAssessed", "self-confirmation needs a decision-relevant rival");
  assert.ok(ids(nc).includes("U1"));
});

test("Strict diagnosis (§4.4) only when all three conditions are supported", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "qualitative", qual: "equal", reasons: "r", attribution: "supported" });
  u.decision.uptake = "supported";
  assert.equal(first(u).institution.result, "selfConfirmation");
  u.decision.uptake = "unresolved";
  assert.equal(first(u).institution.result, "unresolved", "uncertainty is preserved");
  u.decision.uptake = "contradicted";
  assert.equal(first(u).institution.result, "notEstablished");
  u.decision.uptake = "supported";
  u.rivals[0].attribution = "";
  assert.equal(first(u).institution.result, "unresolved");
});

test("Recursive self-confirmation needs self-confirmation; reinforcement alone does not establish the institution's reasoning (§7.2)", () => {
  const u = use();
  u.recursion.items.discontinued = "yes";
  Object.assign(u.rivals[0], { mode: "qualitative", qual: "equal", reasons: "r", attribution: "unresolved" });
  const res = I.classify(u);
  assert.notEqual(res.rivals[0].institution.result, "recursive");
  assert.ok(ids(res).includes("R1"));
  u.rivals[0].attribution = "supported";
  u.decision.uptake = "supported";
  const res2 = I.classify(u);
  assert.ok(!ids(res2).includes("R1"));
  // Author's decision: signs alone never establish the recursive form (M §5.3, p. 13).
  assert.equal(res2.rivals[0].institution.result, "selfConfirmation");
  assert.ok(ids(res2.rivals[0].institution).includes("S2s") && ids(res2.rivals[0].institution).includes("S2u"));
  assert.ok(res2.outstanding.some((o) => o.key === "out.form"));
});

test("Recursive form requires observation, a comparison of correction and influence on renewal (M §4.4, p. 10; §5.3, p. 13)", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "qualitative", qual: "equal", reasons: "r", attribution: "supported" });
  u.decision.uptake = "supported";
  u.recursion.form = { observation: "supported", correction: "supported", renewal: "unresolved" };
  assert.equal(first(u).institution.result, "selfConfirmation");
  u.recursion.form.renewal = "contradicted";
  const r1 = I.classify(u);
  assert.equal(r1.rivals[0].institution.result, "selfConfirmation");
  assert.ok(ids(r1.rivals[0].institution).includes("S2n"));
  u.recursion.form.renewal = "supported";
  const r2 = I.classify(u);
  assert.equal(r2.rivals[0].institution.result, "recursive");
  assert.ok(ids(r2.rivals[0].institution).includes("S2"));
  assert.ok(!r2.outstanding.some((o) => o.key === "out.form"));
  // With no self-confirmation, the recursive form never upgrades anything.
  u.decision.uptake = "contradicted";
  assert.equal(first(u).institution.result, "notEstablished");
});

test("Claim check: equivalence with any claimed gain is an overstatement; an unstated strength stays unresolved", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "qualitative", qual: "equal", reasons: "r" });
  u.inference.claimedStrength = "slight";
  assert.equal(first(u).claim.result, "overstatement");
  Object.assign(u.rivals[0], { qual: "h1", strength: "" });
  u.inference.claimedStrength = "substantial";
  assert.equal(first(u).claim.result, "unresolved");
  u.rivals[0].strength = "substantial";
  assert.equal(first(u).claim.result, "notOverstated");
  u.inference.claimedStrength = "decisive";
  assert.equal(first(u).claim.result, "overstatement");
  u.inference.claimedStrength = "";
  assert.equal(first(u).claim.result, "notAssessed");
});

test("Findings stay separate across rivals and are never aggregated", () => {
  const u = use();
  Object.assign(u.rivals[0], { mode: "numeric", p1: "0.9", p2: "0.3", strength: "substantial" });
  u.rivals.push(Object.assign(I.newRival("r2"), { account: "h3", basis: "b", relevant: "yes", changes: "yes", mode: "qualitative", qual: "equal", reasons: "r" }));
  const res = I.classify(u);
  assert.equal(res.rivals[0].evidence.result, "support");
  assert.equal(res.rivals[1].evidence.result, "equivalence");
  const text = JSON.stringify(Object.keys(res));
  assert.doesNotMatch(text, /score|total|index|overall/i);
});

test("Decision under acknowledged uncertainty is recorded separately", () => {
  const u = use();
  u.review.proceed = "yes";
  assert.ok(ids(I.classify(u)).includes("U2"));
});

test("Examples classify as documented", () => {
  const byId = Object.fromEntries(I.EXAMPLES.map((e) => [e.id, e]));
  const school = I.classify(byId.equal.record.uses[0]).rivals[0];
  assert.equal(school.evidence.result, "equivalence");
  const near = I.classify(byId.near.record.uses[0]).rivals[0];
  assert.equal(near.evidence.result, "support");
  assert.equal(near.claim.result, "overstatement");
  assert.equal(byId.extensions.record.uses.length, 6);
  // §4.4: H₃ (poor survival) is separated from H₁ while H₂ is not.
  const h3 = I.classify(byId.equal.record.uses[0]).rivals[1];
  assert.equal(h3.evidence.result, "support");
  assert.equal(h3.evidence.lr, 9);
  assert.equal(school.claim.result, "overstatement");
  // §6: three distinct mechanisms, each leaving the decisive rival undistinguished.
  for (const id of ["protected", "phosphorus", "canopy"]) {
    assert.equal(I.classify(byId[id].record.uses[0]).rivals[0].evidence.result, "equivalence", id);
  }
  // §6.2 counterexample: the verified fall in load counts against the third model.
  assert.equal(I.classify(byId.phosphorus.record.uses[0]).rivals[1].evidence.result, "support");
  // §6.3: the council cites the totals and acts on them; all three conditions are recorded.
  assert.equal(I.classify(byId.canopy.record.uses[0]).rivals[0].institution.result, "selfConfirmation");
  // §6.1: whether the fund relies on the claim is left open by the manuscript.
  assert.equal(I.classify(byId.protected.record.uses[0]).rivals[0].institution.result, "unresolved");
  for (const e of I.EXAMPLES) for (const u of e.record.uses) I.classify(u);
});

test("Exchange: imports from Modules 04 and 05 carry data but no classification", () => {
  const wcc = J.wcc.EXAMPLES.find((e) => e.id === "benefit");
  let n = 0;
  const mk = () => "id" + n++;
  const fromW = I.fromWarrantRecord({ module: "warrant-continuity", id: "w", title: "T", data: { wtes: wcc.record.wtes } }, mk);
  assert.equal(fromW.length, wcc.record.wtes.length);
  assert.ok(fromW[0].achievement.result.length > 0);
  assert.equal(I.classify(fromW[0]).rivals[0].evidence.result, "indeterminate");
  const iaa = J.iaa.EXAMPLES[0];
  const fromA = I.fromAnswerabilityRecord({ module: "answerability-audit", id: "a", title: "T", data: { audits: iaa.record.audits } }, mk);
  assert.equal(fromA.length, iaa.record.audits.length);
  assert.ok(fromA[0].decision.owner.length > 0);
  assert.equal(fromA[0].source.classification, "nonConstitution");
  assert.deepEqual(I.fromWarrantRecord({ module: "x" }, mk), []);
  assert.deepEqual(I.fromAnswerabilityRecord({ module: "x" }, mk), []);
});

test("Notices are verbatim", () => {
  J.i18n.setLang("en");
  assert.equal(
    J.i18n.t("principle.text"),
    "Success under an indicator gives no additional support to its proposed use over a credible rival account that predicts the success equally well under the conditions in which it was achieved."
  );
  assert.equal(
    J.i18n.t("disclaimer"),
    "JUDICIUM is a research-based reflective and analytical instrument. Its assessments depend on information supplied by the user. It does not independently establish the truth of claims, verify evidence, determine legal compliance or replace professional judgement."
  );
  assert.equal(
    J.i18n.t("notice"),
    "The Indicator Integrity Compass is a research-based analytical prototype grounded in the Principle of Indicator Non-Self-Validation. Its assessments depend on the information and assumptions supplied by users. It cannot independently establish indicator validity, causal effectiveness or institutional misconduct. Its diagnostic implementation remains subject to empirical validation."
  );
});

test("Every key has strings in both languages", () => {
  assert.deepEqual(J.i18n.missing("nb"), []);
  const rules = "C0 C0n C2n C2q C3n C3q C4n C4q C5 C5s C6 C7 C7n C7q C9 C9f O0 O1 O2 O3 O3f O4 O4f O5 O6 O7 S0 S1 S2 S2n S2u S2s S3 S4 U1 U2 R1".split(" ");
  const keys = [
    ...rules.map((r) => `rule.${r}`),
    ...I.CLAIMS.map((k) => `claim.${k}`),
    ...I.ENABLING.map((k) => `enabling.${k}`),
    ...I.RECURSION.map((k) => `recursion.${k}`),
    ...I.RECURSIVE_FORM.map((k) => `form.${k}`),
    "voi.title", "voi.evpi", "voi.evsi", "voi.c1", "voi.c2", "voi.c3", "voi.c4",
    ...["sample", "perfect"].flatMap((a) => ["exceeds", "below", "equal"].map((r) => `voi.cost.${a}.${r}`)),
    ...I.EVIDENCE.map((k) => `ev.${k}`),
    ...I.CLAIM_RESULTS.map((k) => `cl.${k}`),
    ...I.INSTITUTION.map((k) => `inst.${k}`),
    ...I.RIVAL_STATUS.map((k) => `rstatus.${k}`),
  ];
  for (const lang of ["en", "nb"]) {
    J.i18n.setLang(lang);
    for (const k of keys) assert.notEqual(J.i18n.t(k), k, `${lang}: ${k}`);
  }
  J.i18n.setLang("en");
});

test("Value of information reproduces M §7.3 (pp. 17–18): 552, 580, EVPI 28, low count 0.18, 360, gain 40, EVSI 7.2; forgo at 10", () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
  const v = { a1: "600", a2: "120", b1: "400", b2: "400", p: "0,9" };
  let r = I.voi(v);
  close(r.evA, 552);
  close(r.evB, 400);
  assert.equal(r.choice, "A");
  close(r.evpi, 28);
  assert.equal(r.sample, null);
  r = I.voi({ ...v, sens: "0.9", spec: "0.9", cost: "10" });
  const low = r.sample.signals.find((s) => s.id === "s2");
  close(low.prob, 0.18);
  close(low.posterior, 0.5);
  close(low.evA, 360);
  assert.equal(low.choice, "B");
  close(low.gain, 40);
  assert.equal(r.sample.signals.find((s) => s.id === "s1").choice, "A");
  close(r.sample.evsi, 7.2);
  assert.equal(r.cost.against, "sample");
  assert.equal(r.cost.result, "exceeds");
  assert.equal(I.voi({ ...v, sens: "0.9", spec: "0.9", cost: "5" }).cost.result, "below");
  // Without a test, the cost is compared with perfect information.
  assert.equal(I.voi({ ...v, cost: "30" }).cost.result, "exceeds");
  assert.equal(I.voi({ ...v, cost: "30" }).cost.exceedsPerfect, true);
});

test("Value of information: incomplete or invalid input gives no calculation and never changes a finding", () => {
  assert.equal(I.voi({ a1: "600", a2: "120", b1: "400", b2: "", p: "0.9" }), null);
  assert.equal(I.voi({ a1: "600", a2: "120", b1: "400", b2: "400", p: "1.2" }), null);
  const ex = I.EXAMPLES.find((e) => e.id === "equal").record.uses[0];
  const before = JSON.stringify(I.classify(ex));
  const copy = JSON.parse(JSON.stringify(ex));
  copy.review.voi = {};
  assert.equal(JSON.stringify(I.classify(copy)), before);
  assert.ok(I.voi(ex.review.voi), "the §4.3 example carries the §7.3 figures");
});

test("Claim check against a plausible range (IC6-19): the whole range is used, not only its upper end", () => {
  const u = use();
  // External review scenario: P(E|H1) = P(E|H2) = 0.50, plausible LR 0.57 to 2.00, claimed factor 1.90.
  Object.assign(u.rivals[0], { mode: "numeric", p1: "0.5", p2: "0.5", p1lo: "0.4", p1hi: "0.8", p2lo: "0.4", p2hi: "0.7" });
  u.inference.claimedFactor = "1.9";
  let r = first(u);
  assert.equal(r.evidence.result, "equivalence");
  assert.ok(ids(r.evidence).includes("C5"), "the direction of support is not robust");
  assert.equal(r.claim.result, "rangeOnly", "a gain reached only near the top of the range is not 'within the evidence'");
  assert.ok(I.classify(u).outstanding.some((o) => o.key === "out.review.independentCheck"), "a range-only claim asks for review");
  u.inference.claimedFactor = "2.5";
  assert.equal(first(u).claim.result, "overstatement");
  assert.deepEqual(ids(first(u).claim), ["O1r"]);
  u.inference.claimedFactor = "0.8";
  assert.equal(first(u).claim.result, "pointOnly");
  u.inference.claimedFactor = "0.5";
  assert.equal(first(u).claim.result, "withinRange");
  // Without a range, the point estimate is the comparison, as before.
  Object.assign(u.rivals[0], { p1lo: "", p1hi: "", p2lo: "", p2hi: "" });
  u.inference.claimedFactor = "1";
  assert.equal(first(u).claim.result, "notOverstated");
});
