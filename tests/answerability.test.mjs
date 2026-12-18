// Tests for Module 05: Institutional Answerability Audit.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import "../core/i18n.js";
import "../core/record.js";
import "../modules/warrant-continuity/classify.js";
import "../modules/warrant-continuity/examples.js";
import "../modules/answerability-audit/classify.js";
import "../modules/answerability-audit/strings.en.js";
import "../modules/answerability-audit/strings.nb.js";
import "../modules/answerability-audit/examples.js";

const J = globalThis.JUDICIUM;
const A = J.iaa;
const ids = (r) => r.rules.map((x) => x.id);

function base(status = "present") {
  const a = A.newAudit("a");
  a.domain.decisionClass = "class";
  a.domain.bearer = "office";
  A.CONDITIONS.forEach((k) => (a.conditions[k].status = status));
  a.threshold.site = "yes";
  return a;
}

test("A0: without a decision class, the institutional route is insufficient", () => {
  const r = A.classify(A.newAudit("x"));
  assert.equal(r.routeA.result, "insufficient");
  assert.ok(ids(r.routeA).includes("A0"));
});

test("A6: a site and every condition present -> supported", () => {
  assert.equal(A.classify(base()).routeA.result, "supported");
});

test("Non-compensation: one impaired or displaced condition prevents 'supported'", () => {
  for (const s of ["impaired", "displaced"]) {
    const a = base();
    a.conditions.memory.status = s;
    assert.equal(A.classify(a).routeA.result, "partial", s);
  }
});

test("A5: a site, no deficits, but a condition unknown -> insufficient", () => {
  const a = base();
  a.conditions.contestation.status = "unknown";
  assert.equal(A.classify(a).routeA.result, "insufficient");
});

test("A1: threshold crossed -> non-constitution indicated, even if some conditions are present", () => {
  const a = base();
  a.threshold.site = "no";
  a.threshold.reconstruct = "no";
  a.conditions.engagement.status = "displaced";
  const r = A.classify(a);
  assert.equal(r.routeA.result, "nonConstitution");
  assert.ok(ids(r.routeA).includes("A1c"));
});

test("Without displaced conditions, a crossed threshold is flagged for review", () => {
  const a = base();
  a.threshold.site = "no";
  a.threshold.reconstruct = "no";
  const r = A.classify(a);
  assert.equal(r.routeA.result, "nonConstitution");
  assert.ok(r.routeA.notes.some((n) => n.key === "note.noConvergence"));
});

test("A3d: distributed grasp (reconstruction possible) means no non-constitution", () => {
  const a = base();
  a.threshold.site = "no";
  a.threshold.reconstruct = "yes";
  const r = A.classify(a);
  assert.equal(r.routeA.result, "supported");
  assert.ok(ids(r.routeA).includes("A3d"));
});

test("A2: threshold not established -> insufficient", () => {
  const a = base();
  a.threshold.site = "no";
  a.threshold.reconstruct = "unknown";
  assert.equal(A.classify(a).routeA.result, "insufficient");
  a.threshold.site = "";
  a.threshold.reconstruct = "";
  assert.equal(A.classify(a).routeA.result, "insufficient");
});

test("PX: proxies are reported as not establishing a bearer unless supported", () => {
  const a = base();
  a.proxies.signoff = true;
  assert.ok(!ids(A.classify(a).routeA).includes("PX"));
  a.conditions.engagement.status = "displaced";
  assert.ok(ids(A.classify(a).routeA).includes("PX"));
});

test("Proxies never change the institutional classification", () => {
  const a = base();
  a.threshold.site = "no";
  a.threshold.reconstruct = "no";
  const before = A.classify(a).routeA.result;
  A.PROXIES.forEach((k) => (a.proxies[k] = true));
  assert.equal(A.classify(a).routeA.result, before);
});

test("B0/B1: the cognitive route is not assessed, or deferred until a bearer is constituted", () => {
  const a = base();
  assert.equal(A.classify(a).routeB.result, "notAssessed");
  a.reach.assess = "yes";
  a.threshold.site = "no";
  a.threshold.reconstruct = "no";
  assert.equal(A.classify(a).routeB.result, "deferred");
  a.threshold.reconstruct = "unknown";
  assert.equal(A.classify(a).routeB.result, "deferred");
});

function reachBase() {
  const a = base();
  a.reach.assess = "yes";
  a.reach.determination = "d";
  return a;
}

test("B3: decomposable grounds fall outside the cognitive route's class", () => {
  const a = reachBase();
  a.reach.decomposable = "yes";
  assert.equal(A.classify(a).routeB.result, "noConcern");
});

test("B4: any available route to the grounds -> no reach concern", () => {
  for (const k of A.REACH_ROUTES) {
    const a = reachBase();
    a.reach.decomposable = "no";
    a.reach.routes[k] = "yes";
    assert.equal(A.classify(a).routeB.result, "noConcern", k);
  }
});

test("B5: only when every route is closed and grounds do not decompose -> possible inaccessibility", () => {
  const a = reachBase();
  a.reach.decomposable = "no";
  A.REACH_ROUTES.forEach((k) => (a.reach.routes[k] = "no"));
  const r = A.classify(a);
  assert.equal(r.routeB.result, "possible");
  assert.ok(ids(r.routeB).includes("B7"), "the conditional antecedent is always stated");
  a.reach.routes.counterfactual = "unknown";
  assert.equal(A.classify(a).routeB.result, "insufficient", "an open alternative leaves reach undetermined");
});

test("B7a: defending warranted reliance brings in the conditional fork of §8.3", () => {
  const a = reachBase();
  a.reach.decomposable = "no";
  A.REACH_ROUTES.forEach((k) => (a.reach.routes[k] = "no"));
  a.reach.reliance = "yes";
  assert.ok(ids(A.classify(a).routeB).includes("B7a"));
});

test("The two routes are classified independently: route B never changes route A", () => {
  const a = reachBase();
  const before = A.classify(a).routeA.result;
  a.reach.decomposable = "no";
  A.REACH_ROUTES.forEach((k) => (a.reach.routes[k] = "no"));
  assert.equal(A.classify(a).routeA.result, before);
});

test("No output is a number used as a score", () => {
  for (const ex of A.EXAMPLES) {
    for (const r of Object.values(A.classifyAll(ex.record.audits))) {
      for (const route of [r.routeA, r.routeB]) {
        for (const [k, v] of Object.entries(route)) assert.notEqual(typeof v, "number", k);
      }
    }
  }
});

test("Examples produce the outcomes they are meant to show", () => {
  const expected = {
    t1: ["nonConstitution", "notAssessed"],
    t2: ["partial", "notAssessed"],
    t3: ["supported", "possible"],
    p1: ["supported", "noConcern"],
    u1: ["insufficient", "notAssessed"],
  };
  for (const ex of A.EXAMPLES) {
    const all = A.classifyAll(ex.record.audits);
    for (const a of ex.record.audits) {
      assert.deepEqual([all[a.id].routeA.result, all[a.id].routeB.result], expected[a.id], a.id);
    }
  }
});

test("Exchange with Module 04: one audit per transition, classification kept as context only", () => {
  const ex = J.wcc.EXAMPLES.find((e) => e.id === "benefit");
  const rec = J.record.create("warrant-continuity", "0.1.0", { wtes: ex.record.wtes }, "benefit");
  let n = 0;
  const audits = A.fromWarrantRecord(rec, () => "x" + n++);
  assert.equal(audits.length, ex.record.wtes.length);
  assert.equal(audits[0].source.classification, "unsupported");
  assert.match(audits[0].domain.decisionClass, /Eligibility decisions/);
  assert.equal(A.classify(audits[0]).routeA.result, "insufficient", "nothing about constitution is inferred from Module 04");
  assert.deepEqual(A.fromWarrantRecord({ module: "other" }, () => "y"), []);
});

test("Every key has strings in both languages", () => {
  assert.deepEqual(J.i18n.missing("nb"), []);
  const keys = [
    ...A.CONDITIONS.flatMap((k) => [`cond.${k}`, `cond.${k}Q`, `cond.${k}Sign`]),
    ...A.STATUSES.map((s) => `status.${s}`),
    ...A.PROXIES.map((p) => `proxy.${p}`),
    ...A.REACH_ROUTES.map((r) => `route.${r}`),
    ...A.ROUTE_A.flatMap((c) => [`classA.${c}`, `classADesc.${c}`]),
    ...A.ROUTE_B.flatMap((c) => [`classB.${c}`, `classBDesc.${c}`]),
    ..."A0 A1 A1c A2 A3 A3d A4 A5 A6 PX B0 B1 B1i B2 B3 B4 B5 B6 B7 B7a".split(" ").map((r) => `rule.${r}`),
  ];
  for (const lang of ["en", "nb"]) {
    J.i18n.setLang(lang);
    for (const k of keys) assert.notEqual(J.i18n.t(k), k, `${lang}: ${k}`);
  }
  J.i18n.setLang("en");
});

test("A6b (IC5-15): every condition present but no bearer named -> no positive result", () => {
  const a = base();
  a.domain.bearer = "  ";
  const r = A.classify(a);
  assert.equal(r.routeA.result, "noBearer");
  assert.ok(ids(r.routeA).includes("A6b"));
  assert.ok(r.routeA.outstanding.some((o) => o.key === "out.bearer"));
  assert.notEqual(r.routeB.result, "deferred", "the structural conditions still allow the reach question");
  // External review scenario: the permits example with its bearer removed.
  const ex = A.EXAMPLES.find((e) => e.record.audits.some((x) => x.id === "p1"));
  const p1 = J.record.clone(ex.record.audits.find((x) => x.id === "p1"));
  p1.domain.bearer = "";
  assert.equal(A.classify(p1).routeA.result, "noBearer");
});
