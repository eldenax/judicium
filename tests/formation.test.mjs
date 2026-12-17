// Tests for Module 07: Formation Compass.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../core/i18n.js";
import "../core/record.js";
import "../modules/formation-compass/classify.js";
import "../modules/formation-compass/strings.en.js";
import "../modules/formation-compass/strings.nb.js";
import "../modules/formation-compass/examples.js";

const J = globalThis.JUDICIUM;
const C = J.fc;
const ids = (r) => r.rules.map((x) => x.id);
const noteIds = (r) => r.notes.map((x) => x.id);

function a(statuses) {
  const x = C.newAssessment("a");
  x.domain = "d";
  x.change = "c";
  x.baseline.kind = "contemporaneous";
  C.CONDITIONS.forEach((k, i) => (x.conditions[k].status = statuses[i]));
  return x;
}
const ALL = ["supported", "supported", "supported", "supported"];

test("formation requires all four conditions: no compensation", () => {
  assert.equal(C.formation(a(ALL)).result, "supported");
  // Three strongly supported conditions do not compensate for a contradicted fourth.
  for (let i = 0; i < 4; i++) {
    const s = ALL.slice();
    s[i] = "contradicted";
    const r = C.formation(a(s));
    assert.equal(r.result, "notSupported");
    assert.deepEqual(r.rules[0].params.items, [C.CONDITIONS[i]]);
  }
  // Partial or unresolved conditions leave formation emerging, never supported.
  ["partial", "insufficient", "notYet", ""].forEach((v) => {
    const s = ALL.slice();
    s[3] = v;
    assert.equal(C.formation(a(s)).result, "emerging");
  });
});

test("indeterminate and local behavioural adaptation", () => {
  assert.equal(C.formation(a(["", "", "", ""])).result, "indeterminate");
  assert.equal(C.formation(a(["insufficient", "notYet", "insufficient", "notYet"])).result, "indeterminate");
  const x = a(["insufficient", "insufficient", "contradicted", "insufficient"]);
  x.behaviourChanged = "yes";
  assert.equal(C.formation(x).result, "localAdaptation");
  // Changed behaviour alone, with restructuring merely unassessed, is not classified as adaptation.
  const y = a(["insufficient", "insufficient", "insufficient", "insufficient"]);
  y.behaviourChanged = "yes";
  assert.equal(C.formation(y).result, "indeterminate");
});

test("enactment distinguishes absence of enactment from absence of opportunity", () => {
  const x = a(ALL);
  x.enactment.sites.decisions = "noOpportunity";
  assert.equal(C.enactment(x).result, "latent");
  C.SITES.forEach((k) => (x.enactment.sites[k] = "notExpressed"));
  assert.equal(C.enactment(x).result, "notEnacted");
  x.enactment.sites.unfamiliar = "noOpportunity";
  assert.equal(C.enactment(x).result, "unresolved");
  x.enactment.sites.behaviour = "expressed";
  assert.equal(C.enactment(x).result, "enacted");
});

test("practical ownership is distinct from reflective appropriation", () => {
  const x = a(ALL);
  x.ownership.answers.reasons = "yes";
  x.ownership.answers.withoutReinforcement = "yes";
  let r = C.ownership(x);
  assert.equal(r.result, "selfFormation");
  assert.equal(r.reflective, false);
  assert.ok(ids(r).includes("O1p"));
  x.ownership.answers.reflected = "yes";
  x.ownership.answers.explain = "yes";
  r = C.ownership(x);
  assert.equal(r.reflective, true);
  // Reflection without ownership is not self-formation.
  x.ownership.answers.withoutReinforcement = "no";
  assert.equal(C.ownership(x).result, "notOwned");
});

test("autonomy strands are recorded separately; one deficiency gives a qualified adverse judgement", () => {
  const x = a(ALL);
  C.STRANDS.forEach((k) => (x.autonomy.strands[k].status = "notDeficient"));
  assert.equal(C.autonomy(x).result, "conducive");
  x.autonomy.strands.external.status = "deficient";
  const r = C.autonomy(x);
  assert.equal(r.result, "compromising");
  assert.deepEqual(r.rules[0].params.items, ["external"]);
  x.autonomy.strands.external.status = "unresolved";
  assert.equal(C.autonomy(x).result, "unresolved");
});

test("developmental dependence is not treated as a deficiency", () => {
  const x = a(ALL);
  x.autonomy.developing = "yes";
  C.STRANDS.forEach((k) => (x.autonomy.strands[k].status = "notDeficient"));
  const r = C.autonomy(x);
  assert.equal(r.result, "conducive");
  assert.ok(ids(r).includes("A4"));
});

test("formation can be durable, integrated, generative and sincerely endorsed while autonomy is deficient", () => {
  const x = a(ALL);
  x.ownership.answers.reasons = "yes";
  x.ownership.answers.withoutReinforcement = "yes";
  x.autonomy.strands.procedural.status = "deficient";
  const r = C.classify(x);
  assert.equal(r.formation.result, "supported");
  assert.equal(r.ownership.result, "selfFormation");
  assert.equal(r.autonomy.result, "compromising");
  assert.ok(noteIds(r).includes("X2"));
});

test("restricted information alone never establishes deliberate manipulation", () => {
  const x = a(ALL);
  x.manipulation.restricted = "yes";
  x.manipulation.engaging = "yes";
  assert.equal(C.manipulation(x).result, "influenceOnly");
  x.manipulation.intention = "yes";
  const r = C.manipulation(x);
  assert.equal(r.result, "influenceOnly", "asserted intention without recorded evidence is not used");
  assert.ok(ids(r).includes("M1e"));
  x.manipulation.intentionEvidence = "Removed the statement deliberately.";
  assert.equal(C.manipulation(x).result, "engaging");
  const y = a(ALL);
  y.manipulation.bypassing = "yes";
  y.manipulation.intention = "yes";
  y.manipulation.intentionEvidence = "e";
  assert.equal(C.manipulation(y).result, "bypassing");
});

test("structural curvature requires the conjunction and computes no value", () => {
  const x = a(ALL);
  assert.equal(C.curvature(x).result, "notAssessed");
  x.curvature.assess = "yes";
  C.CURVATURE.forEach((k) => (x.curvature.conditions[k].status = "supported"));
  let r = C.curvature(x);
  assert.equal(r.result, "indicated");
  assert.ok(ids(r).includes("K5"));
  assert.ok(ids(r).includes("K4o"));
  C.SIGNIFICANCE.forEach((k) => (x.curvature.significance[k] = "yes"));
  assert.ok(ids(C.curvature(x)).includes("K4"));
  x.curvature.conditions.opacity.status = "partial";
  assert.equal(C.curvature(x).result, "unresolved");
  x.curvature.conditions.opacity.status = "contradicted";
  assert.equal(C.curvature(x).result, "notIndicated");
  // No numeric field appears anywhere in the result.
  const json = JSON.stringify(C.curvature(x));
  assert.ok(!/κ|kappa|"value"|\d\.\d/.test(json));
});

test("formation is recognised when performance declines, and performance improvement when formative capacities decline", () => {
  const x = a(ALL);
  x.performance = "declined";
  assert.ok(noteIds(C.classify(x)).includes("P1"));
  const y = a(["supported", "partial", "supported", "insufficient"]);
  y.performance = "improved";
  y.ai.assess = "yes";
  y.ai.domains.judgement.direction = "weakened";
  const r = C.classify(y);
  assert.ok(noteIds(r).includes("P2"));
  assert.deepEqual(r.notes.find((n) => n.id === "P2").params.items, ["judgement"]);
});

test("lower unassisted performance is not counted as formative deterioration", () => {
  const x = a(ALL);
  x.ai.assess = "yes";
  x.ai.comparison = "lower";
  const r = C.classify(x);
  assert.equal(r.formation.result, "supported");
  assert.ok(noteIds(r).includes("G1"));
  assert.ok(r.outstanding.some((o) => o.key === "out.affectsJudgement"));
});

test("formation and its worth are assessed separately", () => {
  const x = a(ALL);
  x.adequacy.verdict = "inadequate";
  const r = C.classify(x);
  assert.equal(r.formation.result, "supported");
  assert.ok(noteIds(r).includes("X4"));
  assert.ok(noteIds(r).includes("X5"));
});

test("no rule produces a numerical score", () => {
  C.EXAMPLES.forEach((e) =>
    e.assessments.forEach((x) => {
      const r = C.classify(x);
      C.DIMENSIONS.forEach((d) => assert.equal(typeof r[d].result, "string"));
      assert.ok(!("score" in r));
    })
  );
});

test("longitudinal series order by date and report which dimensions changed, without causal claims", () => {
  const b = a(["notYet", "notYet", "insufficient", "notYet"]);
  b.id = "b";
  b.series = "S";
  b.date = "2026-01-01";
  const m = a(ALL);
  m.id = "m";
  m.series = "S";
  m.date = "2026-06-01";
  const other = a(ALL);
  other.id = "o";
  other.series = "T";
  const s = C.series([m, other, b]);
  assert.equal(s.length, 2);
  assert.deepEqual(s[0].items.map((x) => x.id), ["b", "m"]);
  assert.ok(s[0].changed.includes("formation"));
  assert.ok(!("cause" in s[0]));
});

test("history lesson examples follow the manuscript", () => {
  const hist = C.EXAMPLES.find((e) => e.id === "history").assessments;
  const r = Object.fromEntries(hist.map((x) => [x.id, C.classify(x)]));
  // §7: horror and a petition do not yet license formation.
  assert.equal(r["hist-0"].formation.result, "indeterminate");
  // §7: pupil 2's reasoning is durable, integrated and generative, endorsed, and acquired with autonomy intact; the wrong lies in the conclusion.
  assert.equal(r["hist-2"].formation.result, "supported");
  assert.equal(r["hist-2"].ownership.result, "selfFormation");
  assert.equal(r["hist-2"].autonomy.result, "conducive");
  assert.equal(hist.find((x) => x.id === "hist-2").adequacy.verdict, "inadequate");
  // §7: pupil 1 still needs evidence from new cases over time.
  assert.equal(r["hist-1"].formation.result, "emerging");
  // §6.3, §7: the teacher who removes an exculpatory statement: capacity-engaging manipulation, procedural deficiency.
  assert.equal(r["hist-3"].manipulation.result, "engaging");
  assert.equal(r["hist-3"].autonomy.result, "compromising");
});

test("illustrative cases show the dimensions coming apart", () => {
  const get = (id) => C.EXAMPLES.find((e) => e.id === id).assessments;
  const doc = C.classify(get("doctoral")[1]);
  assert.ok(noteIds(doc).includes("P2"));
  assert.equal(doc.autonomy.result, "compromising");
  const stu = C.classify(get("student")[0]);
  assert.equal(stu.formation.result, "localAdaptation");
  assert.equal(stu.curvature.result, "indicated");
  const cli = C.classify(get("clinical")[0]);
  assert.ok(noteIds(cli).includes("G1"));
  const rel = C.classify(get("religious")[0]);
  assert.equal(rel.curvature.result, "unresolved");
  // Case 5: constructive mediation. Formation despite declining performance; own capacities strengthened.
  const res = C.classify(get("researcher")[1]);
  assert.equal(res.formation.result, "supported");
  assert.equal(res.autonomy.result, "conducive");
  assert.equal(res.ownership.reflective, true);
  assert.ok(noteIds(res).includes("P1"));
  assert.ok(noteIds(res).includes("G3"));
});

test("records from Modules 04, 05 and 06 become assessments carrying context only", () => {
  let n = 0;
  const id = () => "x" + n++;
  const wcc = { module: "warrant-continuity", id: "r", title: "R", data: { wtes: [{ id: "w1", title: "T", subsequent: { decision: "D" } }] } };
  const made = C.fromRecord(wcc, id);
  assert.equal(made.length, 1);
  assert.equal(made[0].source.module, "warrant-continuity");
  assert.ok(made[0].environment.description.includes("D"));
  assert.equal(C.classify(made[0]).formation.result, "indeterminate");
  assert.equal(C.fromRecord({ module: "answerability-audit", data: { audits: [{ id: "a", domain: { decisionClass: "X" } }] } }, id).length, 1);
  assert.equal(C.fromRecord({ module: "indicator-integrity", data: { uses: [{ id: "u", indicator: { measure: "M" } }] } }, id).length, 1);
  assert.equal(C.fromRecord({ module: "other", data: {} }, id).length, 0);
});

test("all rule, outcome and class keys have English and Norwegian strings", () => {
  assert.deepEqual(J.i18n.missing("nb"), []);
  const en = readFileSync(new URL("../modules/formation-compass/strings.en.js", import.meta.url), "utf8");
  const classify = readFileSync(new URL("../modules/formation-compass/classify.js", import.meta.url), "utf8");
  const ruleIds = [...classify.matchAll(/id: "([A-Z]\d[a-z]?)"/g)].map((m) => m[1]);
  const outKeys = [...classify.matchAll(/key: "(out\.[A-Za-z.]+)"/g)].map((m) => m[1]);
  for (const r of new Set(ruleIds)) assert.ok(en.includes(`"rule.${r}"`), "missing rule." + r);
  for (const k of new Set(outKeys)) assert.ok(en.includes(`"${k}"`), "missing " + k);
  const prefixes = { FORMATION: "fr", ENACTMENT: "en", OWNERSHIP_RESULTS: "ow", AUTONOMY: "au", MANIPULATION: "mp", CURV_RESULTS: "cv" };
  for (const [list, p] of Object.entries(prefixes))
    for (const k of C[list]) {
      J.i18n.setLang("en");
      assert.notEqual(J.i18n.t(p + "." + k), p + "." + k);
      assert.notEqual(J.i18n.t(p + "Desc." + k), p + "Desc." + k);
    }
});

test("the verbatim definition, disclaimer and diagnostic questions are preserved", () => {
  J.i18n.setLang("en");
  const t = J.i18n.t;
  assert.equal(
    t("definition.text"),
    "Formation simpliciter is the process by which the structures through which a person perceives, interprets and judges what matters undergo durable, integrated and generative reorganization."
  );
  assert.ok(t("notice").startsWith("Formation Compass is a research-based reflective prototype grounded in a philosophical account of human formation."));
  assert.equal(t("condQ.durability"), "Would the change persist under ordinary disruption or removal of the original stimulus?");
  assert.equal(t("curvQ.anticipatory"), "Are alternatives progressively excluded before meaningful deliberation occurs?");
  assert.equal(t("aiQ.problem"), "Who increasingly determines which questions deserve attention?");
});
