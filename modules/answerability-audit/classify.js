/*
 * JUDICIUM · Module 05 · Institutional Answerability Audit
 * Pure classification logic. No DOM, no network. Runs in the browser and in Node tests.
 *
 * Source: Elden, Å. & Trncik, V. (2026), "When Institutions Cannot Answer: Two Routes to
 * AI-Mediated Unanswerability", Philosophies 11. Section numbers (§) refer to that article.
 * Rule ids (A0, A1, ..., B0, ...) are mapped to their sources in METHODOLOGY-05.md.
 *
 * The two routes are classified separately and never combined. No scores are computed.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var A = (J.iaa = J.iaa || {});

  /* The seven background conditions of institutional grasp (§3, p. 8). */
  A.CONDITIONS = ["engagement", "reflection", "integration", "continuity", "revisability", "contestation", "memory"];

  /* Condition status for the decision class. "impaired" = present but weakened or intermittent (§3, p. 9). */
  A.STATUSES = ["present", "impaired", "displaced", "unknown"];

  /* Observable forms of answerability that do not by themselves establish a bearer (§3, §6.1). */
  A.PROXIES = ["explanation", "records", "signoff", "appeal", "validation", "compliance", "retrospective"];

  /* Routes by which a constituted bearer might reach the deciding grounds (§4, pp. 13–15). */
  A.REACH_ROUTES = ["selfDerivation", "certifyingRecord", "decomposition", "counterfactual", "calibratedExpertise"];

  A.ROUTE_A = ["supported", "noBearer", "partial", "nonConstitution", "insufficient"];
  A.ROUTE_B = ["notAssessed", "deferred", "noConcern", "possible", "insufficient"];

  function filled(s) {
    return typeof s === "string" && s.trim().length > 0;
  }
  function open(v) {
    return v !== "yes" && v !== "no";
  }

  A.newAudit = function (id) {
    var c = {};
    A.CONDITIONS.forEach(function (k) {
      c[k] = { status: "", note: "" };
    });
    var p = {};
    A.PROXIES.forEach(function (k) {
      p[k] = false;
    });
    var r = {};
    A.REACH_ROUTES.forEach(function (k) {
      r[k] = "";
    });
    return {
      id: id,
      title: "",
      source: null, // optional link to a Module 04 transition: { recordId, recordTitle, wteId, wteTitle, classification }
      domain: { decisionClass: "", institution: "", systemRole: "", affected: "", bearer: "" },
      conditions: c,
      threshold: { site: "", siteName: "", reconstruct: "", note: "" },
      proxies: p,
      proxyNote: "",
      reach: {
        assess: "",
        determination: "",
        decomposable: "",
        routes: r,
        note: "",
        reliance: "",
        relianceNote: "",
      },
    };
  };

  A.byStatus = function (audit, status) {
    return A.CONDITIONS.filter(function (k) {
      var s = (audit.conditions[k] || {}).status || "";
      return status === "unknown" ? s === "unknown" || s === "" : s === status;
    });
  };

  /*
   * Route A: is an answerable bearer constituted for this class of decisions?
   * Returns { result, rules, outstanding, notes }.
   */
  A.routeA = function (a) {
    var rules = [];
    var notes = [];
    var outstanding = [];
    var displaced = A.byStatus(a, "displaced");
    var impaired = A.byStatus(a, "impaired");
    var unknown = A.byStatus(a, "unknown");
    var present = A.byStatus(a, "present");
    var t = a.threshold;
    var result;

    unknown.forEach(function (k) {
      outstanding.push({ key: "out.condition", params: { condition: k } });
    });

    if (!filled(a.domain.decisionClass)) {
      outstanding.unshift({ key: "out.decisionClass" });
      return { result: "insufficient", rules: [{ id: "A0" }], outstanding: outstanding, notes: notes, displaced: displaced, impaired: impaired, unknown: unknown, present: present };
    }

    // Threshold (§3, p. 10): is some site placed to weigh the system's grounds against the case evidence?
    // Defeasibility: grasp may be distributed if an authorised team can reconstruct, evaluate, hear and modify.
    var siteExists = t.site === "yes" || t.reconstruct === "yes";
    var crossed = t.site === "no" && t.reconstruct === "no";

    if (crossed) {
      result = "nonConstitution";
      rules.push({ id: "A1" });
      if (displaced.length) rules.push({ id: "A1c", params: { items: displaced } });
      else notes.push({ key: "note.noConvergence" });
    } else if (!siteExists) {
      result = "insufficient";
      rules.push({ id: "A2" });
      if (open(t.site)) outstanding.unshift({ key: "out.site" });
      if (open(t.reconstruct)) outstanding.unshift({ key: "out.reconstruct" });
    } else {
      rules.push({ id: t.site === "yes" ? "A3" : "A3d" });
      if (displaced.length || impaired.length) {
        result = "partial";
        rules.push({ id: "A4", params: { displaced: displaced, impaired: impaired } });
      } else if (unknown.length) {
        result = "insufficient";
        rules.push({ id: "A5", params: { items: unknown } });
      } else if (!filled(a.domain.bearer)) {
        // Conditions alone do not settle who is to answer: no positive result without a named bearer (IC5-15).
        result = "noBearer";
        rules.push({ id: "A6b" });
      } else {
        result = "supported";
        rules.push({ id: "A6" });
      }
    }

    var proxies = A.PROXIES.filter(function (k) {
      return a.proxies[k];
    });
    if (proxies.length && result !== "supported") rules.push({ id: "PX", params: { items: proxies } });

    return { result: result, rules: rules, outstanding: outstanding, notes: notes, displaced: displaced, impaired: impaired, unknown: unknown, present: present, proxies: proxies };
  };

  /*
   * Route B: can a constituted bearer reach the grounds of a particular determination?
   * Conjectural and conditional (§4). Assessed only once a bearer is constituted (§5, sequencing rule).
   */
  A.routeB = function (a, routeAResult) {
    var rules = [];
    var notes = [];
    var outstanding = [];
    var r = a.reach;
    var result;

    if (r.assess !== "yes") {
      return { result: "notAssessed", rules: [{ id: "B0" }], outstanding: outstanding, notes: notes };
    }
    if (routeAResult === "nonConstitution" || routeAResult === "insufficient") {
      rules.push({ id: routeAResult === "nonConstitution" ? "B1" : "B1i" });
      return { result: "deferred", rules: rules, outstanding: outstanding, notes: notes };
    }
    if (!filled(r.determination)) {
      outstanding.push({ key: "out.determination" });
      return { result: "insufficient", rules: [{ id: "B2" }], outstanding: outstanding, notes: notes };
    }

    var available = A.REACH_ROUTES.filter(function (k) {
      return r.routes[k] === "yes";
    });
    var closed = A.REACH_ROUTES.filter(function (k) {
      return r.routes[k] === "no";
    });
    var openRoutes = A.REACH_ROUTES.filter(function (k) {
      return open(r.routes[k]);
    });

    if (r.decomposable === "yes") {
      result = "noConcern";
      rules.push({ id: "B3" });
    } else if (available.length) {
      result = "noConcern";
      rules.push({ id: "B4", params: { items: available } });
    } else if (r.decomposable === "no" && closed.length === A.REACH_ROUTES.length) {
      result = "possible";
      rules.push({ id: "B5" });
    } else {
      result = "insufficient";
      rules.push({ id: "B6" });
      if (open(r.decomposable)) outstanding.push({ key: "out.decomposable" });
      openRoutes.forEach(function (k) {
        outstanding.push({ key: "out.route", params: { route: k } });
      });
    }

    // The antecedent that answering requires the grounds, not warranted reliance, is left open (§5, §6.3, §8.3).
    if (result === "possible") {
      if (r.reliance === "yes") rules.push({ id: "B7a" });
      else rules.push({ id: "B7" });
      if (open(r.reliance)) outstanding.push({ key: "out.reliance" });
    }
    return { result: result, rules: rules, outstanding: outstanding, notes: notes };
  };

  A.classify = function (a) {
    var ra = A.routeA(a);
    var rb = A.routeB(a, ra.result);
    if (open(a.reach.assess)) rb.outstanding.push({ key: "out.assessReach" });
    if (!filled(a.domain.bearer)) ra.outstanding.push({ key: "out.bearer" });
    return { routeA: ra, routeB: rb };
  };

  A.classifyAll = function (audits) {
    var out = {};
    audits.forEach(function (a) {
      out[a.id] = A.classify(a);
    });
    return out;
  };

  /*
   * Information exchange with Module 04: build audits from a Warrant Continuity record.
   * Only identifying fields are carried over; Module 04's classification is shown as context
   * and never enters this module's classification.
   */
  A.fromWarrantRecord = function (rec, makeId) {
    if (!rec || rec.module !== "warrant-continuity" || !rec.data || !Array.isArray(rec.data.wtes)) return [];
    var classes = J.wcc && J.wcc.classifyAll ? J.wcc.classifyAll(rec.data.wtes) : {};
    return rec.data.wtes.map(function (w, i) {
      var a = A.newAudit(makeId());
      var name = w.title && w.title.trim() ? w.title : "Transition " + (i + 1);
      a.title = name;
      a.domain.decisionClass = (w.subsequent && w.subsequent.decision) || "";
      a.domain.bearer = (w.responsibility && w.responsibility.ownerName) || (w.subsequent && w.subsequent.owner) || "";
      a.domain.affected = (w.subsequent && w.subsequent.consequences) || "";
      a.source = {
        recordId: rec.id || "",
        recordTitle: rec.title || "",
        wteId: w.id,
        wteTitle: name,
        classification: classes[w.id] ? classes[w.id].classification : "",
      };
      return a;
    });
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
