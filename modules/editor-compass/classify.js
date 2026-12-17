/*
 * JUDICIUM · Module 03 · Editor Compass
 * Pure logic for one material objection to one sentence of a manuscript under review.
 * The four capacities are recorded side by side and never added up (M9, "What authors and editors can record").
 *
 * Source: Elden, What Peer Review Can Establish About AI-Assisted Claims, revised manuscript (M9),
 * only. The S2 Editor Compass file named in M9 was not supplied. Every choice the manuscript does not make
 * is listed in METHODOLOGY-03.md as IC3-n.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var E = (J.edc = J.edc || {});

  E.SCHEMA = "edc-1";
  E.MODULE = "editor-compass";
  /* Module 09 addresses its authorship transfers to this id (METHODOLOGY-09.md). */
  E.TRANSFER_IDS = ["authorship-answerability", "editor-compass"];
  /* M9 §2, last paragraph: the four capacities, in order. */
  E.CAPACITIES = ["reconstruction", "discrimination", "defense", "revision"];
  /* IC3-3: how the file bears on each capacity. "na" is offered for revision only (M9 §5, "What authors and editors can record"). */
  E.SHOWN = ["evident", "notEvident", "unclear"];
  E.STATUS = ["question", "condition"]; /* M9 §2: a tentative question, or a condition of publication */
  E.UNDERTAKES = ["proposes", "establishes", "unclear"]; /* M9 §2: proposing an explanation vs claiming to have established it */
  E.CLOSURE = ["justified", "corrected", "open", "reject"]; /* M9 abstract; §5, "A decision letter the authors can act on" */
  E.USE_STATE = ["consistent", "inconsistent", "unverified"];

  function uid(p) {
    return J.record && J.record.uid ? J.record.uid(p) : p + "-" + Math.random().toString(36).slice(2, 9);
  }
  function blank(v) {
    return v == null || String(v).trim() === "";
  }

  E.newUse = function (id) { return { id: id || uid("use"), location: "", wording: "", depends: "", state: "" }; };
  E.newCapacity = function () { return { shown: "", where: "", note: "" }; };

  E.newCase = function (caseId) {
    var caps = {};
    E.CAPACITIES.forEach(function (k) { caps[k] = E.newCapacity(); });
    return {
      caseId: caseId,
      origin: { caseId: "", from09: false },
      manuscript: { title: "", version: "" },
      sentence: { text: "", location: "", claim: "" },
      objection: { wording: "", grounds: "", by: "", status: "", undertakes: "", confidential: "" },
      warrant: { inference: "", difficulty: "", difference: "" },
      stopping: { evidence: "", narrowing: "", furtherIssue: "" },
      capacities: caps,
      uses: [E.newUse("use-1")],
      closure: { decision: "", fact: "", declined: "", relyOnProduction: "", letter: "", reopened: "" },
      attribution: { discrepancy: "", personClaim: "", evidence: "", invited: "", note: "" },
      editorial: { preparedBy: "", aiUse: "" },
    };
  };

  /* What each failure calls for (M9 §2, last paragraph: "A failure of discrimination calls for a comparison,
     a failure of defense for evidence, and a failure of revision for a change to the manuscript."). */
  E.CALLS_FOR = { reconstruction: null, discrimination: "comparison", defense: "evidence", revision: "change" };

  E.check = function (c) {
    var checks = [], open = [];
    var s = c.sentence, o = c.objection, w = c.warrant, st = c.stopping, k = c.closure, cap = c.capacities;
    var condition = o.status === "condition";

    /* 1 · The disputed sentence */
    if (blank(s.text)) open.push({ key: "out.sentence" });
    if (blank(s.location)) open.push({ key: "out.location" });
    if (blank(o.wording)) open.push({ key: "out.objection" });
    if (!o.status) open.push({ key: "out.status" });
    if (!o.undertakes) open.push({ key: "out.undertakes" });
    /* M9 §2: a challenge is warranted when the editor can identify a consequential inference, explain why the
       stated grounds leave a live difficulty, and say what difference its resolution would make. */
    if (condition && (blank(w.inference) || blank(w.difficulty) || blank(w.difference))) checks.push({ id: "W1" });
    /* M9 §2: "The appropriate burden follows from what the authors undertake in the passage." */
    if (condition && o.undertakes === "proposes") checks.push({ id: "W2" });

    /* 2 · Stopping condition */
    var hasStop = !blank(st.evidence) || !blank(st.narrowing);
    if (condition && !hasStop && blank(st.furtherIssue)) checks.push({ id: "S1" });
    if (!hasStop) open.push({ key: "out.stopping" });

    /* 3 · What the exchange shows: each capacity on its own */
    E.CAPACITIES.forEach(function (name) {
      var x = cap[name];
      if (!x.shown) open.push({ key: "out.capacity", params: { cap: name } });
      if (x.shown === "evident" && blank(x.where)) checks.push({ id: "C1", params: { cap: name } });
    });
    /* M9 §5, "What authors and editors can record": revision is inapplicable when the authors supply adequate evidence for the claim. */
    if (cap.revision.shown === "na" && cap.defense.shown !== "evident") checks.push({ id: "C2" });

    /* 4 · How far the correction must reach (M9 §5) */
    var uses = c.uses.filter(function (u) { return !blank(u.location) || !blank(u.wording); });
    if (!uses.length) open.push({ key: "out.uses" });
    uses.forEach(function (u) {
      var n = c.uses.indexOf(u) + 1;
      if (!u.depends) open.push({ key: "out.depends", params: { n: n } });
      if (u.depends === "yes" && !u.state) open.push({ key: "out.useState", params: { n: n } });
    });
    var dependent = uses.filter(function (u) { return u.depends === "yes"; });
    var unresolved = dependent.filter(function (u) { return u.state !== "consistent"; });

    /* 5 · Closure */
    if (!k.decision) open.push({ key: "out.decision" });
    if (k.decision === "justified" && cap.defense.shown !== "evident") checks.push({ id: "D1" });
    if (k.decision === "corrected") {
      if (cap.revision.shown !== "evident") checks.push({ id: "D2" });
      if (unresolved.length) checks.push({ id: "D3", params: { n: unresolved.length } });
      if (!dependent.length) checks.push({ id: "D6" });
    }
    /* M9 §5, "The cost of one more question": "The first question names a fact that could alter the verdict." */
    if (k.decision === "open" && blank(k.fact)) checks.push({ id: "D4" });
    if (k.decision === "open" && k.relyOnProduction === "yes") checks.push({ id: "D5" });
    if (k.decision === "reject" && k.declined !== "yes") checks.push({ id: "D7" });
    if (k.decision && !hasStop) checks.push({ id: "D8" });
    if (k.decision && blank(k.letter)) open.push({ key: "out.letter" });

    /* 6 · Attribution, kept separate (M9 abstract; §4, "Dependence on an expert and on a model") */
    var a = c.attribution;
    if (a.discrepancy === "yes" && (blank(a.personClaim) || blank(a.evidence))) checks.push({ id: "A1" });
    if (a.discrepancy === "yes" && a.invited !== "yes") open.push({ key: "out.invited" });
    if (blank(c.editorial.preparedBy)) open.push({ key: "out.preparedBy" });

    return { checks: checks, open: open, dependent: dependent.length, unresolved: unresolved.length };
  };

  /* Transfer from Module 09: items marked as an authorship question. */
  E.readTransfer = function (obj) {
    if (!obj || obj.format !== "judicium-transfer") return { error: "transfer.notTransfer" };
    if (obj.from !== "peer-review" || E.TRANSFER_IDS.indexOf(obj.to) < 0) return { error: "transfer.wrongTarget" };
    if (!Array.isArray(obj.items)) return { error: "transfer.malformed" };
    var str = function (v) { return typeof v === "string" ? v : ""; };
    return {
      caseId: str(obj.caseId),
      items: obj.items.filter(function (x) { return x && typeof x === "object"; }).map(function (x) {
        return { claim: str(x.claim), passage: str(x.passage), location: str(x.location), objection: str(x.objection), grounds: str(x.grounds), confidential: str(x.confidential) };
      }),
    };
  };
  /* One item fills the sentence and objection fields; nothing is inferred about the capacities. */
  E.applyItem = function (c, caseId, x) {
    c.origin = { caseId: caseId, from09: true };
    c.sentence.text = x.passage || x.claim;
    c.sentence.location = x.location;
    c.sentence.claim = x.claim;
    c.objection.wording = x.objection;
    c.objection.grounds = x.grounds;
    if (x.confidential) c.objection.confidential = x.confidential;
    return c;
  };

  E.validate = function (data) {
    if (!data || typeof data !== "object") return "import.noData";
    if (!data.sentence || typeof data.sentence !== "object" || !data.capacities || typeof data.capacities !== "object") return "import.malformed";
    if (data.uses !== undefined && !Array.isArray(data.uses)) return "import.malformed";
    return null;
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
