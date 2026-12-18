/*
 * JUDICIUM · Module 06 · Indicator Integrity Compass
 * Pure classification logic. No DOM, no network. Runs in the browser and in Node tests.
 *
 * Every rule carries an id. METHODOLOGY-06.md maps each id to its source.
 * The unit of assessment is one proposed use of an indicator, compared with one or more rival accounts.
 * Three findings are kept apart for every rival: comparative evidence, the institution's claim,
 * and institutional self-confirmation. They are never combined into a score.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var I = (J.iic = J.iic || {});

  I.CLAIMS = ["target", "outcome", "adequacy", "continued", "expansion", "safeguards", "replaceIndependent", "automation"];
  /* Claims about reliance on the indicator, as distinct from claims about what was achieved. */
  I.USE_CLAIMS = ["adequacy", "continued", "expansion", "safeguards", "replaceIndependent", "automation"];
  I.ENABLING = ["eligibility", "selection", "population", "monitoring", "verification", "expert", "context", "practices"];
  I.RECURSION = ["discontinued", "alternatives", "funding", "aiTraining", "narrowed", "challenge"];
  /* The narrower recursive form (author's decision, 17 December 2026): M §4.4 (p. 10) and §5.3 (p. 13). */
  I.RECURSIVE_FORM = ["observation", "correction", "renewal"];
  I.REVIEW = ["consequences", "reversibility", "cost", "risk", "independentCheck", "reviewer", "trigger"];

  I.EVIDENCE = ["support", "equivalence", "rivalFavoured", "indeterminate"];
  I.CLAIM_RESULTS = ["withinRange", "pointOnly", "notOverstated", "rangeOnly", "overstatement", "unresolved", "notAssessed"];
  I.INSTITUTION = ["selfConfirmation", "recursive", "notEstablished", "unresolved", "notAssessed"];
  I.RIVAL_STATUS = ["credible", "notCredible", "unresolved"];
  I.STRENGTHS = ["slight", "substantial"];
  I.CLAIMED = ["none", "slight", "substantial", "decisive"];

  function blank(v) {
    return v == null || String(v).trim() === "";
  }
  function open(v) {
    return v !== "yes" && v !== "no";
  }
  function settled(v) {
    return v === "supported" || v === "contradicted";
  }
  function mapKeys(keys, fn) {
    var o = {};
    keys.forEach(function (k) {
      o[k] = fn(k);
    });
    return o;
  }

  I.newRival = function (id) {
    return {
      id: id,
      account: "",
      basis: "",
      relevant: "",
      changes: "",
      tolerance: "",
      mode: "",
      p1: "",
      p2: "",
      p1lo: "",
      p1hi: "",
      p2lo: "",
      p2hi: "",
      prior1: "",
      prior2: "",
      qual: "",
      strength: "",
      reasons: "",
      distinguish: "",
      collected: "",
      excluded: "",
      fullRecord: "",
      attribution: "",
      attributionNote: "",
    };
  };

  I.newUse = function (id, rivalId) {
    return {
      id: id,
      title: "",
      source: null,
      indicator: { measure: "", calculation: "", objective: "", criterion: "", setBy: "" },
      achievement: { result: "", target: "", targetMet: "", evidence: "", conditions: "", independent: "", independentFinding: "" },
      inference: {
        claims: mapKeys(I.CLAIMS, function () {
          return false;
        }),
        h1: "",
        note: "",
        claimedStrength: "",
        claimedFactor: "",
        claimSource: "",
      },
      enabling: {
        items: mapKeys(I.ENABLING, function () {
          return { relevant: false, remains: "", note: "" };
        }),
        whyUseful: "",
      },
      rivals: [I.newRival(rivalId || id + "-r1")],
      decision: { owner: "", what: "", passage: "", role: "", uptake: "", uptakeNote: "" },
      recursion: {
        items: mapKeys(I.RECURSION, function () {
          return "";
        }),
        lost: "",
        form: mapKeys(I.RECURSIVE_FORM, function () {
          return "";
        }),
        formNote: "",
      },
      review: {
        consequences: "",
        reversibility: "",
        cost: "",
        risk: "",
        independentCheck: "",
        reviewer: "",
        trigger: "",
        proceed: "",
        proceedRationale: "",
        voi: { state1: "", state2: "", actA: "", actB: "", a1: "", a2: "", b1: "", b2: "", p: "", sens: "", spec: "", cost: "", unit: "" },
      },
    };
  };

  /* Parse a probability typed by the user. Accepts a decimal comma. Returns null unless 0 < p <= 1. */
  I.prob = function (v) {
    if (blank(v)) return null;
    var n = Number(String(v).trim().replace(",", "."));
    if (!isFinite(n) || n <= 0 || n > 1) return null;
    return n;
  };
  I.positive = function (v) {
    if (blank(v)) return null;
    var n = Number(String(v).trim().replace(",", "."));
    return isFinite(n) && n > 0 ? n : null;
  };

  /* Numbers for the value-of-information calculator: any finite number; probabilities in [0, 1]. */
  I.number = function (v) {
    if (blank(v)) return null;
    var n = Number(String(v).trim().replace(",", "."));
    return isFinite(n) ? n : null;
  };
  I.unit = function (v) {
    var n = I.number(v);
    return n !== null && n >= 0 && n <= 1 ? n : null;
  };

  /*
   * Value of information for a choice between two actions under two states (M §7.3, pp. 17-18).
   * Expected value of each action; value of perfect information; value of an imperfect test with
   * the given accuracy in each state; comparison with the cost of the information. Nothing here
   * enters a finding: it supports the proportionate-review judgement of Stage 9.
   */
  I.voi = function (v) {
    if (!v) return null;
    var a1 = I.number(v.a1), a2 = I.number(v.a2), b1 = I.number(v.b1), b2 = I.number(v.b2), p = I.unit(v.p);
    if ([a1, a2, b1, b2, p].some(function (x) { return x === null; })) return null;
    var EPS = 1e-9;
    var ev = function (q) {
      return { a: q * a1 + (1 - q) * a2, b: q * b1 + (1 - q) * b2 };
    };
    var pick = function (e) {
      return Math.abs(e.a - e.b) <= EPS ? "tie" : e.a > e.b ? "A" : "B";
    };
    var prior = ev(p);
    var best = Math.max(prior.a, prior.b);
    var out = { p: p, evA: prior.a, evB: prior.b, choice: pick(prior), evpi: p * Math.max(a1, b1) + (1 - p) * Math.max(a2, b2) - best, sample: null, cost: null };
    var sens = I.unit(v.sens), spec = I.unit(v.spec);
    if (sens !== null && spec !== null) {
      var signals = [
        { id: "s1", prob: p * sens + (1 - p) * (1 - spec), joint: p * sens },
        { id: "s2", prob: p * (1 - sens) + (1 - p) * spec, joint: p * (1 - sens) },
      ];
      var withTest = 0;
      signals.forEach(function (s) {
        if (s.prob <= EPS) {
          s.posterior = null;
          return;
        }
        s.posterior = s.joint / s.prob;
        var e = ev(s.posterior);
        s.evA = e.a;
        s.evB = e.b;
        s.choice = pick(e);
        s.value = Math.max(e.a, e.b);
        s.gain = s.value - (out.choice === "B" ? e.b : e.a);
        withTest += s.prob * s.value;
      });
      out.sample = { sens: sens, spec: spec, signals: signals, evsi: withTest - best };
    }
    var cost = I.number(v.cost);
    if (cost !== null && cost >= 0) {
      var ref = out.sample ? out.sample.evsi : out.evpi;
      out.cost = {
        value: cost,
        against: out.sample ? "sample" : "perfect",
        result: Math.abs(cost - ref) <= EPS ? "equal" : cost > ref ? "exceeds" : "below",
        exceedsPerfect: cost > out.evpi + EPS,
      };
    }
    return out;
  };

  /* Rival credibility (brief, stage 5): a basis, relevance to the options, and potential to change the choice. */
  I.rivalStatus = function (r) {
    if (blank(r.account)) return { status: "unresolved", missing: ["account"] };
    if (r.relevant === "no" || r.changes === "no") return { status: "notCredible", missing: [] };
    var missing = [];
    if (blank(r.basis)) missing.push("basis");
    if (r.relevant !== "yes") missing.push("relevant");
    if (r.changes !== "yes") missing.push("changes");
    return { status: missing.length ? "unresolved" : "credible", missing: missing };
  };

  /* Comparative evidence for one rival. */
  I.compare = function (r) {
    var rules = [];
    var notes = [];
    var outstanding = [];
    var out = { result: "indeterminate", strength: r.strength || "", lr: null, lrMin: null, lrMax: null, posterior: null, rules: rules, notes: notes, outstanding: outstanding };

    if (r.mode === "numeric") {
      var p1 = I.prob(r.p1);
      var p2 = I.prob(r.p2);
      if (p1 === null || p2 === null) {
        rules.push({ id: "C7n" });
        outstanding.push({ key: "out.likelihoods" });
        return out;
      }
      out.lr = p1 / p2;
      if (p1 === p2) {
        out.result = "equivalence";
        rules.push({ id: "C2n" });
      } else if (p1 > p2) {
        out.result = "support";
        rules.push({ id: "C3n" });
      } else {
        out.result = "rivalFavoured";
        rules.push({ id: "C4n" });
      }
      var bounds = [r.p1lo, r.p1hi, r.p2lo, r.p2hi];
      if (bounds.some(function (b) { return !blank(b); })) {
        var b = bounds.map(I.prob);
        if (b.some(function (x) { return x === null; }) || b[0] > p1 || b[1] < p1 || b[2] > p2 || b[3] < p2) {
          notes.push({ key: "note.rangeInvalid" });
        } else {
          out.lrMin = b[0] / b[3];
          out.lrMax = b[1] / b[2];
          if (out.lrMin < 1 && out.lrMax > 1) rules.push({ id: "C5" });
          else if (out.lrMin === 1 && out.lrMax === 1) notes.push({ key: "note.rangeEqual" });
          else rules.push({ id: "C5s" });
        }
      } else if (out.result !== "equivalence") {
        outstanding.push({ key: "out.sensitivity" });
      }
      var q1 = I.positive(r.prior1);
      var q2 = I.positive(r.prior2);
      if (q1 !== null && q2 !== null) out.posterior = { prior: q1 / q2, odds: (q1 / q2) * out.lr };
    } else if (r.mode === "qualitative") {
      if (!r.qual) {
        rules.push({ id: "C7q" });
        outstanding.push({ key: "out.qual" });
        return out;
      }
      if (blank(r.reasons)) {
        rules.push({ id: "C6" });
        outstanding.push({ key: "out.reasons" });
        return out;
      }
      out.result = r.qual === "equal" ? "equivalence" : r.qual === "h1" ? "support" : "rivalFavoured";
      rules.push({ id: r.qual === "equal" ? "C2q" : r.qual === "h1" ? "C3q" : "C4q" });
    } else {
      rules.push({ id: "C7" });
      outstanding.push({ key: "out.mode" });
      return out;
    }

    if (out.result !== "equivalence") {
      if (!out.strength) outstanding.push({ key: "out.strength" });
      if (out.result === "support" && out.strength === "slight") notes.push({ key: "note.slight" });
    }
    if (r.excluded === "yes") rules.push({ id: "C9" });
    if (r.fullRecord === "no") rules.push({ id: "C9f" });
    if (out.result === "equivalence") {
      if (blank(r.distinguish)) outstanding.push({ key: "out.distinguish" });
      else if (r.collected !== "yes") notes.push({ key: "note.distinguish" });
    }
    return out;
  };

  var LEVEL = { slight: 1, substantial: 2, decisive: 3 };

  /* The institution's claimed evidential gain against what the comparison supports. */
  I.claimCheck = function (use, cmp) {
    var inf = use.inference;
    var rules = [];
    var factor = I.positive(inf.claimedFactor);
    if (!inf.claimedStrength && factor === null) return { result: "notAssessed", rules: [{ id: "O0" }] };
    if (inf.claimedStrength === "none" && factor === null) return { result: "notOverstated", rules: [{ id: "O7" }] };
    if (cmp.result === "indeterminate") return { result: "unresolved", rules: [{ id: "O5" }] };

    if (factor !== null && cmp.lr !== null) {
      // With a plausible range, a claim is judged against the whole range, not only its upper end (IC6-19).
      if (cmp.lrMin !== null && cmp.lrMax !== null) {
        var p = { claimed: factor, lr: cmp.lr, lo: cmp.lrMin, hi: cmp.lrMax };
        if (factor > cmp.lrMax) return { result: "overstatement", rules: [{ id: "O1r", params: p }] };
        if (factor > cmp.lr) return { result: "rangeOnly", rules: [{ id: "O2c", params: p }] };
        if (factor > cmp.lrMin) return { result: "pointOnly", rules: [{ id: "O2p", params: p }] };
        return { result: "withinRange", rules: [{ id: "O2r", params: p }] };
      }
      if (factor > cmp.lr) rules.push({ id: "O1", params: { claimed: factor, lr: cmp.lr } });
      else rules.push({ id: "O2", params: { claimed: factor, lr: cmp.lr } });
      return { result: factor > cmp.lr ? "overstatement" : "notOverstated", rules: rules };
    }
    var supported =
      cmp.result === "equivalence" ? 0 : cmp.result === "rivalFavoured" ? -1 : cmp.strength ? LEVEL[cmp.strength] : null;
    if (factor !== null && !inf.claimedStrength) {
      // A claimed factor against a qualitative comparison: decidable only where no gain, or a loss, is supported.
      if (supported !== null && supported <= 0 && factor > 1) return { result: "overstatement", rules: [{ id: "O3f" }] };
      if (supported === 0 && factor === 1) return { result: "notOverstated", rules: [{ id: "O6" }] };
      return { result: "unresolved", rules: [{ id: "O4f" }] };
    }
    var claimed = LEVEL[inf.claimedStrength] || 0;
    if (supported === null) {
      if (claimed >= 2) return { result: "unresolved", rules: [{ id: "O4" }] };
      return { result: "notOverstated", rules: [{ id: "O6" }] };
    }
    if (claimed > supported) return { result: "overstatement", rules: [{ id: "O3" }] };
    return { result: "notOverstated", rules: [{ id: "O6" }] };
  };

  /* The three conditions of §4.4, per rival, and recursive reinforcement (§5). */
  I.institution = function (use, r, status, cmp) {
    var cond = {
      attribution: r.attribution || "unresolved",
      equivalence: cmp.result === "equivalence" ? "supported" : cmp.result === "indeterminate" ? "unresolved" : "contradicted",
      uptake: use.decision.uptake || "unresolved",
    };
    if (status !== "credible") return { result: "notAssessed", conditions: cond, rules: [{ id: "S0" }] };
    var contradicted = Object.keys(cond).filter(function (k) {
      return cond[k] === "contradicted";
    });
    var unresolved = Object.keys(cond).filter(function (k) {
      return cond[k] === "unresolved";
    });
    if (contradicted.length) return { result: "notEstablished", conditions: cond, rules: [{ id: "S3", params: { items: contradicted } }] };
    if (unresolved.length) return { result: "unresolved", conditions: cond, rules: [{ id: "S4", params: { items: unresolved } }] };
    var form = use.recursion.form || {};
    var formBy = function (state) {
      return I.RECURSIVE_FORM.filter(function (k) {
        return (form[k] || "unresolved") === state;
      });
    };
    var signs = I.RECURSION.filter(function (k) {
      return use.recursion.items[k] === "yes";
    });
    var rules = [{ id: "S1" }];
    if (formBy("supported").length === I.RECURSIVE_FORM.length) {
      rules.push({ id: "S2" });
      return { result: "recursive", conditions: cond, form: form, rules: rules };
    }
    var no = formBy("contradicted");
    if (no.length) rules.push({ id: "S2n", params: { form: no } });
    else rules.push({ id: "S2u", params: { form: formBy("unresolved") } });
    if (signs.length) rules.push({ id: "S2s", params: { items: signs } });
    return { result: "selfConfirmation", conditions: cond, form: form, rules: rules };
  };

  I.classify = function (use) {
    var notes = [];
    var outstanding = [];

    if (blank(use.indicator.measure)) outstanding.push({ key: "out.measure" });
    if (blank(use.indicator.objective)) outstanding.push({ key: "out.objective" });
    if (blank(use.achievement.result)) outstanding.push({ key: "out.result" });
    if (use.achievement.targetMet === "no") notes.push({ key: "note.targetNotMet" });
    if (use.achievement.independent === "no") notes.push({ key: "note.noIndependent" });
    else if (open(use.achievement.independent)) outstanding.push({ key: "out.independent" });

    var claims = I.CLAIMS.filter(function (k) {
      return use.inference.claims[k];
    });
    var useClaims = claims.filter(function (k) {
      return I.USE_CLAIMS.indexOf(k) >= 0;
    });
    if (!claims.length) outstanding.push({ key: "out.claims" });
    else if (!useClaims.length) notes.push({ key: "note.noUseClaim" });
    if (blank(use.inference.h1)) outstanding.push({ key: "out.h1" });

    var lost = I.ENABLING.filter(function (k) {
      var it = use.enabling.items[k];
      return it.relevant && it.remains === "no";
    });
    var openEnabling = I.ENABLING.filter(function (k) {
      var it = use.enabling.items[k];
      return it.relevant && open(it.remains);
    });
    if (lost.length) notes.push({ key: "note.enablingLost", params: { items: lost } });
    openEnabling.forEach(function (k) {
      outstanding.push({ key: "out.enabling", params: { item: k } });
    });

    var rivals = use.rivals.map(function (r) {
      var st = I.rivalStatus(r);
      var cmp = st.status === "credible" ? I.compare(r) : { result: "indeterminate", strength: "", lr: null, lrMin: null, lrMax: null, posterior: null, rules: [{ id: st.status === "notCredible" ? "C0n" : "C0" }], notes: [], outstanding: [] };
      var claim = st.status === "credible" ? I.claimCheck(use, cmp) : { result: "notAssessed", rules: [] };
      var inst = I.institution(use, r, st.status, cmp);
      st.missing.forEach(function (m) {
        outstanding.push({ key: "out.rival." + m, params: { rival: r.id } });
      });
      if (st.status === "credible") {
        cmp.outstanding.forEach(function (o) {
          o.params = o.params || {};
          o.params.rival = r.id;
          outstanding.push(o);
        });
        if (!settled(r.attribution)) outstanding.push({ key: "out.attribution", params: { rival: r.id } });
      }
      return { id: r.id, status: st.status, evidence: cmp, claim: claim, institution: inst };
    });

    var credible = rivals.filter(function (x) {
      return x.status === "credible";
    });
    var useRules = [];
    if (!credible.length) useRules.push({ id: "U1" });
    if (credible.length && !settled(use.decision.uptake)) outstanding.push({ key: "out.uptake" });

    var recYes = I.RECURSION.filter(function (k) {
      return use.recursion.items[k] === "yes";
    });
    var anySelf = rivals.some(function (x) {
      return x.institution.result === "selfConfirmation" || x.institution.result === "recursive";
    });
    if (recYes.length && !anySelf) useRules.push({ id: "R1", params: { items: recYes } });
    I.RECURSION.forEach(function (k) {
      if (open(use.recursion.items[k])) outstanding.push({ key: "out.recursion", params: { item: k } });
    });
    if (anySelf)
      I.RECURSIVE_FORM.forEach(function (k) {
        var v = (use.recursion.form || {})[k];
        if (v !== "supported" && v !== "contradicted") outstanding.push({ key: "out.form", params: { item: k } });
      });

    var flagged = rivals.some(function (x) {
      return x.claim.result === "overstatement" || x.claim.result === "rangeOnly" || x.institution.result === "selfConfirmation" || x.institution.result === "recursive";
    });
    if (flagged) {
      ["independentCheck", "reviewer", "trigger"].forEach(function (k) {
        if (blank(use.review[k])) outstanding.push({ key: "out.review." + k });
      });
    }
    if (use.review.proceed === "yes") useRules.push({ id: "U2" });

    return { rivals: rivals, rules: useRules, notes: notes, outstanding: outstanding, claims: claims, useClaims: useClaims };
  };

  I.classifyAll = function (uses) {
    var out = {};
    uses.forEach(function (u) {
      out[u.id] = I.classify(u);
    });
    return out;
  };

  /* ---------- exchange with Modules 04 and 05 (see METHODOLOGY-06.md) ---------- */

  function sourceOf(rec, item, title, classification, module) {
    return { module: module, recordId: rec.id || "", recordTitle: rec.title || "", itemId: item.id, itemTitle: title, classification: classification || "" };
  }

  /* Each warrant-transition event becomes one proposed use. Claims and evidence only. */
  I.fromWarrantRecord = function (rec, makeId) {
    if (!rec || rec.module !== "warrant-continuity" || !rec.data || !Array.isArray(rec.data.wtes)) return [];
    var classes = J.wcc && J.wcc.classifyAll ? J.wcc.classifyAll(rec.data.wtes) : {};
    return rec.data.wtes.map(function (w, i) {
      var u = I.newUse(makeId(), makeId());
      var name = w.title && w.title.trim() ? w.title : "Transition " + (i + 1);
      var o = w.original || {};
      var s = w.subsequent || {};
      u.title = name;
      u.achievement.result = o.claim || "";
      u.achievement.evidence = o.evidence || "";
      u.achievement.conditions = o.conditions || "";
      u.inference.note = s.claim || "";
      u.decision.what = s.decision || "";
      u.decision.owner = (w.responsibility && w.responsibility.ownerName) || s.owner || "";
      u.source = sourceOf(rec, w, name, classes[w.id] ? classes[w.id].classification : "", "warrant-continuity");
      return u;
    });
  };

  /* Each audit becomes one proposed use. Decision ownership only. */
  I.fromAnswerabilityRecord = function (rec, makeId) {
    if (!rec || rec.module !== "answerability-audit" || !rec.data || !Array.isArray(rec.data.audits)) return [];
    var classes = J.iaa && J.iaa.classifyAll ? J.iaa.classifyAll(rec.data.audits) : {};
    return rec.data.audits.map(function (a, i) {
      var u = I.newUse(makeId(), makeId());
      var name = a.title && a.title.trim() ? a.title : "Domain " + (i + 1);
      var d = a.domain || {};
      u.title = name;
      u.decision.what = d.decisionClass || "";
      u.decision.owner = d.bearer || "";
      u.source = sourceOf(rec, a, name, classes[a.id] ? classes[a.id].routeA.result : "", "answerability-audit");
      return u;
    });
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
