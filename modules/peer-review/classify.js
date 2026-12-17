/*
 * JUDICIUM · Module 09 · Peer Review Second Opinion
 * Pure logic: automatic consistency checks, shared issues, version comparison and minimised exports.
 * No DOM, no network. The unit of analysis is one objection to one claim in a specified manuscript version.
 * Findings are the user's; the software flags missing or incompatible entries and never decides validity.
 * Every check id is mapped to the development brief in METHODOLOGY-09.md.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var P = (J.prs = J.prs || {});
  var W = function () { return J.workspace; };

  P.SCHEMA = "prs-1";
  P.MODES = ["author", "reviewer", "editor"];
  P.CLAIM_KINDS = ["empirical", "conceptual", "mixed"];
  P.REMEDY_KINDS = ["empirical", "conceptual", "presentation"];
  P.DIRECTIONS = ["expand", "shorten"];
  P.STRONGEST = ["authorClaim", "grounds", "reviewerReading", "whyMatters", "resolve"];
  P.CHECKS = ["textual", "grounds", "relevance", "method", "consistency", "proportionality", "revisability"];
  P.LOCATIONS = ["abstract", "main", "tables", "conclusion"];
  P.LOC_STATUS = ["changed", "unchanged", "notChecked"];
  P.RESPONSE_TYPES = ["agreement", "partial", "rebuttal", "clarification"];
  P.TRANSFERS = ["inference", "authorship", "priority"];
  P.DIMENSIONS = {
    reading: ["supported", "ambiguity", "contradicted", "insufficient"],
    objection: ["substantiated", "partly", "disagreement", "unsupported", "unresolved"],
    consequence: ["central", "bounded", "explanation", "presentation", "unclear"],
    remedy: ["necessary", "option", "disproportionate", "unrelated", "unresolved"],
    response: ["resolved", "partly", "rebutted", "open", "none"],
  };
  P.DIM_KEYS = ["reading", "objection", "consequence", "remedy", "response"];
  P.RECOMMENDATIONS = ["accept", "minor", "major", "reject", "other"];

  function blank(v) {
    return v == null || String(v).trim() === "";
  }
  function map(keys, fn) {
    var o = {};
    keys.forEach(function (k) { o[k] = fn(k); });
    return o;
  }

  P.newClaim = function (id) {
    return { id: id, text: "", location: "", kind: "" };
  };
  P.newObjection = function (id) {
    return {
      id: id, parentId: "", sameAs: "", report: "", version: "", claimId: "", passage: "", location: "", wording: "",
      compound: "", remedy: "", remedyKind: "", premise: "", criterion: "", section: "", direction: "",
      universal: "", limited: "",
      strongest: map(P.STRONGEST, function () { return ""; }),
      checks: map(P.CHECKS, function () { return ""; }),
      findings: map(P.DIM_KEYS, function () { return { value: "", reason: "", ref: "", basis: "" }; }),
      smallestRemedy: "",
      response: { type: "", text: "" },
      revision: {
        wording: "", verifyLocation: "", verified: false,
        appears: map(P.LOCATIONS, function () { return false; }),
        status: map(P.LOCATIONS, function () { return ""; }),
      },
      uncertainty: "", transfer: "", confidential: "",
    };
  };
  P.newRecommendation = function (id) {
    return { id: id, report: "", recommendation: "", rationale: "", objections: {} };
  };
  P.newCase = function (caseId, mode) {
    return {
      caseId: caseId,
      mode: mode || "",
      reminderAck: false,
      manuscript: { label: "", version: "", criteria: "" },
      claims: [],
      objections: [],
      recommendations: [],
    };
  };

  function byId(list, id) {
    return list.filter(function (x) { return x.id === id; })[0];
  }
  P.claimOf = function (c, o) {
    return byId(c.claims, o.claimId) || null;
  };

  /* Inputs on which each finding depends. A change marks the finding for review. */
  P.findingInputs = function (c, o, dim) {
    var claim = P.claimOf(c, o);
    if (dim === "response") return [o.response, o.revision, o.wording, o.passage];
    return [claim ? [claim.text, claim.kind] : null, o.version, o.passage, o.location, o.wording, o.remedy, o.remedyKind, o.premise, o.strongest];
  };

  /* Shared issues: objections linked by "same issue as", grouped transitively. Each group is one issue. */
  P.issues = function (c) {
    var parent = {};
    function find(x) {
      while (parent[x] && parent[x] !== x) x = parent[x];
      return x;
    }
    c.objections.forEach(function (o) { parent[o.id] = o.id; });
    c.objections.forEach(function (o) {
      if (o.sameAs && parent[o.sameAs]) parent[find(o.id)] = find(o.sameAs);
    });
    var groups = {};
    c.objections.forEach(function (o) {
      if (P.isSplitParent(c, o)) return;
      var r = find(o.id);
      (groups[r] = groups[r] || []).push(o.id);
    });
    return Object.keys(groups).map(function (k) { return groups[k]; });
  };

  /* Locations where the disputed wording appears but has not been shown to change. */
  P.openLocations = function (o) {
    return P.LOCATIONS.filter(function (k) { return o.revision.appears[k] && o.revision.status[k] !== "changed"; });
  };
  /* A revision counts as claimed once revised wording or a changed location is recorded, or the response is marked
     (partly) resolved. Agreement in a letter alone is not a revision. */
  P.revisionClaimed = function (o) {
    return !blank(o.revision.wording) || P.LOCATIONS.some(function (k) { return o.revision.status[k] === "changed"; }) ||
      o.findings.response.value === "resolved" || o.findings.response.value === "partly";
  };
  /* A comment that has been split is carried by its parts; it keeps the original text but is not a separate issue. */
  P.isSplitParent = function (c, o) {
    return c.objections.some(function (x) { return x.parentId === o.id; });
  };

  /* Checks for one objection. Returns { checks, open }. */
  P.checkObjection = function (c, o) {
    var checks = [];
    var open = [];
    var f = o.findings;
    var claim = P.claimOf(c, o);
    if (!claim) checks.push({ id: "O0" });
    if (blank(o.version)) open.push({ key: "out.version" });
    if (blank(o.wording)) open.push({ key: "out.wording" });
    if (o.compound === "yes" && !c.objections.some(function (x) { return x.parentId === o.id; })) checks.push({ id: "O1" });

    if (blank(o.passage)) {
      open.push({ key: "out.passage" });
      if (f.reading.value && f.reading.value !== "insufficient") checks.push({ id: "O2" });
    }
    if (o.universal === "yes" && o.limited === "yes") {
      checks.push({ id: "O3" });
      if (f.reading.value === "supported") checks.push({ id: "O3i" });
    }
    if (claim && claim.kind === "conceptual" && o.remedyKind === "empirical" && blank(o.premise)) {
      checks.push({ id: "O4" });
      if (f.remedy.value && f.remedy.value !== "unresolved") checks.push({ id: "O4i" });
    }
    P.DIM_KEYS.forEach(function (d) {
      if (!f[d].value) return;
      if (blank(f[d].reason)) checks.push({ id: "O5", params: { dim: d } });
      if (blank(f[d].ref)) checks.push({ id: "O6", params: { dim: d } });
      if (W().stale(f[d], P.findingInputs(c, o, d))) checks.push({ id: "O11", params: { dim: d } });
    });
    if ((f.objection.value === "substantiated" || f.objection.value === "partly") && f.reading.value === "contradicted") checks.push({ id: "O7" });
    if (f.objection.value === "substantiated" && blank(o.strongest.grounds)) checks.push({ id: "O8" });

    /* Where the objection is rebutted with reasons, the wording may legitimately stay (revision is then inapplicable). */
    var still = f.response.value === "rebutted" ? [] : P.openLocations(o);
    if (still.length) {
      checks.push({ id: "V1", params: { items: still } });
      if (f.response.value === "resolved") checks.push({ id: "V2", params: { items: still } });
    }
    if (P.revisionClaimed(o) && !o.revision.verified) checks.push({ id: "V3" });

    if (P.STRONGEST.some(function (k) { return blank(o.strongest[k]); })) open.push({ key: "out.strongest" });
    P.DIM_KEYS.forEach(function (d) {
      if (!f[d].value) open.push({ key: "out.finding", params: { dim: d } });
    });
    if (c.mode === "author" && !o.response.type) open.push({ key: "out.response" });
    if (c.mode === "reviewer" && (f.objection.value === "unsupported" || f.remedy.value === "disproportionate") && blank(o.smallestRemedy)) open.push({ key: "out.smallest" });
    return { checks: checks, open: open };
  };

  /* All checks. They flag; they never decide. */
  P.check = function (c) {
    var per = c.objections.map(function (o) { return { id: o.id, result: P.checkObjection(c, o) }; });
    var checks = [];
    var open = [];
    if (!c.mode) open.push({ key: "out.mode" });
    if (!c.reminderAck) open.push({ key: "out.reminder" });

    /* Expansion against shortening: a conflict only where both refer to the same section. */
    var dirs = c.objections.filter(function (o) { return o.direction && !blank(o.section); });
    for (var i = 0; i < dirs.length; i++) {
      for (var k = i + 1; k < dirs.length; k++) {
        var a = dirs[i];
        var b = dirs[k];
        if (a.direction !== b.direction && String(a.section).trim().toLowerCase() === String(b.section).trim().toLowerCase())
          checks.push({ id: "K1", params: { a: a.id, b: b.id, section: a.section } });
      }
    }
    /* Shared issues raised in more than one report: repetition supplies no independent grounds. */
    var issues = P.issues(c);
    issues.forEach(function (g) {
      if (g.length < 2) return;
      var reports = {};
      g.forEach(function (id) { reports[(byId(c.objections, id).report || id).trim().toLowerCase()] = true; });
      if (Object.keys(reports).length > 1) checks.push({ id: "K2", params: { items: g, n: g.length } });
    });
    c.recommendations.forEach(function (r) {
      if (r.recommendation && blank(r.rationale)) checks.push({ id: "K3", params: { rec: r.id } });
      var linked = Object.keys(r.objections || {}).filter(function (k) { return r.objections[k] && byId(c.objections, k); });
      if (r.recommendation && !linked.length) checks.push({ id: "K4", params: { rec: r.id } });
    });
    return { objections: per, checks: checks, open: open, issues: issues };
  };

  /* Objections whose issue is still open: no response yet, still open, or partly resolved, or disputed wording remaining. */
  P.remaining = function (c) {
    return c.objections.filter(function (o) {
      if (P.isSplitParent(c, o)) return false;
      var v = o.findings.response.value;
      if (v === "rebutted") return false;
      return v !== "resolved" || P.openLocations(o).length > 0;
    });
  };

  /* Author-facing export. An allowlist: no report labels, no confidential notes, no record title or versions. */
  P.authorFacing = function (c, lang, revisionDate) {
    return {
      format: "judicium-author-facing",
      module: "peer-review",
      schemaVersion: P.SCHEMA,
      language: lang,
      caseId: c.caseId,
      revisionDate: revisionDate,
      mode: c.mode,
      manuscriptVersion: c.manuscript.version,
      items: c.objections.map(function (o, i) {
        var claim = P.claimOf(c, o);
        return {
          n: i + 1,
          claim: claim ? claim.text : "",
          location: o.location,
          comment: o.wording,
          remedyRequested: o.remedy,
          whatWouldResolve: o.strongest.resolve,
          responseType: o.response.type,
          response: o.response.text,
          revisedWording: o.revision.wording,
          revisionVerified: !!o.revision.verified,
          verificationLocation: o.revision.verified ? o.revision.verifyLocation : "",
          stillOpenIn: P.openLocations(o),
          status: o.findings.response.value,
        };
      }),
    };
  };

  /* Minimal transfers. Confidential notes travel only if the user ticks the option in the preview. */
  P.transfer = function (c, target, withConfidential) {
    var tag = { "warrant-continuity": "inference", "authorship-answerability": "authorship", "question-genealogy": "priority" }[target];
    if (!tag) return null;
    return {
      format: "judicium-transfer", from: "peer-review", to: target, caseId: c.caseId,
      items: c.objections.filter(function (o) { return o.transfer === tag; }).map(function (o) {
        var claim = P.claimOf(c, o);
        var x = { claim: claim ? claim.text : "", passage: o.passage, location: o.location, objection: o.wording, grounds: o.strongest.grounds };
        if (withConfidential && !blank(o.confidential)) x.confidential = o.confidential;
        return x;
      }),
    };
  };

  P.validate = function (data) {
    if (!data || typeof data !== "object") return "import.noData";
    if (data.mode && P.MODES.indexOf(data.mode) < 0) return "import.malformed";
    var arrays = ["claims", "objections", "recommendations"];
    for (var i = 0; i < arrays.length; i++) if (!Array.isArray(data[arrays[i]])) return "import.malformed";
    for (var k = 0; k < data.objections.length; k++) if (!data.objections[k] || typeof data.objections[k] !== "object") return "import.malformed";
    return null;
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
