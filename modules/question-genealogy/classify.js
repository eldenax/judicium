/*
 * JUDICIUM · Module 08 · Research Question Genealogy
 * Pure logic: automatic consistency checks, timeline ordering and stale-judgement detection.
 * No DOM, no network. The checks never decide novelty: findings and the final decision are the researcher's.
 * Every check id is mapped to the development brief in METHODOLOGY-08.md.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var Q = (J.rqg = J.rqg || {});
  var W = function () { return J.workspace; };

  Q.SCHEMA = "rqg-1";
  Q.COMPONENTS = ["descriptive", "causal", "conceptual", "normative"];
  Q.ACCESS = ["inspected", "secondary", "abstract", "lead"];
  Q.LINK_TYPES = ["influence", "antecedent", "parallel", "revision", "terminology"];
  Q.CONTINUITY = ["continuous", "different", "unclear"];
  Q.DISAGREEMENT = ["evidence", "definition", "values", "standard"];
  Q.SAME = ["object", "distinction", "evidence", "answer"];
  Q.LEVELS = ["argument", "criteria", "design"];
  Q.FINDINGS = ["answered", "equivalent", "dispute", "extension", "coverage"];
  Q.DECISIONS = ["retain", "reformulate", "divide", "retire"];

  function blank(v) {
    return v == null || String(v).trim() === "";
  }

  Q.newSource = function (id) {
    return { id: id, author: "", title: "", date: "", dateUncertain: false, edition: "", discipline: "", identifier: "", locator: "", terminology: "", paraphrase: "", access: "", readings: "" };
  };
  Q.newLink = function (id) {
    return { id: id, from: "", to: "", type: "", passage: "", trace: "", reason: "", oldTerm: "", newTerm: "", continuity: "", challenged: "", basis: "" };
  };
  Q.newSearch = function (id) {
    return { id: id, where: "", date: "", query: "", synonyms: "", languages: "", coverage: "", inclusion: "", blindSpots: "", intendedJournal: false };
  };
  Q.newPosition = function (id) {
    return { id: id, label: "", claim: "", plausible: "", answered: "", disputed: "", kind: "" };
  };
  Q.newRevision = function (id) {
    return { id: id, text: "", reason: "", part: false };
  };
  Q.newCase = function (caseId) {
    var f = {};
    Q.FINDINGS.forEach(function (k) { f[k] = { on: false, reason: "", basis: "" }; });
    var same = {};
    Q.SAME.forEach(function (k) { same[k] = ""; });
    var lv = {};
    Q.LEVELS.forEach(function (k) { lv[k] = ""; });
    return {
      caseId: caseId,
      question: {
        original: "", prompted: "", whose: "", premise: "", answer: "",
        components: { descriptive: false, causal: false, conceptual: false, normative: false },
        compound: "", preferred: "", abandon: "", everyOutcomeConfirms: "",
      },
      revisions: [],
      sources: [],
      links: [],
      searches: [],
      journalRecent: "",
      positions: [],
      comparison: { closest: "", ownTranslated: "", priorTranslated: "", same: same, difference: "", levels: lv, basis: "" },
      findings: f,
      decision: { choice: "", rationale: "", strongestPrior: "", unresolved: "", contribution: "", caseAgainst: "", approved: false, basis: "" },
    };
  };

  /* Inputs on which judgements depend. A change in these marks the judgement for review. */
  Q.linkInputs = function (l) {
    return [l.from, l.to, l.type, l.passage, l.trace, l.oldTerm, l.newTerm];
  };
  Q.comparisonInputs = function (c) {
    var s = c.sources.filter(function (x) { return x.id === c.comparison.closest; })[0] || null;
    return [c.question.original, c.revisions.map(function (r) { return r.text; }), s];
  };
  Q.decisionInputs = function (c) {
    return [c.question, c.revisions, c.sources, c.links.map(Q.linkInputs), c.searches, c.positions, c.comparison.same, c.comparison.difference, c.comparison.closest];
  };

  /* Year used for ordering. Accepts "1985", "c. 1985", "1985?", "1980s" (taken as 1980), "-350". */
  Q.year = function (d) {
    var m = String(d || "").match(/(-?\d{1,4})/);
    return m ? Number(m[1]) : null;
  };

  /* Timeline: dated sources in order; the earliest is labelled "earliest located in this search". */
  Q.timeline = function (c) {
    var dated = c.sources.filter(function (s) { return Q.year(s.date) !== null; }).slice().sort(function (a, b) { return Q.year(a.date) - Q.year(b.date); });
    var undated = c.sources.filter(function (s) { return Q.year(s.date) === null; });
    return { dated: dated, undated: undated, earliest: dated.length ? dated[0].id : null };
  };

  function byId(list, id) {
    return list.filter(function (x) { return x.id === id; })[0];
  }

  /* Status of one link: established as drawn, or returned to review. Never upgraded by date order. */
  Q.linkStatus = function (c, l) {
    var reasons = [];
    if (!l.from || !l.to || !byId(c.sources, l.from) || !byId(c.sources, l.to)) reasons.push({ id: "L0" });
    if (!l.type) reasons.push({ id: "L1" });
    if (blank(l.passage)) reasons.push({ id: "L2" });
    if (blank(l.reason)) reasons.push({ id: "L3" });
    if (l.type === "influence" && blank(l.trace)) reasons.push({ id: "L4" });
    if (l.type === "terminology" && (blank(l.oldTerm) || blank(l.newTerm) || !l.continuity)) reasons.push({ id: "L5" });
    if (l.type === "revision" && blank(l.challenged)) reasons.push({ id: "L6" });
    var a = byId(c.sources, l.from);
    var b = byId(c.sources, l.to);
    if (l.type === "influence" && a && b && Q.year(a.date) !== null && Q.year(b.date) !== null && Q.year(a.date) > Q.year(b.date)) reasons.push({ id: "L7" });
    if (W().stale(l, Q.linkInputs(l))) reasons.push({ id: "L8" });
    return { status: reasons.length ? "review" : "supported", reasons: reasons };
  };

  /* Sources sharing an expression: pairs whose relation has not been recorded, and pairs recorded as different. */
  Q.sharedTerms = function (c) {
    var out = [];
    function terms(s) {
      return String(s.terminology || "").toLowerCase().split(/[;,]/).map(function (x) { return x.trim(); }).filter(Boolean);
    }
    for (var i = 0; i < c.sources.length; i++) {
      for (var k = i + 1; k < c.sources.length; k++) {
        var a = c.sources[i];
        var b = c.sources[k];
        var shared = terms(a).filter(function (x) { return terms(b).indexOf(x) >= 0; });
        shared.forEach(function (term) {
          var link = c.links.filter(function (l) {
            return l.type === "terminology" && ((l.from === a.id && l.to === b.id) || (l.from === b.id && l.to === a.id));
          })[0];
          out.push({ term: term, a: a.id, b: b.id, continuity: link ? link.continuity || "" : "" });
        });
      }
    }
    return out;
  };

  Q.coverage = function (c) {
    var inspected = c.sources.filter(function (s) { return s.access === "inspected"; });
    return { sources: c.sources.length, inspected: inspected.length, searches: c.searches.length, sufficient: inspected.length > 0 && c.searches.length > 0 };
  };

  /* All automatic checks. They flag; they never decide. */
  Q.check = function (c) {
    var checks = [];
    var open = [];
    var q = c.question;
    var cov = Q.coverage(c);

    if (blank(q.original)) open.push({ key: "out.original" });
    if (blank(q.answer)) open.push({ key: "out.answer" });
    var comps = Q.COMPONENTS.filter(function (k) { return q.components[k]; });
    if (comps.length > 1 && q.compound !== "no" && !c.revisions.some(function (r) { return r.part; })) checks.push({ id: "Q1", params: { items: comps } });
    if (blank(q.abandon)) open.push({ key: "out.abandon" });
    var blocked = q.everyOutcomeConfirms === "yes";
    if (blocked) checks.push({ id: "Q2" });
    c.revisions.forEach(function (r, i) {
      if (!blank(r.text) && blank(r.reason)) checks.push({ id: "Q3", params: { n: i + 1 } });
    });

    if (!cov.sufficient) checks.push({ id: "S1", params: { sources: cov.sources, inspected: cov.inspected, searches: cov.searches } });
    c.sources.forEach(function (s) {
      if (s.access === "lead" || s.access === "abstract" || s.access === "secondary") checks.push({ id: "S2", params: { source: s.id, access: s.access } });
      if (!s.access) open.push({ key: "out.access", params: { source: s.id } });
    });
    if (c.searches.length && !c.searches.some(function (s) { return s.intendedJournal; })) checks.push({ id: "S3" });
    c.searches.forEach(function (s) {
      if (blank(s.blindSpots)) open.push({ key: "out.blindSpots", params: { n: c.searches.indexOf(s) + 1 } });
    });

    var links = c.links.map(function (l) { return { id: l.id, result: Q.linkStatus(c, l) }; });
    links.forEach(function (x) {
      if (x.result.status === "review") checks.push({ id: "L", params: { link: x.id } });
    });
    Q.sharedTerms(c).forEach(function (p) {
      if (p.continuity === "different") checks.push({ id: "T1", params: { term: p.term, a: p.a, b: p.b } });
      else if (!p.continuity) checks.push({ id: "T2", params: { term: p.term, a: p.a, b: p.b } });
    });

    c.positions.forEach(function (p, i) {
      if (!p.kind) open.push({ key: "out.kind", params: { n: i + 1 } });
    });

    var cmp = c.comparison;
    if (!cmp.closest) open.push({ key: "out.closest" });
    var same = Q.SAME.filter(function (k) { return cmp.same[k] === "yes"; });
    if (cmp.same.answer === "yes" && blank(cmp.difference)) checks.push({ id: "C1" });
    if (same.length === Q.SAME.length) checks.push({ id: "C2" });
    if (blank(cmp.difference)) open.push({ key: "out.difference" });
    if (W().stale(cmp, Q.comparisonInputs(c))) checks.push({ id: "C3" });
    Q.LEVELS.forEach(function (k) {
      if (blank(cmp.levels[k])) open.push({ key: "out.level", params: { level: k } });
    });

    var chosen = Q.FINDINGS.filter(function (k) { return c.findings[k].on; });
    chosen.forEach(function (k) {
      if (blank(c.findings[k].reason)) checks.push({ id: "F1", params: { finding: k } });
    });
    if (!cov.sufficient && chosen.some(function (k) { return k === "extension" || k === "dispute"; })) checks.push({ id: "F2" });
    if (blocked && chosen.length) checks.push({ id: "F3" });
    if (chosen.indexOf("equivalent") >= 0 && /\b(novel|original|first|new)\b/i.test(c.decision.contribution)) checks.push({ id: "F4" });

    var d = c.decision;
    if (d.approved && W().stale(d, Q.decisionInputs(c))) checks.push({ id: "D1" });
    if (d.choice && blank(d.caseAgainst)) open.push({ key: "out.caseAgainst" });
    if (d.choice && blank(d.strongestPrior)) open.push({ key: "out.strongestPrior" });
    if (!d.approved) open.push({ key: "out.approve" });

    /* Status of novelty as recorded. Never computed as a score; without coverage it stays "insufficient coverage". */
    var novelty = !cov.sufficient ? "coverage" : chosen.length ? "recorded" : "open";

    return { checks: checks, open: open, links: links, coverage: cov, novelty: novelty, blocked: blocked, findings: chosen };
  };

  /* Minimal transfer files for other modules. Nothing travels unless the user exports it. */
  Q.transfer = function (c, target) {
    var latest = c.revisions.filter(function (r) { return !blank(r.text); }).slice(-1)[0];
    var question = latest ? latest.text : c.question.original;
    if (target === "academic-claim-builder")
      return { format: "judicium-transfer", from: "question-genealogy", to: target, caseId: c.caseId, approved: !!c.decision.approved, question: question,
        evidence: c.sources.filter(function (s) { return s.access === "inspected"; }).map(function (s) { return { author: s.author, title: s.title, date: s.date, identifier: s.identifier, locator: s.locator }; }) };
    if (target === "warrant-continuity")
      return { format: "judicium-transfer", from: "question-genealogy", to: target, caseId: c.caseId,
        steps: c.links.filter(function (l) { return Q.linkStatus(c, l).status === "review"; }).map(function (l) { return { type: l.type, from: l.from, to: l.to, passage: l.passage, reason: l.reason }; }) };
    return null;
  };

  /* Import validation: returns an error key or null. */
  Q.validate = function (data) {
    if (!data || typeof data !== "object") return "import.noData";
    if (!data.question || typeof data.question !== "object") return "import.malformed";
    var arrays = ["revisions", "sources", "links", "searches", "positions"];
    for (var i = 0; i < arrays.length; i++) if (data[arrays[i]] !== undefined && !Array.isArray(data[arrays[i]])) return "import.malformed";
    return null;
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
