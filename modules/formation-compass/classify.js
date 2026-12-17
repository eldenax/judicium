/*
 * JUDICIUM · Module 07 · Formation Compass
 * Pure classification logic. No DOM, no network. Runs in the browser and in Node tests.
 *
 * Every rule carries an id. METHODOLOGY-07.md maps each id to its source.
 * The unit is one assessment of one formative change, within a stated domain, at one point in time.
 * Assessments of the same change at different times share a series name (longitudinal view).
 * Formation, its completion (enactment, ownership), autonomy, manipulation and structural curvature
 * are separate dimensions. They are never combined into a score.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var C = (J.fc = J.fc || {});

  C.ENVIRONMENTS = ["genai", "education", "professional", "social", "recommendation", "workplace", "religious", "institutional", "interpersonal", "other"];
  C.ENV_FIELDS = ["duration", "frequency", "intensity", "purpose", "developmental"];
  C.BASELINE = ["problems", "explanations", "relevance", "judgement", "disagreement", "mistakes", "revision"];
  /* §3: changes that can accompany formation without being sufficient for it; the last two are added by the instructions. */
  C.ALTERNATIVES = ["learning", "socialization", "reinforcement", "habituation", "information", "optimization", "moral", "assistance"];
  C.CONDITIONS = ["durability", "integration", "restructuring", "generativity"];
  C.COND_STATUS = ["supported", "partial", "contradicted", "insufficient", "notYet"];
  C.COND_FIELDS = ["evidence", "counter", "examples", "alternatives", "uncertainty"];
  C.SITES = ["perception", "deliberation", "decisions", "behaviour", "unfamiliar", "conflict"];
  C.SITE_STATUS = ["expressed", "notExpressed", "noOpportunity", "unknown"];
  C.OWNERSHIP = ["reasons", "explain", "withoutReinforcement", "revise", "reflected"];
  C.STRANDS = ["procedural", "external", "competence"];
  C.STRAND_STATUS = ["deficient", "notDeficient", "unresolved"];
  C.CURVATURE = ["recursive", "anticipatory", "teleological", "opacity"];
  C.SIGNIFICANCE = ["scope", "duration", "displacement"];
  C.FACILITATES = ["unfamiliar", "disagreement", "revision", "possibilities", "interruption", "alternatives"];
  C.AI_DOMAINS = ["problem", "attention", "interpretation", "judgement", "resistance", "creativity", "responsibility", "transfer"];
  C.AI_DIRECTIONS = ["strengthened", "weakened", "unchanged", "unclear"];
  C.COMPARISON = ["lower", "similar", "higher", "notCompared"];
  C.WAVES = ["baseline", "w2", "m1", "m3", "m6", "m12"];

  C.FORMATION = ["supported", "emerging", "localAdaptation", "notSupported", "indeterminate"];
  C.ENACTMENT = ["enacted", "latent", "notEnacted", "unresolved"];
  C.OWNERSHIP_RESULTS = ["selfFormation", "notOwned", "unresolved"];
  C.AUTONOMY = ["conducive", "compromising", "unresolved"];
  C.MANIPULATION = ["notIndicated", "influenceOnly", "bypassing", "engaging", "unresolved"];
  C.CURV_STATUS = ["supported", "partial", "contradicted", "insufficient"];
  C.CURV_RESULTS = ["indicated", "notIndicated", "unresolved", "notAssessed"];

  function blank(v) {
    return v == null || String(v).trim() === "";
  }
  function mapKeys(keys, fn) {
    var o = {};
    keys.forEach(function (k) {
      o[k] = fn(k);
    });
    return o;
  }
  function str() {
    return "";
  }

  C.newAssessment = function (id) {
    return {
      id: id,
      series: "",
      wave: "",
      waveLabel: "",
      date: "",
      source: null,
      environment: { types: mapKeys(C.ENVIRONMENTS, function () { return false; }), otherText: "", description: "", duration: "", frequency: "", intensity: "", purpose: "", developmental: "" },
      domain: "",
      change: "",
      behaviourChanged: "",
      performance: "",
      performanceNote: "",
      baseline: { items: mapKeys(C.BASELINE, str), kind: "" },
      alternatives: { items: mapKeys(C.ALTERNATIVES, function () { return false; }), note: "" },
      conditions: mapKeys(C.CONDITIONS, function () {
        return { status: "", evidence: "", counter: "", examples: "", alternatives: "", uncertainty: "" };
      }),
      reach: "",
      enactment: { sites: mapKeys(C.SITES, str), evidence: "" },
      ownership: { answers: mapKeys(C.OWNERSHIP, str), note: "" },
      autonomy: { strands: mapKeys(C.STRANDS, function () { return { status: "", evidence: "" }; }), developing: "", developmentalNote: "" },
      manipulation: { restricted: "", bypassing: "", engaging: "", intention: "", intentionEvidence: "" },
      adequacy: { verdict: "", reasons: "" },
      curvature: {
        assess: "",
        conditions: mapKeys(C.CURVATURE, function () { return { status: "", evidence: "" }; }),
        significance: mapKeys(C.SIGNIFICANCE, str),
        facilitates: mapKeys(C.FACILITATES, str),
        note: "",
        theology: "",
      },
      ai: {
        assess: "",
        domains: mapKeys(C.AI_DOMAINS, function () { return { direction: "", note: "" }; }),
        assisted: "",
        unassisted: "",
        comparison: "",
        capacity: "",
        why: "",
        affectsJudgement: "",
      },
    };
  };

  function listOf(keys, pred) {
    return keys.filter(pred);
  }

  /* Formation simpliciter (§4.2, §9). The four conditions are jointly constitutive: no compensation. */
  C.formation = function (a) {
    var rules = [];
    var outstanding = [];
    var st = mapKeys(C.CONDITIONS, function (k) {
      return a.conditions[k].status || "";
    });
    C.CONDITIONS.forEach(function (k) {
      if (!st[k]) outstanding.push({ key: "out.condition", params: { item: k } });
    });
    var supported = listOf(C.CONDITIONS, function (k) { return st[k] === "supported"; });
    var contradicted = listOf(C.CONDITIONS, function (k) { return st[k] === "contradicted"; });
    var openish = listOf(C.CONDITIONS, function (k) { return st[k] !== "supported" && st[k] !== "contradicted"; });
    var some = listOf(C.CONDITIONS, function (k) { return st[k] === "supported" || st[k] === "partial"; });

    var result;
    if (supported.length === 4) {
      result = "supported";
      rules.push({ id: "F1" });
    } else if (a.behaviourChanged === "yes" && st.restructuring === "contradicted") {
      result = "localAdaptation";
      rules.push({ id: "F2" });
    } else if (contradicted.length) {
      result = "notSupported";
      rules.push({ id: "F3", params: { items: contradicted } });
    } else if (some.length) {
      result = "emerging";
      rules.push({ id: "F4", params: { items: openish } });
    } else {
      result = "indeterminate";
      rules.push({ id: "F5" });
    }
    if (blank(a.domain)) outstanding.push({ key: "out.domain" });
    if (blank(a.change)) outstanding.push({ key: "out.change" });
    return { result: result, statuses: st, rules: rules, outstanding: outstanding };
  };

  /* Enacted formation (§5.1). Absence of opportunity is not absence of enactment. */
  C.enactment = function (a) {
    var s = a.enactment.sites;
    var expressed = listOf(C.SITES, function (k) { return s[k] === "expressed"; });
    var notExpressed = listOf(C.SITES, function (k) { return s[k] === "notExpressed"; });
    var noOpp = listOf(C.SITES, function (k) { return s[k] === "noOpportunity"; });
    if (expressed.length) return { result: "enacted", rules: [{ id: "E1", params: { items: expressed } }], outstanding: [] };
    if (noOpp.length && !notExpressed.length) return { result: "latent", rules: [{ id: "E2" }], outstanding: [] };
    if (notExpressed.length && !listOf(C.SITES, function (k) { return !s[k] || s[k] === "unknown"; }).length && !noOpp.length)
      return { result: "notEnacted", rules: [{ id: "E3" }], outstanding: [] };
    return { result: "unresolved", rules: [{ id: "E4" }], outstanding: [{ key: "out.enactment" }] };
  };

  /* Self-formation (§5.2): practical ownership; reflective appropriation is a further achievement. */
  C.ownership = function (a) {
    var q = a.ownership.answers;
    var out = [];
    var rules = [];
    var result;
    if (q.reasons === "yes" && q.withoutReinforcement === "yes") {
      result = "selfFormation";
      rules.push({ id: "O1" });
      if (q.reflected === "yes" && (q.explain === "yes" || q.revise === "yes")) rules.push({ id: "O1r" });
      else rules.push({ id: "O1p" });
    } else if (q.reasons === "no" || q.withoutReinforcement === "no") {
      result = "notOwned";
      rules.push({ id: "O2" });
    } else {
      result = "unresolved";
      rules.push({ id: "O3" });
      if (!q.reasons || q.reasons === "unknown") out.push({ key: "out.ownership.reasons" });
      if (!q.withoutReinforcement || q.withoutReinforcement === "unknown") out.push({ key: "out.ownership.withoutReinforcement" });
    }
    return { result: result, reflective: rules.some(function (r) { return r.id === "O1r"; }), rules: rules, outstanding: out };
  };

  /* Autonomy (§6.1, §6.2, §9). Each strand supports a qualified judgement in the respect at issue. */
  C.autonomy = function (a) {
    var s = a.autonomy.strands;
    var deficient = listOf(C.STRANDS, function (k) { return s[k].status === "deficient"; });
    var clear = listOf(C.STRANDS, function (k) { return s[k].status === "notDeficient"; });
    var rules = [];
    var out = [];
    var result;
    if (deficient.length) {
      result = "compromising";
      rules.push({ id: "A2", params: { items: deficient } });
    } else if (clear.length === 3) {
      result = "conducive";
      rules.push({ id: "A1" });
    } else {
      result = "unresolved";
      rules.push({ id: "A3" });
      C.STRANDS.forEach(function (k) {
        if (s[k].status !== "deficient" && s[k].status !== "notDeficient") out.push({ key: "out.strand", params: { item: k } });
      });
    }
    if (a.autonomy.developing === "yes") rules.push({ id: "A4" });
    return { result: result, rules: rules, outstanding: out };
  };

  /* Manipulation (§6.3). Restriction alone never establishes deliberate manipulation. */
  C.manipulation = function (a) {
    var m = a.manipulation;
    var intent = m.intention === "yes" && !blank(m.intentionEvidence);
    if (m.engaging === "yes" && intent) return { result: "engaging", rules: [{ id: "M3" }] };
    if (m.bypassing === "yes" && intent) return { result: "bypassing", rules: [{ id: "M2" }, { id: "M4" }] };
    if (m.restricted === "yes" || m.engaging === "yes" || m.bypassing === "yes") {
      var r = [{ id: "M1" }];
      if (m.intention === "yes" && blank(m.intentionEvidence)) r.push({ id: "M1e" });
      return { result: "influenceOnly", rules: r };
    }
    if (m.restricted === "no" && m.engaging !== "yes" && m.bypassing !== "yes") return { result: "notIndicated", rules: [{ id: "M0" }] };
    return { result: "unresolved", rules: [{ id: "M5" }] };
  };

  /* Structural curvature (secondary manuscript §3.1, §4): a conjunction of four conditions. */
  C.curvature = function (a) {
    var c = a.curvature;
    if (c.assess !== "yes") return { result: "notAssessed", rules: [{ id: "K0" }], outstanding: [] };
    var st = mapKeys(C.CURVATURE, function (k) { return c.conditions[k].status || ""; });
    var supported = listOf(C.CURVATURE, function (k) { return st[k] === "supported"; });
    var contradicted = listOf(C.CURVATURE, function (k) { return st[k] === "contradicted"; });
    var rules = [];
    var out = [];
    var result;
    if (supported.length === 4) {
      result = "indicated";
      rules.push({ id: "K1" });
    } else if (contradicted.length) {
      result = "notIndicated";
      rules.push({ id: "K2", params: { items: contradicted } });
    } else {
      result = "unresolved";
      rules.push({ id: "K3", params: { items: listOf(C.CURVATURE, function (k) { return st[k] !== "supported"; }) } });
      C.CURVATURE.forEach(function (k) {
        if (st[k] !== "supported" && st[k] !== "contradicted") out.push({ key: "out.curvature", params: { item: k } });
      });
    }
    var sig = listOf(C.SIGNIFICANCE, function (k) { return c.significance[k] === "yes"; });
    if (result === "indicated") rules.push({ id: sig.length === 3 ? "K4" : "K4o" });
    var fac = listOf(C.FACILITATES, function (k) { return c.facilitates[k] === "yes"; });
    if (fac.length) rules.push({ id: "K6", params: { items: fac } });
    rules.push({ id: "K5" });
    return { result: result, statuses: st, rules: rules, outstanding: out };
  };

  /* Notes that cut across dimensions. */
  function crossNotes(a, r) {
    var notes = [];
    var alt = listOf(C.ALTERNATIVES, function (k) { return a.alternatives.items[k]; });
    if (alt.length) notes.push({ id: "X1", params: { items: alt } });
    if (a.performance === "declined" && (r.formation.result === "supported" || r.formation.result === "emerging")) notes.push({ id: "P1" });
    var weakened = a.ai.assess === "yes" ? listOf(C.AI_DOMAINS, function (k) { return a.ai.domains[k].direction === "weakened"; }) : [];
    if (a.performance === "improved" && (weakened.length || r.formation.result === "localAdaptation" || r.formation.result === "notSupported"))
      notes.push({ id: "P2", params: { items: weakened } });
    if (r.ownership.result === "selfFormation" && r.autonomy.result === "compromising") notes.push({ id: "X2" });
    if ((r.enactment.result !== "unresolved" || r.ownership.result !== "unresolved") && r.formation.result !== "supported" && r.formation.result !== "emerging")
      notes.push({ id: "X3" });
    if (a.adequacy.verdict) notes.push({ id: "X4" });
    if (a.adequacy.verdict === "inadequate" && (r.formation.result === "supported" || r.formation.result === "emerging")) notes.push({ id: "X5" });
    if (a.ai.assess === "yes") {
      if (a.ai.comparison === "lower") notes.push({ id: "G1" });
      if (weakened.length) notes.push({ id: "G2", params: { items: weakened } });
      var strengthened = listOf(C.AI_DOMAINS, function (k) { return a.ai.domains[k].direction === "strengthened"; });
      if (strengthened.length) notes.push({ id: "G3", params: { items: strengthened } });
    }
    return notes;
  }

  C.classify = function (a) {
    var r = {
      formation: C.formation(a),
      enactment: C.enactment(a),
      ownership: C.ownership(a),
      autonomy: C.autonomy(a),
      manipulation: C.manipulation(a),
      curvature: C.curvature(a),
    };
    r.notes = crossNotes(a, r);
    var out = [].concat(r.formation.outstanding, r.enactment.outstanding, r.ownership.outstanding, r.autonomy.outstanding, r.curvature.outstanding);
    if (a.ai.assess === "yes" && a.ai.comparison === "lower" && (!a.ai.affectsJudgement || a.ai.affectsJudgement === "unknown")) out.push({ key: "out.affectsJudgement" });
    if (!a.baseline.kind) out.push({ key: "out.baselineKind" });
    r.outstanding = out;
    return r;
  };

  C.classifyAll = function (list) {
    var out = {};
    list.forEach(function (a) {
      out[a.id] = C.classify(a);
    });
    return out;
  };

  /* Longitudinal: assessments of one series in date order, with the dimensions that changed. No causal inference. */
  C.DIMENSIONS = ["formation", "enactment", "ownership", "autonomy", "manipulation", "curvature"];
  C.series = function (list) {
    var groups = {};
    var order = [];
    list.forEach(function (a) {
      var key = (a.series || "").trim() || "—";
      if (!groups[key]) {
        groups[key] = [];
        order.push(key);
      }
      groups[key].push(a);
    });
    return order.map(function (key) {
      var items = groups[key].slice().sort(function (x, y) {
        return (x.date || "").localeCompare(y.date || "");
      });
      var results = items.map(C.classify);
      var changed = C.DIMENSIONS.filter(function (d) {
        return results.some(function (r, i) {
          return i > 0 && r[d].result !== results[i - 1][d].result;
        });
      });
      return { series: key, items: items, results: results, changed: changed };
    });
  };

  /* ---------- exchange (see METHODOLOGY-07.md): context only, never findings ---------- */
  function src(rec, item, title, module) {
    return { module: module, recordId: rec.id || "", recordTitle: rec.title || "", itemId: item.id, itemTitle: title };
  }
  C.fromRecord = function (rec, makeId) {
    if (!rec || !rec.data) return [];
    var made = [];
    if (rec.module === "warrant-continuity" && Array.isArray(rec.data.wtes)) {
      rec.data.wtes.forEach(function (w, i) {
        var a = C.newAssessment(makeId());
        var t = w.title || "Transition " + (i + 1);
        a.series = t;
        a.environment.types.professional = true;
        a.environment.description = "Practice of relying on earlier evidence in later decisions: " + ((w.subsequent && w.subsequent.decision) || t);
        a.domain = "Evidential judgement";
        a.source = src(rec, w, t, rec.module);
        made.push(a);
      });
    } else if (rec.module === "answerability-audit" && Array.isArray(rec.data.audits)) {
      rec.data.audits.forEach(function (x, i) {
        var a = C.newAssessment(makeId());
        var t = x.title || "Domain " + (i + 1);
        a.series = t;
        a.environment.types.institutional = true;
        a.environment.description = "Institutional decision environment: " + ((x.domain && x.domain.decisionClass) || t) + ((x.domain && x.domain.systemRole) ? ". System role: " + x.domain.systemRole : "");
        a.source = src(rec, x, t, rec.module);
        made.push(a);
      });
    } else if (rec.module === "indicator-integrity" && Array.isArray(rec.data.uses)) {
      rec.data.uses.forEach(function (u, i) {
        var a = C.newAssessment(makeId());
        var t = u.title || "Use " + (i + 1);
        a.series = t;
        a.environment.types.institutional = true;
        a.environment.description = "Measurement and optimisation under an indicator: " + ((u.indicator && u.indicator.measure) || t) + ((u.indicator && u.indicator.objective) ? " (objective: " + u.indicator.objective + ")" : "");
        a.source = src(rec, u, t, rec.module);
        made.push(a);
      });
    }
    return made;
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
