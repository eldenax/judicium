/*
 * JUDICIUM · Module 04 · Warrant Continuity Checker
 * Pure classification logic. No DOM, no network. Runs in the browser and in Node tests.
 *
 * Every rule carries an id (R0, R1, ...). METHODOLOGY.md maps each id to its source
 * in Elden (2026), "The Warrant Continuity Principle", or marks it as an implementation choice.
 *
 * No numerical scores, percentages or weights are computed, by design (see METHODOLOGY.md).
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var W = (J.wcc = J.wcc || {});

  /* Dimensions along which a transition may differ from the original assessment (Stage 3). */
  W.DIMENSIONS = [
    "proposition",
    "purpose",
    "population",
    "standard",
    "conditions",
    "setting",
    "stage",
    "generalisation",
    "responsibility",
    "assumption",
  ];

  /* Forms an evidential bridge may take (Stage 4). "reapproval" is listed so that it can be refused. */
  W.BRIDGE_FORMS = [
    "validation",
    "analysis",
    "expert",
    "legal",
    "theory",
    "applicability",
    "operationalRule",
    "reapproval",
  ];
  W.NON_QUALIFYING_FORMS = ["reapproval"];

  /* Capacities of the decision owner (Stage 6). */
  W.CAPACITIES = [
    "obtainEvidence",
    "examineAssumptions",
    "challengeCriteria",
    "refer",
    "reviseSuspend",
    "reasonedDetermination",
  ];

  W.PATHWAYS = ["covered", "bridge", "narrow", "uncertainty", "approval"];

  W.CLASSIFICATIONS = [
    "maintained",
    "extended",
    "narrowed",
    "uncertainty",
    "required",
    "unsupported",
    "indeterminate",
  ];

  function filled(s) {
    return typeof s === "string" && s.trim().length > 0;
  }
  function open(v) {
    return v !== "yes" && v !== "no";
  }

  W.newWTE = function (id) {
    var m = {};
    W.DIMENSIONS.forEach(function (d) {
      m[d] = { changed: "", material: "", note: "" };
    });
    var caps = {};
    W.CAPACITIES.forEach(function (c) {
      caps[c] = "";
    });
    var forms = {};
    W.BRIDGE_FORMS.forEach(function (f) {
      forms[f] = false;
    });
    return {
      id: id,
      title: "",
      from: null,
      original: { claim: "", evidence: "", conditions: "", limitations: "" },
      subsequent: { claim: "", decision: "", owner: "", consequences: "", recordAsEvidence: "", recordNote: "" },
      materiality: m,
      criterion: { original: "", adequate: "", note: "" },
      bridge: { forms: forms, description: "", support: "", coverage: {} },
      responsibility: { ownerIdentified: "", ownerName: "", capacities: caps, existingProcess: "", existingNote: "" },
      decision: {
        pathway: "",
        narrowedClaim: "",
        narrowedWithin: "",
        narrowedNote: "",
        uncertainty: { gap: "", justification: "", safeguards: "", reassessment: "", accountable: "" },
        authorised: "",
        authorisedBy: "",
      },
    };
  };

  /* Material gaps: what a bridge would have to cover. */
  W.gaps = function (w) {
    var g = [];
    W.DIMENSIONS.forEach(function (d) {
      var x = w.materiality[d] || {};
      if (x.changed === "yes" && x.material === "yes") g.push(d);
    });
    if (w.criterion.adequate === "no") g.push("criterion");
    if (w.subsequent.recordAsEvidence === "yes") g.push("record");
    return g;
  };

  /* Questions that are still open and that bear on materiality. */
  W.unresolved = function (w) {
    var u = [];
    W.DIMENSIONS.forEach(function (d) {
      var x = w.materiality[d] || {};
      if (open(x.changed)) u.push(d);
      else if (x.changed === "yes" && open(x.material)) u.push(d);
    });
    if (open(w.criterion.adequate)) u.push("criterion");
    if (open(w.subsequent.recordAsEvidence)) u.push("record");
    return u;
  };

  W.bridgeState = function (w, gaps) {
    var forms = Object.keys(w.bridge.forms).filter(function (f) {
      return w.bridge.forms[f];
    });
    var qualifying = forms.filter(function (f) {
      return W.NON_QUALIFYING_FORMS.indexOf(f) < 0;
    });
    var cov = gaps.map(function (g) {
      return w.bridge.coverage[g] || "";
    });
    return {
      forms: forms,
      qualifying: qualifying,
      onlyReapproval: forms.length > 0 && qualifying.length === 0,
      explained: filled(w.bridge.support),
      allYes: gaps.length > 0 && cov.every(function (c) { return c === "yes"; }),
      anyNo: cov.some(function (c) { return c === "no"; }),
      uncovered: gaps.filter(function (g) { return w.bridge.coverage[g] !== "yes"; }),
    };
  };

  W.uncertaintyComplete = function (w) {
    var u = w.decision.uncertainty;
    return filled(u.gap) && filled(u.justification) && filled(u.safeguards) && filled(u.reassessment) && filled(u.accountable);
  };

  /*
   * classify(wte, context) -> {
   *   classification, evidential, rules:[{id, params}], gaps, unresolved, bridge,
   *   authorisation, responsibility, outstanding:[{key, params}], notes:[{key, params}]
   * }
   * context.predecessor: classification object of the linked earlier WTE, if any.
   */
  W.classify = function (w, context) {
    context = context || {};
    var rules = [];
    var notes = [];
    var outstanding = [];
    var gaps = W.gaps(w);
    var unresolved = W.unresolved(w);
    var bridge = W.bridgeState(w, gaps);
    var p = w.decision.pathway;
    var c;

    // R0: the two claims must be stated before anything can be assessed.
    var missing = [];
    if (!filled(w.original.claim)) missing.push("original.claim");
    if (!filled(w.original.evidence)) missing.push("original.evidence");
    if (!filled(w.subsequent.claim)) missing.push("subsequent.claim");
    missing.forEach(function (m) {
      outstanding.push({ key: "out.missing", params: { field: m } });
    });

    if (missing.length) {
      c = "indeterminate";
      rules.push({ id: "R0", params: { fields: missing } });
    } else if (gaps.length === 0) {
      if (unresolved.length === 0) {
        c = "maintained";
        rules.push({ id: "R1" });
      } else {
        c = "indeterminate";
        rules.push({ id: "R2", params: { items: unresolved } });
      }
    } else {
      rules.push({ id: "G", params: { gaps: gaps } });
      var narrowed = p === "narrow" && filled(w.decision.narrowedClaim) && w.decision.narrowedWithin === "yes";
      if (narrowed) {
        c = "narrowed";
        rules.push({ id: "R3" });
      } else if (p === "narrow" && w.decision.narrowedWithin !== "no") {
        c = "indeterminate";
        rules.push({ id: "R3b" });
      } else {
        if (p === "narrow") notes.push({ key: "note.narrowOutside" });
        var bridged = bridge.allYes && bridge.explained && bridge.qualifying.length > 0 && unresolved.length === 0;
        if (bridged) {
          c = "extended";
          rules.push({ id: "R4" });
          if (p && p !== "bridge") notes.push({ key: "note.pathwayMismatch", params: { pathway: p } });
        } else if (p === "uncertainty") {
          if (W.uncertaintyComplete(w)) {
            c = "uncertainty";
            rules.push({ id: "R5" });
          } else {
            c = "indeterminate";
            rules.push({ id: "R5b" });
            outstanding.push({ key: "out.uncertaintyIncomplete" });
          }
        } else if (p === "covered" || p === "approval") {
          c = "unsupported";
          rules.push({ id: p === "approval" ? "R6a" : "R6b" });
        } else if (p === "bridge" || p === "narrow") {
          if (bridge.anyNo || bridge.onlyReapproval || (bridge.allYes && !bridge.explained)) {
            c = bridge.anyNo || bridge.onlyReapproval ? "unsupported" : "indeterminate";
            rules.push({ id: c === "unsupported" ? "R7a" : "R7c" });
          } else {
            c = "indeterminate";
            rules.push({ id: "R7b" });
          }
        } else {
          c = "required";
          rules.push({ id: "R8" });
        }
      }
      if (bridge.onlyReapproval) notes.push({ key: "note.reapproval" });
      if (bridge.allYes && !bridge.explained) outstanding.push({ key: "out.bridgeExplain" });
      if (bridge.forms.length && bridge.qualifying.length && !bridge.allYes && c !== "narrowed") {
        bridge.uncovered.forEach(function (g) {
          if (open(w.bridge.coverage[g])) outstanding.push({ key: "out.bridgeCoverage", params: { gap: g } });
        });
      }
    }

    unresolved.forEach(function (u) {
      outstanding.push({ key: "out.unresolved", params: { item: u } });
    });
    if (p === "") outstanding.push({ key: "out.pathway" });

    // Separate dimension: authorisation. It never alters the evidential classification (R9).
    var auth = w.decision.authorised || "";
    if (auth === "yes" && ["unsupported", "uncertainty", "required"].indexOf(c) >= 0) {
      rules.push({ id: "R9" });
    }
    if (open(auth)) outstanding.push({ key: "out.authorised" });

    // Separate dimension: responsibility (Stage 6). Reported, not scored.
    var r = w.responsibility;
    var capsNo = W.CAPACITIES.filter(function (k) { return r.capacities[k] === "no"; });
    var capsOpen = W.CAPACITIES.filter(function (k) { return open(r.capacities[k]); });
    var resp;
    if (r.ownerIdentified === "no") resp = "noOwner";
    else if (r.ownerIdentified !== "yes") resp = "unknown";
    else if (capsNo.length) resp = "limited";
    else if (capsOpen.length) resp = "partial";
    else resp = "documented";
    if (r.ownerIdentified === "no") rules.push({ id: "R10" });
    if (open(r.ownerIdentified)) outstanding.push({ key: "out.owner" });
    capsOpen.forEach(function (k) {
      outstanding.push({ key: "out.capacity", params: { capacity: k } });
    });
    if (r.existingProcess === "yes") notes.push({ key: "note.existingProcess" });
    if (open(r.existingProcess)) outstanding.push({ key: "out.existingProcess" });

    // Linked transitions: an unestablished starting claim is flagged (implementation choice, R11).
    var pred = context.predecessor;
    if (pred && ["unsupported", "required", "indeterminate"].indexOf(pred.classification) >= 0) {
      rules.push({ id: "R11", params: { predecessor: context.predecessorLabel || "", predClass: pred.classification } });
    }

    var evidential = {
      maintained: "covered",
      extended: "bridged",
      narrowed: "restricted",
      uncertainty: "gapAcknowledged",
      required: "gapOpen",
      unsupported: "gapUnacknowledged",
      indeterminate: "undetermined",
    }[c];

    return {
      classification: c,
      evidential: evidential,
      rules: rules,
      gaps: gaps,
      unresolved: unresolved,
      bridge: bridge,
      authorisation: auth || "unanswered",
      responsibility: { status: resp, missing: capsNo, open: capsOpen },
      outstanding: outstanding,
      notes: notes,
    };
  };

  /* Classify every WTE in a record, resolving links in order. */
  W.classifyAll = function (wtes) {
    var out = {};
    var byId = {};
    wtes.forEach(function (w, i) {
      byId[w.id] = { w: w, i: i };
    });
    function run(w, seen) {
      if (out[w.id]) return out[w.id];
      var ctx = {};
      if (w.from && byId[w.from] && !seen[w.from]) {
        seen[w.id] = true;
        ctx.predecessor = run(byId[w.from].w, seen);
        ctx.predecessorLabel = String(byId[w.from].i + 1);
      }
      out[w.id] = W.classify(w, ctx);
      return out[w.id];
    }
    wtes.forEach(function (w) {
      run(w, {});
    });
    return out;
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
