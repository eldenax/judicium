/*
 * JUDICIUM · Module 07 · Formation Compass · user interface.
 * Plain browser JavaScript. No network requests, no external libraries.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var C = J.fc;
  var t = J.i18n.t;
  var esc = J.ui.esc;

  var MODULE = "formation-compass";
  var VERSION = "0.1.0";
  var STORE_KEY = "judicium.fc.current";
  var LANG_KEY = "judicium.lang";
  var OTHER = ["warrant-continuity", "answerability-audit", "indicator-integrity"];

  var state = { rec: null, cur: 0, tab: "assess" };
  var F = J.form.create(function () {
    return current();
  }, t);

  /* ---------- helpers ---------- */

  function items() {
    return state.rec.data.assessments;
  }
  function current() {
    return items()[state.cur];
  }
  function educator() {
    return state.rec.data.mode === "educator";
  }
  /* Mode-dependent wording: educator mode uses the ".e" variant where one exists. */
  function tm(key) {
    return educator() && J.i18n.has(key + ".e") ? t(key + ".e") : t(key);
  }
  function waveName(a) {
    if (a.wave === "custom") return a.waveLabel || t("wave.custom");
    return a.wave ? t("wave." + a.wave) : "";
  }
  function nameOf(a, i) {
    var s = a.series && a.series.trim() ? a.series : t("item.untitled", { n: i + 1 });
    var w = waveName(a);
    return w ? s + " · " + w : s;
  }
  var TONES = {
    fr: { supported: "fact", emerging: "fact", localAdaptation: "fact", notSupported: "fact", indeterminate: "none" },
    en: { enacted: "fact", latent: "fact", notEnacted: "fact", unresolved: "none" },
    ow: { selfFormation: "fact", notOwned: "fact", unresolved: "none" },
    au: { conducive: "ok", compromising: "bad", unresolved: "none" },
    mp: { notIndicated: "ok", influenceOnly: "warn", bypassing: "bad", engaging: "bad", unresolved: "none" },
    cv: { indicated: "warn", notIndicated: "fact", unresolved: "none", notAssessed: "none" },
  };
  var DIM_PREFIX = { formation: "fr", enactment: "en", ownership: "ow", autonomy: "au", manipulation: "mp", curvature: "cv" };
  function chip(prefix, c, extra) {
    return '<span class="j-class" data-tone="' + (TONES[prefix][c] || "none") + '">' + esc(t(prefix + "." + c)) + (extra ? " · " + esc(extra) : "") + "</span>";
  }
  function dimChip(d, r) {
    var extra = d === "ownership" && r.ownership.reflective ? t("ow.reflective") : "";
    return chip(DIM_PREFIX[d], r[d].result, extra);
  }
  function statusChip(s, prefix) {
    var tone = s === "supported" ? "fact" : s === "contradicted" ? "fact" : s === "partial" ? "fact" : "none";
    return '<span class="j-class fc-status" data-tone="' + tone + '" data-status="' + esc(s || "none") + '">' + esc(s ? t(prefix + s) : t("ans.unanswered")) + "</span>";
  }
  function prov(kind) {
    return '<span class="j-provenance">' + esc(t("report.prov." + kind)) + "</span>";
  }
  function names(arr, prefix) {
    return arr.length ? arr.map(function (k) { return t(prefix + k); }).join(", ") : "–";
  }
  var RULE_PREFIX = { F3: "cond.", F4: "cond.", E1: "site.", A2: "strand.", K2: "curv.", K3: "curv.", K6: "fac.", X1: "alt.", P2: "ai.", G2: "ai.", G3: "ai." };
  function ruleText(r) {
    var p = r.params || {};
    var q = {};
    if (p.items) q.items = names(p.items, RULE_PREFIX[r.id] || "");
    if (r.id === "P2") q.items = p.items && p.items.length ? " (" + names(p.items, "ai.") + ")" : "";
    return t("rule." + r.id, q);
  }
  var OUT_PREFIX = { "out.condition": "cond.", "out.strand": "strand.", "out.curvature": "curv." };
  function itemText(o) {
    var p = o.params || {};
    var q = {};
    if (p.item) q.item = t(OUT_PREFIX[o.key] + p.item);
    return t(o.key, q);
  }
  function reasons(list) {
    return list.map(function (x) { return "<li>" + esc(x.id ? ruleText(x) : itemText(x)) + "</li>"; }).join("");
  }
  function classifyAll() {
    return C.classifyAll(items());
  }
  function save() {
    J.record.touch(state.rec);
    J.record.store.save(STORE_KEY, state.rec);
  }
  function newAssessment() {
    var a = C.newAssessment(J.record.uid("fc"));
    a.wave = "baseline";
    return a;
  }
  function newRecord(title) {
    return J.record.create(MODULE, VERSION, { mode: "individual", assessments: [newAssessment()] }, title || "");
  }
  function fill(target, src) {
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k])) {
        if (!target[k] || typeof target[k] !== "object") target[k] = {};
        fill(target[k], src[k]);
      } else if (target[k] === undefined) target[k] = src[k];
    });
  }
  function normalise(a) {
    var blank = C.newAssessment(a.id || J.record.uid("fc"));
    delete blank.source;
    fill(a, blank);
    if (a.source === undefined) a.source = null;
    return a;
  }
  function normaliseRecord(rec) {
    if (!rec.data || !Array.isArray(rec.data.assessments) || !rec.data.assessments.length) rec.data = { mode: "individual", assessments: [newAssessment()] };
    if (rec.data.mode !== "educator") rec.data.mode = "individual";
    rec.data.assessments.forEach(normalise);
    return rec;
  }
  function text(v) {
    return v && String(v).trim() ? String(v) : "";
  }

  /* ---------- visualisations ---------- */

  /* The compass: four perspectives on one change, each a categorical state with its evidence. No scores. */
  function compassHTML(a, r, open) {
    function quad(cls, title, chipHtml, evidence, questions) {
      var ev = evidence.filter(function (x) { return x[1]; });
      return (
        '<section class="fc-quad ' + cls + '"><h3>' + esc(title) + "</h3><p>" + chipHtml + "</p>" +
        "<details" + (open ? " open" : "") + "><summary>" + esc(t("compass.open")) + "</summary>" +
        (ev.length ? '<dl class="fc-ev">' + ev.map(function (x) { return "<dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + "</dl>" : "") +
        (questions.length ? '<p class="j-label">' + esc(t("compass.questions")) + "</p><ul>" + reasons(questions) + "</ul>" : "") +
        (!ev.length && !questions.length ? '<p class="j-hint">' + esc(t("panel.none")) + "</p>" : "") +
        "</details></section>"
      );
    }
    var condEv = C.CONDITIONS.map(function (k) {
      var c = a.conditions[k];
      var bits = [c.status ? t("cst." + c.status) : ""];
      if (text(c.evidence)) bits.push(t("compass.evidence") + ": " + c.evidence);
      if (text(c.counter)) bits.push(t("compass.counter") + ": " + c.counter);
      return [t("cond." + k), bits.filter(Boolean).join(" — ")];
    });
    var siteEv = C.SITES.map(function (k) { return [t("site." + k), a.enactment.sites[k] ? t("sst." + a.enactment.sites[k]) : ""]; });
    siteEv.push([t("s4.evidence"), text(a.enactment.evidence)]);
    var ownEv = C.OWNERSHIP.map(function (k) { return [tm("own." + k), a.ownership.answers[k] ? t("ans." + a.ownership.answers[k]) : ""]; });
    ownEv.push([t("s5.note"), text(a.ownership.note)]);
    var autEv = C.STRANDS.map(function (k) {
      var s = a.autonomy.strands[k];
      return [t("strand." + k), [s.status ? t("ast." + s.status) : "", text(s.evidence)].filter(Boolean).join(" — ")];
    });
    if (a.autonomy.developing === "yes") autEv.push([t("s6.developing"), t("ans.yes") + (text(a.autonomy.developmentalNote) ? " — " + a.autonomy.developmentalNote : "")]);
    return (
      '<figure class="fc-compass" aria-labelledby="fc-compass-cap"><figcaption id="fc-compass-cap" class="j-hint">' + esc(t("compass.caption")) + "</figcaption>" +
      '<div class="fc-grid">' +
      quad("fc-n", t("compass.evaluative"), dimChip("formation", r), condEv, r.formation.outstanding) +
      quad("fc-w", t("compass.enactment"), dimChip("enactment", r), siteEv, r.enactment.outstanding) +
      '<div class="fc-centre" aria-hidden="false"><span class="fc-centre-domain">' + esc(text(a.domain) || t("compass.noDomain")) + "</span>" +
      (text(a.change) ? '<span class="fc-centre-change">' + esc(a.change.length > 140 ? a.change.slice(0, 137) + "…" : a.change) + "</span>" : "") + "</div>" +
      quad("fc-e", t("compass.ownership"), dimChip("ownership", r), ownEv, r.ownership.outstanding) +
      quad("fc-s", t("compass.autonomy"), dimChip("autonomy", r), autEv, r.autonomy.outstanding) +
      "</div></figure>"
    );
  }

  /* Structural curvature: four boxes joined by "and", then the conjunction's result. */
  function curvatureHTML(a, r) {
    if (r.curvature.result === "notAssessed") return "";
    var boxes = C.CURVATURE.map(function (k, i) {
      var s = a.curvature.conditions[k].status;
      return (i ? '<span class="fc-and" aria-hidden="true">' + esc(t("curvDiag.and")) + "</span>" : "") +
        '<li class="fc-cbox" data-status="' + esc(s || "none") + '"><span class="fc-cname">' + esc(t("curv." + k)) + "</span>" + statusChip(s, "cst.") + "</li>";
    }).join("");
    return (
      '<figure class="fc-curv"><figcaption><strong>' + esc(t("curvDiag.heading")) + '</strong> <span class="j-hint">' + esc(t("curvDiag.caption")) + "</span></figcaption>" +
      '<div class="fc-curv-row"><ol class="fc-curv-list">' + boxes + '</ol><span class="fc-then" aria-hidden="true">' + esc(t("curvDiag.then")) + "</span>" +
      '<p class="fc-curv-result">' + dimChip("curvature", r) + "</p></div></figure>"
    );
  }

  /* Longitudinal: one table per series, columns are points in time. A change is marked, never explained. */
  function seriesOf(a) {
    var key = (a.series || "").trim() || "—";
    return C.series(items()).filter(function (s) { return s.series === key; })[0];
  }
  function longHTML(s) {
    if (!s || s.items.length < 2) return '<p class="j-hint">' + esc(t("long.single")) + "</p>";
    var head = "<tr><th scope=\"col\">" + esc(t("long.col.dimension")) + "</th>" + s.items.map(function (a) {
      return '<th scope="col">' + esc(waveName(a) || "–") + (a.date ? '<br><span class="j-hint">' + esc(a.date) + "</span>" : "") + "</th>";
    }).join("") + "</tr>";
    function mark(changed) {
      return changed ? ' <span class="fc-changed">△ ' + esc(t("long.changed")) + "</span>" : "";
    }
    var rows = C.DIMENSIONS.filter(function (d) { return d !== "curvature" || s.results.some(function (r) { return r.curvature.result !== "notAssessed"; }); }).map(function (d) {
      return '<tr><th scope="row">' + esc(t("dim." + d)) + "</th>" + s.results.map(function (r, i) {
        return "<td>" + dimChip(d, r) + mark(i > 0 && r[d].result !== s.results[i - 1][d].result) + "</td>";
      }).join("") + "</tr>";
    }).join("");
    var conds = C.CONDITIONS.map(function (k) {
      return '<tr class="fc-sub"><th scope="row">' + esc(t("cond." + k)) + "</th>" + s.items.map(function (a, i) {
        var st = a.conditions[k].status;
        return "<td>" + statusChip(st, "cst.") + mark(i > 0 && st !== s.items[i - 1].conditions[k].status) + "</td>";
      }).join("") + "</tr>";
    }).join("");
    var perf = '<tr class="fc-sub"><th scope="row">' + esc(t("s1.performance")) + "</th>" + s.items.map(function (a) {
      return "<td>" + esc(a.performance ? t("perf." + a.performance) : "–") + "</td>";
    }).join("") + "</tr>";
    return (
      '<p class="j-hint">' + esc(t("long.intro")) + '</p><div class="j-scroll"><table class="j-table fc-long"><thead>' + head + "</thead><tbody>" + rows +
      '<tr><th scope="rowgroup" colspan="' + (s.items.length + 1) + '" class="j-label">' + esc(t("long.conditions")) + "</th></tr>" + conds + perf + "</tbody></table></div>"
    );
  }

  /* ---------- form ---------- */

  function conditionHTML(k) {
    var p = "conditions." + k + ".";
    return (
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("cond." + k)) + "</p>" +
      F.choice(p + "status", t("condQ." + k), t("condHint." + k), C.COND_STATUS.map(function (s) { return [s, t("cst." + s)]; })) +
      C.COND_FIELDS.map(function (f) { return F.text(p + f, t("cf." + f), null, { rows: 2 }); }).join("") +
      "</div>"
    );
  }

  function formHTML(all) {
    var a = current();
    var r = all[a.id];
    var src = "";
    if (a.source) {
      src = '<p class="j-linked"><strong>' + esc(t("item.source")) + ":</strong> " +
        esc(t("item.sourceText", { item: a.source.itemTitle, record: a.source.recordTitle || "–", module: t("mod." + a.source.module) })) + "</p>";
    }
    var waves = C.WAVES.concat(["custom"]).map(function (w) { return [w, t("wave." + w)]; });
    var head =
      '<section class="j-card" aria-labelledby="item-head"><h2 id="item-head" tabindex="-1">' + esc(nameOf(a, state.cur)) + "</h2>" +
      F.text("series", t("item.series"), t("item.seriesHint"), { line: true }) +
      F.choice("wave", t("item.wave"), null, waves, "fc-waves") +
      F.showIf("wave", "custom", F.text("waveLabel", t("item.waveLabel"), null, { line: true })) +
      F.text("date", t("item.date"), null, { line: true }) + src +
      '<div class="j-row j-no-print"><button type="button" class="j-btn" data-act="add-wave">' + esc(t("item.addWave")) + "</button>" +
      '<button type="button" class="j-btn" data-act="delete">' + esc(t("item.delete")) + "</button></div></section>";

    var viz =
      '<section class="j-card" aria-labelledby="compass-h"><h2 id="compass-h">' + esc(t("compass.heading")) + '</h2><div id="fc-compass">' + compassHTML(a, r, false) + "</div></section>" +
      '<section class="j-card" aria-labelledby="long-h"><h2 id="long-h">' + esc(t("long.heading")) + '</h2><div id="fc-long">' + longHTML(seriesOf(a)) + "</div></section>";

    var s1 = F.stage("s1", t("s1.title"), t("s1.intro"),
      '<fieldset class="j-q"><legend class="j-label">' + esc(t("s1.types")) + '</legend><div class="fc-checks">' +
      C.ENVIRONMENTS.map(function (k) { return F.check("environment.types." + k, t("env." + k)); }).join("") + "</div></fieldset>" +
      F.showIf("environment.types.other", "true", F.text("environment.otherText", t("s1.otherText"), null, { line: true })) +
      F.text("environment.description", t("s1.description"), null, { rows: 2 }) +
      '<div class="fc-grid2">' +
      ["duration", "frequency", "intensity", "purpose"].map(function (k) { return "<div>" + F.text("environment." + k, t("s1." + k), null, { line: true }) + "</div>"; }).join("") +
      "</div>" +
      F.text("environment.developmental", t("s1.developmental"), t("s1.developmentalHint"), { rows: 2 }) +
      F.text("domain", t("s1.domain"), t("s1.domainHint"), { line: true }) +
      F.text("change", t("s1.change"), t("s1.changeHint"), { rows: 3 }) +
      F.yesNo("behaviourChanged", t("s1.behaviour")) +
      F.choice("performance", t("s1.performance"), null, ["improved", "declined", "unchanged", "unclear"].map(function (k) { return [k, t("perf." + k)]; })) +
      F.text("performanceNote", t("s1.performanceNote"), null, { rows: 2 }));

    var s2 = F.stage("s2", t("s2.title"), tm("s2.intro"),
      C.BASELINE.map(function (k) { return F.text("baseline.items." + k, tm("base." + k), null, { rows: 2 }); }).join("") +
      F.choice("baseline.kind", t("s2.kind"), t("s2.kindHint"), ["contemporaneous", "retrospective", "mixed", "none"].map(function (k) { return [k, t("kind." + k)]; })));

    var s3 = F.stage("s3", t("s3.title"), t("s3.intro"),
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s3.altHeading")) + '</p><p class="j-hint">' + esc(t("s3.altIntro")) + "</p>" +
      C.ALTERNATIVES.map(function (k) { return F.check("alternatives.items." + k, t("alt." + k)); }).join("") +
      F.text("alternatives.note", t("alt.note"), null, { rows: 2 }) + "</div>" +
      C.CONDITIONS.map(conditionHTML).join("") +
      F.text("reach", t("s3.reach"), null, { rows: 2 }));

    var s4 = F.stage("s4", t("s4.title"), t("s4.intro"),
      C.SITES.map(function (k) {
        return '<div class="j-cap">' + F.choice("enactment.sites." + k, t("site." + k), null, C.SITE_STATUS.map(function (s) { return [s, t("sst." + s)]; })) + "</div>";
      }).join("") +
      F.text("enactment.evidence", t("s4.evidence"), null, { rows: 3 }));

    var s5 = F.stage("s5", t("s5.title"), t("s5.intro"),
      C.OWNERSHIP.map(function (k) { return '<div class="j-cap">' + F.yesNo("ownership.answers." + k, tm("own." + k)) + "</div>"; }).join("") +
      F.text("ownership.note", t("s5.note"), null, { rows: 3 }));

    var s6 = F.stage("s6", t("s6.title"), t("s6.intro"),
      C.STRANDS.map(function (k) {
        var p = "autonomy.strands." + k + ".";
        return '<div class="j-dim"><p class="j-dim-name">' + esc(t("strand." + k)) + "</p>" +
          F.choice(p + "status", t("strandQ." + k), t("strandHint." + k), C.STRAND_STATUS.map(function (s) { return [s, t("ast." + s)]; })) +
          F.text(p + "evidence", t("s6.evidence"), null, { rows: 2 }) + "</div>";
      }).join("") +
      F.yesNo("autonomy.developing", t("s6.developing"), t("s6.developingHint")) +
      F.text("autonomy.developmentalNote", t("s6.developmentalNote"), null, { rows: 2 }));

    var s7 = F.stage("s7", t("s7.title"), t("s7.intro"),
      F.yesNo("manipulation.restricted", t("s7.restricted")) +
      F.yesNo("manipulation.bypassing", t("s7.bypassing")) +
      F.yesNo("manipulation.engaging", t("s7.engaging"), t("s7.engagingHint")) +
      '<div class="j-cap">' + F.yesNo("manipulation.intention", t("s7.intention")) +
      F.text("manipulation.intentionEvidence", t("s7.intentionEvidence"), null, { rows: 2 }) + "</div>");

    var s8 = F.stage("s8", t("s8.title"), t("s8.intro"),
      F.choice("adequacy.verdict", t("s8.verdict"), null, ["adequate", "inadequate", "mixed", "notAssessed"].map(function (k) { return [k, t("adq." + k)]; })) +
      F.text("adequacy.reasons", t("s8.reasons"), null, { rows: 3 }));

    var aiBody =
      C.AI_DOMAINS.map(function (k) {
        var p = "ai.domains." + k + ".";
        return '<div class="j-dim"><p class="j-dim-name">' + esc(t("ai." + k)) + "</p>" +
          F.choice(p + "direction", t("aiQ." + k), null, C.AI_DIRECTIONS.map(function (s) { return [s, t("dir." + s)]; })) +
          F.text(p + "note", t("s9.domainNote"), null, { line: true }) + "</div>";
      }).join("") +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s9.compare")) + "</p>" +
      F.text("ai.assisted", t("s9.assisted"), null, { rows: 2 }) +
      F.text("ai.unassisted", t("s9.unassisted"), null, { rows: 2 }) +
      F.choice("ai.comparison", t("s9.comparison"), null, C.COMPARISON.map(function (k) { return [k, t("cmp." + k)]; })) +
      F.text("ai.why", t("s9.why"), t("s9.whyHint"), { rows: 2 }) +
      F.yesNo("ai.affectsJudgement", t("s9.affectsJudgement")) + "</div>";
    var s9 = F.stage("s9", t("s9.title"), t("s9.intro"), F.yesNo("ai.assess", t("s9.assess")) + F.showIf("ai.assess", "yes", aiBody));

    var curvBody =
      C.CURVATURE.map(function (k) {
        var p = "curvature.conditions." + k + ".";
        return '<div class="j-dim"><p class="j-dim-name">' + esc(t("curv." + k)) + "</p>" +
          F.choice(p + "status", t("curvQ." + k), t("curvHint." + k), C.CURV_STATUS.map(function (s) { return [s, t("cst." + s)]; })) +
          F.text(p + "evidence", t("s10.evidence"), null, { rows: 2 }) + "</div>";
      }).join("") +
      '<div id="fc-curv">' + curvatureHTML(a, r) + "</div>" +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s10.sigHeading")) + "</p>" +
      C.SIGNIFICANCE.map(function (k) { return F.yesNo("curvature.significance." + k, t("sig." + k)); }).join("") + "</div>" +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s10.facHeading")) + "</p>" +
      C.FACILITATES.map(function (k) { return F.yesNo("curvature.facilitates." + k, t("fac." + k)); }).join("") + "</div>" +
      F.text("curvature.note", t("s10.note"), null, { rows: 2 }) +
      '<p class="j-hint">' + esc(t("s10.model")) + '</p><p class="j-hint">' + esc(t("s10.example")) + "</p>" +
      F.text("curvature.theology", t("s10.theology"), t("s10.theologyHint"), { rows: 3 });
    var s10 = F.stage("s10", t("s10.title"), t("s10.intro"), F.yesNo("curvature.assess", t("s10.assess")) + F.showIf("curvature.assess", "yes", curvBody));

    return head + viz + s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 + s9 + s10;
  }

  /* ---------- live panel, side ---------- */

  function panelHTML(all) {
    var a = current();
    var r = all[a.id];
    function dim(d) {
      return '<div class="j-route"><h3>' + esc(t("dim." + d)) + "</h3><p>" + dimChip(d, r) + "</p>" +
        "<details><summary>" + esc(t("panel.why")) + "</summary><ul>" + reasons(r[d].rules) + "</ul></details></div>";
    }
    var adequacy = a.adequacy.verdict ? '<div class="j-route"><h3>' + esc(t("dim.adequacy")) + "</h3><p>" + esc(t("adq." + a.adequacy.verdict)) + " " + prov("user") + "</p></div>" : "";
    return (
      '<h2 id="live-h">' + esc(t("panel.heading")) + ' <span class="j-hint">' + esc(t("panel.for", { name: nameOf(a, state.cur) })) + "</span></h2>" +
      C.DIMENSIONS.map(dim).join("") + adequacy +
      (r.notes.length ? "<details open><summary>" + esc(t("panel.notes")) + "</summary><ul>" + reasons(r.notes) + "</ul></details>" : "") +
      "<details><summary>" + esc(t("panel.open")) + " (" + r.outstanding.length + ")</summary>" +
      (r.outstanding.length ? "<ul>" + reasons(r.outstanding) + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") + "</details>"
    );
  }

  function listHTML(all) {
    return items().map(function (a, i) {
      return '<li><button type="button" class="j-wte-btn" data-act="select" data-i="' + i + '"' + (i === state.cur ? ' aria-current="true"' : "") + ">" +
        '<span class="j-wte-name">' + esc(i + 1 + ". " + nameOf(a, i)) + "</span>" + dimChip("formation", all[a.id]) + "</button></li>";
    }).join("");
  }

  function versionsHTML() {
    var v = state.rec.versions;
    if (!v.length) return '<p class="j-hint">' + esc(t("rec.noVersions")) + "</p>";
    var lang = J.i18n.getLang() === "nb" ? "nb-NO" : "en-GB";
    return '<ol class="j-versions">' + v.map(function (x, i) {
      return "<li><span>" + esc(new Date(x.at).toLocaleString(lang)) + (x.note ? " · " + esc(x.note) : "") + '</span> <button type="button" class="j-btn j-btn-small" data-act="restore" data-i="' + i + '">' + esc(t("rec.restore")) + "</button></li>";
    }).reverse().join("") + "</ol>";
  }

  function sideHTML(all) {
    var mode = state.rec.data.mode;
    return (
      '<section class="j-card" aria-labelledby="rec-h"><h2 id="rec-h">' + esc(t("rec.heading")) + "</h2>" +
      '<label for="f-rec-title">' + esc(t("rec.title")) + "</label>" +
      '<input type="text" id="f-rec-title" data-rec="title" value="' + esc(state.rec.title) + '" placeholder="' + esc(t("rec.titlePlaceholder")) + '">' +
      '<fieldset class="j-q"><legend class="j-label">' + esc(t("mode.heading")) + '</legend><div class="j-choice">' +
      ["individual", "educator"].map(function (m) {
        return '<label><input type="radio" name="fc-mode" data-mode="' + m + '" value="' + m + '"' + (mode === m ? " checked" : "") + "> " + esc(t("mode." + m)) + "</label>";
      }).join("") + '</div><p class="j-hint">' + esc(t("mode.hint")) + "</p></fieldset>" +
      '<div class="j-row">' +
      ["new", "import", "export", "print"].map(function (k) { return '<button type="button" class="j-btn" data-act="' + k + '">' + esc(t("rec." + k)) + "</button>"; }).join("") +
      "</div>" +
      '<p class="j-label">' + esc(t("rec.importOther")) + '</p><div class="j-row">' +
      '<button type="button" class="j-btn" data-act="import-other">' + esc(t("rec.importOtherBtn")) + "</button></div>" +
      '<p class="j-hint">' + esc(t("rec.importHint")) + "</p>" +
      '<p class="j-hint">' + esc(t("rec.autosave")) + "</p>" +
      '<div class="j-row"><button type="button" class="j-btn fc-danger" data-act="delete-all">' + esc(t("rec.deleteAll")) + '</button></div><p class="j-hint">' + esc(t("rec.deleteHint")) + "</p></section>" +
      '<section class="j-card" aria-labelledby="items-h"><h2 id="items-h">' + esc(t("item.heading")) + "</h2>" +
      '<p class="j-hint">' + esc(t("item.explain")) + "</p>" +
      '<ol class="j-wtes" id="j-items">' + listHTML(all) + "</ol>" +
      '<button type="button" class="j-btn" data-act="add">' + esc(t("item.add")) + "</button></section>" +
      '<section class="j-card" aria-labelledby="ver-h"><h2 id="ver-h">' + esc(t("rec.versions")) + "</h2>" +
      '<button type="button" class="j-btn" data-act="version">' + esc(t("rec.saveVersion")) + "</button>" +
      '<div id="j-versions">' + versionsHTML() + "</div></section>" +
      '<details class="j-card"><summary><h2 class="j-inline">' + esc(t("rec.examples")) + '</h2></summary><p class="j-hint">' + esc(t("rec.examplesHint")) + '</p><ul class="j-examples">' +
      C.EXAMPLES.map(function (e) {
        return "<li><span>" + esc(e.title[J.i18n.getLang()] || e.title.en) + '</span> <button type="button" class="j-btn j-btn-small" data-act="example" data-id="' + e.id + '">' + esc(t("rec.loadExample")) + "</button></li>";
      }).join("") + "</ul></details>"
    );
  }

  /* ---------- report ---------- */

  function suppliedRows(a) {
    var rows = [];
    function ans(v) {
      return v ? t("ans." + v) : t("ans.unanswered");
    }
    function row(label, v) {
      rows.push('<tr><th scope="row">' + esc(label) + "</th><td>" + (v && String(v).trim() ? esc(v) : '<span class="j-hint">' + esc(t("report.empty")) + "</span>") + "</td></tr>");
    }
    function join() {
      return Array.prototype.slice.call(arguments).filter(function (x) { return x && String(x).trim(); }).join(" — ");
    }
    row(t("item.series"), a.series);
    row(t("item.wave"), waveName(a));
    row(t("item.date"), a.date);
    row(t("s1.types"), C.ENVIRONMENTS.filter(function (k) { return a.environment.types[k]; }).map(function (k) { return k === "other" && a.environment.otherText ? a.environment.otherText : t("env." + k); }).join("; "));
    row(t("s1.description"), a.environment.description);
    C.ENV_FIELDS.forEach(function (k) { row(t("s1." + k), a.environment[k]); });
    row(t("s1.domain"), a.domain);
    row(t("s1.change"), a.change);
    row(t("s1.behaviour"), ans(a.behaviourChanged));
    row(t("s1.performance"), join(a.performance ? t("perf." + a.performance) : "", a.performanceNote));
    C.BASELINE.forEach(function (k) { row(tm("base." + k), a.baseline.items[k]); });
    row(t("s2.kind"), a.baseline.kind ? t("kind." + a.baseline.kind) : "");
    row(t("s3.altHeading"), join(C.ALTERNATIVES.filter(function (k) { return a.alternatives.items[k]; }).map(function (k) { return t("alt." + k); }).join("; "), a.alternatives.note));
    C.CONDITIONS.forEach(function (k) {
      var c = a.conditions[k];
      row(t("cond." + k), c.status ? t("cst." + c.status) : "");
      C.COND_FIELDS.forEach(function (f) { if (text(c[f])) row(t("cond." + k) + ": " + t("cf." + f), c[f]); });
    });
    row(t("s3.reach"), a.reach);
    C.SITES.forEach(function (k) { row(t("site." + k), a.enactment.sites[k] ? t("sst." + a.enactment.sites[k]) : ""); });
    row(t("s4.evidence"), a.enactment.evidence);
    C.OWNERSHIP.forEach(function (k) { row(tm("own." + k), ans(a.ownership.answers[k])); });
    row(t("s5.note"), a.ownership.note);
    C.STRANDS.forEach(function (k) {
      var s = a.autonomy.strands[k];
      row(t("strand." + k), join(s.status ? t("ast." + s.status) : "", s.evidence));
    });
    row(t("s6.developing"), join(ans(a.autonomy.developing), a.autonomy.developmentalNote));
    row(t("s7.restricted"), ans(a.manipulation.restricted));
    row(t("s7.bypassing"), ans(a.manipulation.bypassing));
    row(t("s7.engaging"), ans(a.manipulation.engaging));
    row(t("s7.intention"), ans(a.manipulation.intention));
    row(t("s7.intentionEvidence"), a.manipulation.intentionEvidence);
    row(t("dim.adequacy"), join(a.adequacy.verdict ? t("adq." + a.adequacy.verdict) : "", a.adequacy.reasons));
    if (a.ai.assess === "yes") {
      C.AI_DOMAINS.forEach(function (k) {
        var d = a.ai.domains[k];
        row(t("ai." + k), join(d.direction ? t("dir." + d.direction) : "", d.note));
      });
      row(t("s9.assisted"), a.ai.assisted);
      row(t("s9.unassisted"), a.ai.unassisted);
      row(t("s9.comparison"), a.ai.comparison ? t("cmp." + a.ai.comparison) : "");
      row(t("s9.why"), a.ai.why);
      row(t("s9.affectsJudgement"), ans(a.ai.affectsJudgement));
    }
    if (a.curvature.assess === "yes") {
      C.CURVATURE.forEach(function (k) {
        var c = a.curvature.conditions[k];
        row(t("curv." + k), join(c.status ? t("cst." + c.status) : "", c.evidence));
      });
      C.SIGNIFICANCE.forEach(function (k) { row(t("sig." + k), ans(a.curvature.significance[k])); });
      C.FACILITATES.forEach(function (k) { row(t("s10.facHeading") + " " + t("fac." + k), ans(a.curvature.facilitates[k])); });
      row(t("s10.note"), a.curvature.note);
      row(t("s10.theology"), a.curvature.theology);
    }
    return rows.join("");
  }

  function reportHTML(all) {
    var lang = J.i18n.getLang() === "nb" ? "nb-NO" : "en-GB";
    var summary = items().map(function (a, i) {
      var r = all[a.id];
      return "<tr><td>" + esc(i + 1 + ". " + nameOf(a, i)) + "</td>" + C.DIMENSIONS.map(function (d) { return "<td>" + dimChip(d, r) + "</td>"; }).join("") + "</tr>";
    }).join("");
    var details = items().map(function (a, i) {
      var r = all[a.id];
      var src = a.source ? '<p class="j-hint">' + esc(t("item.source")) + ": " + esc(a.source.itemTitle) + " (" + esc(t("mod." + a.source.module)) + ")</p>" : "";
      var findings = '<dl class="fc-findings">' + C.DIMENSIONS.map(function (d) {
        var pre = DIM_PREFIX[d];
        return "<dt>" + esc(t("dim." + d)) + "</dt><dd>" + dimChip(d, r) + " " + esc(t(pre + "Desc." + r[d].result)) + "<ul>" + reasons(r[d].rules) + "</ul></dd>";
      }).join("") + "</dl>";
      return '<section class="j-report-wte"><h3>' + esc(t("report.item", { n: i + 1, name: nameOf(a, i) })) + "</h3>" + src +
        "<h4>" + esc(t("compass.heading")) + prov("software") + "</h4>" + compassHTML(a, r, true) +
        (r.curvature.result !== "notAssessed" ? "<h4>" + esc(t("curvDiag.heading")) + prov("software") + "</h4>" + curvatureHTML(a, r) : "") +
        "<h4>" + esc(t("report.findings")) + prov("software") + "</h4>" + findings +
        (r.notes.length ? "<h4>" + esc(t("panel.notes")) + prov("software") + "</h4><ul>" + reasons(r.notes) + "</ul>" : "") +
        "<h4>" + esc(t("report.outstanding")) + prov("open") + "</h4>" + (r.outstanding.length ? "<ul>" + reasons(r.outstanding) + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
        "<h4>" + esc(t("report.supplied")) + prov("user") + '</h4><table class="j-table j-supplied"><tbody>' + suppliedRows(a) + "</tbody></table></section>";
    }).join("");
    var longs = C.series(items()).filter(function (s) { return s.items.length > 1; }).map(function (s) {
      return "<h4>" + esc(s.series) + "</h4>" + longHTML(s);
    }).join("");
    var versions = state.rec.versions.length
      ? "<ol>" + state.rec.versions.map(function (v) { return "<li>" + esc(new Date(v.at).toLocaleString(lang)) + (v.note ? " · " + esc(v.note) : "") + "</li>"; }).join("") + "</ol>"
      : "<p>" + esc(t("rec.noVersions")) + "</p>";
    return (
      '<article class="j-card j-report" aria-labelledby="rep-h">' +
      '<p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p>" +
      '<h2 id="rep-h">' + esc(t("report.heading")) + (state.rec.title ? ": " + esc(state.rec.title) : "") + "</h2>" +
      '<p class="j-hint">' + esc(t("report.generated", { date: new Date().toLocaleString(lang), app: t("app.title"), version: VERSION })) + " · " + esc(t("status.prototype")) + "</p>" +
      '<p class="j-hint">' + esc(t("report.mode")) + ": " + esc(t("mode." + state.rec.data.mode)) + "</p>" +
      '<p class="j-notice">' + esc(t("notice")) + '</p><p class="j-notice">' + esc(t("disclaimer")) + "</p>" +
      '<blockquote class="j-principle"><p>' + esc(t("definition.text")) + "</p><footer>" + esc(t("definition.label")) + "</footer></blockquote>" +
      "<p>" + esc(t("keep")) + "</p>" +
      "<h3>" + esc(t("report.legend")) + '</h3><ul class="j-legend"><li>' + prov("user") + " " + esc(t("report.legendUser")) + "</li><li>" + prov("software") + " " + esc(t("report.legendSoftware")) + "</li><li>" + prov("open") + " " + esc(t("report.legendOpen")) + "</li></ul>" +
      "<h3>" + esc(t("report.summary")) + prov("software") + '</h3><div class="j-scroll"><table class="j-table"><thead><tr><th scope="col">' + esc(t("report.col.item")) + "</th>" +
      C.DIMENSIONS.map(function (d) { return '<th scope="col">' + esc(t("dim." + d)) + "</th>"; }).join("") + "</tr></thead><tbody>" + summary + "</tbody></table></div>" +
      (longs ? "<h3>" + esc(t("long.heading")) + prov("software") + "</h3>" + longs : "") +
      details +
      "<h3>" + esc(t("report.versions")) + "</h3>" + versions +
      "<h3>" + esc(t("report.source")) + "</h3><p>" + esc(t("report.citation")) + "</p></article>"
    );
  }

  function aboutHTML() {
    function list(prefix, keys) {
      return '<dl class="j-classlist">' + keys.map(function (k) { return "<dt>" + chip(prefix, k) + "</dt><dd>" + esc(t(prefix + "Desc." + k)) + "</dd>"; }).join("") + "</dl>";
    }
    return (
      '<article class="j-card j-about" aria-labelledby="about-h"><h2 id="about-h">' + esc(t("about.heading")) + "</h2>" +
      "<h3>" + esc(t("about.source")) + "</h3><p>" + esc(t("report.citation")) + "</p>" +
      '<blockquote class="j-principle"><p>' + esc(t("definition.text")) + "</p><footer>" + esc(t("definition.label")) + "</footer></blockquote>" +
      "<h3>" + esc(t("about.dims")) + "</h3><p>" + esc(t("about.dimsText")) + "</p>" +
      "<h3>" + esc(t("about.worth")) + "</h3><p>" + esc(t("about.worthText")) + "</p>" +
      "<h3>" + esc(t("about.perf")) + "</h3><p>" + esc(t("about.perfText")) + "</p>" +
      "<h3>" + esc(t("about.classes")) + "</h3>" +
      "<h4>" + esc(t("dim.formation")) + "</h4>" + list("fr", C.FORMATION) +
      "<h4>" + esc(t("dim.enactment")) + "</h4>" + list("en", C.ENACTMENT) +
      "<h4>" + esc(t("dim.ownership")) + "</h4>" + list("ow", C.OWNERSHIP_RESULTS) +
      "<h4>" + esc(t("dim.autonomy")) + "</h4>" + list("au", C.AUTONOMY) +
      "<h4>" + esc(t("dim.manipulation")) + "</h4>" + list("mp", C.MANIPULATION) +
      "<h4>" + esc(t("dim.curvature")) + "</h4>" + list("cv", C.CURV_RESULTS) +
      "<h3>" + esc(t("about.curv")) + "</h3><p>" + esc(t("about.curvText")) + "</p><p>" + esc(t("s10.example")) + "</p>" +
      "<h3>" + esc(t("about.long")) + "</h3><p>" + esc(t("about.longText")) + "</p>" +
      "<h3>" + esc(t("about.not")) + "</h3><p>" + esc(t("about.notText")) + "</p>" +
      "<h3>" + esc(t("about.examples")) + "</h3><p>" + esc(t("about.examplesText")) + "</p>" +
      "<h3>" + esc(t("about.status")) + "</h3><p>" + esc(t("about.statusText")) + "</p><p>" + esc(t("about.docs")) + "</p></article>"
    );
  }

  /* ---------- rendering ---------- */

  function renderChrome() {
    document.documentElement.lang = J.i18n.getLang() === "nb" ? "nb" : "en";
    document.title = t("app.title") + " · " + t("app.suite");
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.getAttribute("data-t")); });
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === J.i18n.getLang())); });
    document.querySelectorAll("[role=tab]").forEach(function (b) {
      var on = b.getAttribute("data-tab") === state.tab;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    ["assess", "report", "about"].forEach(function (k) { document.getElementById("panel-" + k).hidden = state.tab !== k; });
  }

  function render() {
    var all = classifyAll();
    renderChrome();
    if (state.tab === "assess") {
      document.getElementById("j-side").innerHTML = sideHTML(all);
      document.getElementById("j-form").innerHTML = formHTML(all);
      document.getElementById("j-live").innerHTML = panelHTML(all);
    } else if (state.tab === "report") {
      document.getElementById("panel-report").innerHTML = reportHTML(all);
    } else {
      document.getElementById("panel-about").innerHTML = aboutHTML();
    }
  }

  function refresh() {
    var all = classifyAll();
    var a = current();
    document.getElementById("j-live").innerHTML = panelHTML(all);
    document.getElementById("j-items").innerHTML = listHTML(all);
    var h = document.getElementById("item-head");
    if (h) h.textContent = nameOf(a, state.cur);
    var cp = document.getElementById("fc-compass");
    if (cp) {
      var opened = Array.prototype.map.call(cp.querySelectorAll("details"), function (d) { return d.open; });
      cp.innerHTML = compassHTML(a, all[a.id], false);
      Array.prototype.forEach.call(cp.querySelectorAll("details"), function (d, i) { d.open = !!opened[i]; });
    }
    var lg = document.getElementById("fc-long");
    if (lg) lg.innerHTML = longHTML(seriesOf(a));
    var cv = document.getElementById("fc-curv");
    if (cv) cv.innerHTML = curvatureHTML(a, all[a.id]);
    F.refreshVisibility(document.getElementById("j-form"));
  }

  /* ---------- events ---------- */

  function onInput(e) {
    var el = e.target;
    if (el.hasAttribute("data-rec")) {
      state.rec[el.getAttribute("data-rec")] = el.value;
      save();
      return;
    }
    if (el.hasAttribute("data-mode")) {
      state.rec.data.mode = el.value;
      save();
      render();
      var r = document.querySelector('[data-mode="' + el.value + '"]');
      if (r) r.focus();
      return;
    }
    var path = el.getAttribute("data-path");
    if (!path) return;
    J.ui.set(current(), path, el.type === "checkbox" ? el.checked : el.value);
    save();
    refresh();
  }

  function replaceRecord(rec) {
    state.rec = normaliseRecord(rec);
    state.cur = 0;
    save();
    render();
  }

  function readFile(input, cb) {
    var f = input.files && input.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () { cb(String(reader.result)); };
    reader.readAsText(f);
    input.value = "";
  }

  function isEmpty(a) {
    return !a.series && !a.domain && !a.change && !a.environment.description;
  }

  function addAssessments(made) {
    made.forEach(function (a) { a.wave = "baseline"; });
    var empty = items().length === 1 && isEmpty(current());
    state.rec.data.assessments = empty ? made : items().concat(made);
    state.cur = empty ? 0 : items().length - made.length;
    save();
    render();
    J.ui.announce(t("rec.importedOther", { n: made.length }));
  }

  /* A later assessment of the same change: context and baseline are carried over; every judgement starts empty. */
  function laterWave(a) {
    var b = newAssessment();
    b.series = a.series;
    b.environment = J.record.clone(a.environment);
    b.domain = a.domain;
    b.change = a.change;
    b.baseline = J.record.clone(a.baseline);
    b.source = a.source ? J.record.clone(a.source) : null;
    b.ai.assess = a.ai.assess;
    b.curvature.assess = a.curvature.assess;
    var idx = C.WAVES.indexOf(a.wave);
    b.wave = idx >= 0 && idx < C.WAVES.length - 1 ? C.WAVES[idx + 1] : "custom";
    return b;
  }

  function onClick(e) {
    var b = e.target.closest("[data-act],[data-lang],[data-tab]");
    if (!b) return;
    if (b.hasAttribute("data-lang")) {
      J.i18n.setLang(b.getAttribute("data-lang"));
      try { root.localStorage.setItem(LANG_KEY, J.i18n.getLang()); } catch (err) { /* ignore */ }
      render();
      return;
    }
    if (b.hasAttribute("data-tab")) {
      state.tab = b.getAttribute("data-tab");
      render();
      return;
    }
    var i = Number(b.getAttribute("data-i"));
    switch (b.getAttribute("data-act")) {
      case "select":
        state.cur = i;
        render();
        document.getElementById("item-head").focus();
        break;
      case "add":
        items().push(newAssessment());
        state.cur = items().length - 1;
        save();
        render();
        document.getElementById("item-head").focus();
        break;
      case "add-wave":
        items().push(laterWave(current()));
        state.cur = items().length - 1;
        save();
        render();
        document.getElementById("item-head").focus();
        break;
      case "delete":
        if (root.confirm(t("item.confirmDelete"))) {
          items().splice(state.cur, 1);
          if (!items().length) items().push(newAssessment());
          state.cur = Math.max(0, Math.min(state.cur, items().length - 1));
          save();
          render();
          document.getElementById("item-head").focus();
        }
        break;
      case "delete-all":
        if (root.confirm(t("rec.confirmDeleteAll"))) {
          J.record.store.clear(STORE_KEY);
          state.rec = newRecord();
          state.cur = 0;
          render();
          J.ui.announce(t("rec.deletedAll"));
        }
        break;
      case "new":
        if (root.confirm(t("rec.confirmReplace"))) replaceRecord(newRecord());
        break;
      case "example": {
        if (!root.confirm(t("rec.confirmReplace"))) break;
        var ex = C.EXAMPLES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
        var rec = newRecord(ex.title[J.i18n.getLang()] || ex.title.en);
        rec.data.mode = ex.mode || "individual";
        rec.data.assessments = J.record.clone(ex.assessments);
        replaceRecord(rec);
        break;
      }
      case "export": {
        var all = classifyAll();
        var derived = { note: "Generated by the software. Recomputed on import; not read back.", findings: {} };
        items().forEach(function (a) {
          var r = all[a.id];
          derived.findings[a.id] = {};
          C.DIMENSIONS.forEach(function (d) { derived.findings[a.id][d] = r[d].result; });
          derived.findings[a.id].reflectiveAppropriation = r.ownership.reflective;
        });
        J.ui.download("judicium-fc-" + J.ui.slug(state.rec.title) + ".json", J.record.serialise(state.rec, derived));
        break;
      }
      case "import":
        document.getElementById("j-file").click();
        break;
      case "import-other":
        document.getElementById("j-file-other").click();
        break;
      case "print":
        state.tab = "report";
        render();
        setTimeout(function () { root.print(); }, 50);
        break;
      case "version": {
        var note = root.prompt(t("rec.versionNotePrompt"), "");
        if (note === null) break;
        J.record.snapshot(state.rec, note);
        save();
        document.getElementById("j-versions").innerHTML = versionsHTML();
        J.ui.announce(t("rec.versionSaved"));
        break;
      }
      case "restore":
        if (root.confirm(t("rec.confirmReplace"))) {
          J.record.restore(state.rec, i, t("rec.restoredNote"));
          normaliseRecord(state.rec);
          state.cur = 0;
          save();
          render();
          J.ui.announce(t("rec.restored"));
        }
        break;
    }
  }

  function onChange(e) {
    var id = e.target.id;
    if (id === "j-file") {
      readFile(e.target, function (txt) {
        var res = J.record.parse(txt, MODULE);
        if (!res.ok) return root.alert(t(res.error));
        if (!root.confirm(t("rec.confirmReplace"))) return;
        replaceRecord(res.record);
        J.ui.announce(t("rec.imported"));
      });
    } else if (id === "j-file-other") {
      readFile(e.target, function (txt) {
        var res = J.record.parse(txt);
        if (!res.ok) return root.alert(t(res.error));
        if (OTHER.indexOf(res.record.module) < 0) return root.alert(t("import.notOther"));
        var made = C.fromRecord(res.record, function () { return J.record.uid("fc"); });
        if (!made.length) return root.alert(t("import.notOther"));
        addAssessments(made);
      });
    } else if (e.target.type === "radio" || e.target.type === "checkbox" || e.target.tagName === "SELECT") {
      onInput(e);
    }
  }

  function onKey(e) {
    if (e.target.getAttribute("role") !== "tab" || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[role=tab]"));
    var k = tabs.indexOf(e.target) + (e.key === "ArrowRight" ? 1 : -1);
    var next = tabs[(k + tabs.length) % tabs.length];
    state.tab = next.getAttribute("data-tab");
    render();
    next.focus();
  }

  function init() {
    var lang = null;
    try { lang = root.localStorage.getItem(LANG_KEY); } catch (err) { /* ignore */ }
    if (!lang) lang = /^(nb|no|nn)\b/i.test(navigator.language || "") ? "nb" : "en";
    J.i18n.setLang(lang);
    var stored = J.record.store.load(STORE_KEY);
    state.rec = stored && stored.format === J.record.FORMAT && stored.module === MODULE ? normaliseRecord(stored) : newRecord();
    document.addEventListener("input", onInput);
    document.addEventListener("change", onChange);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    root.addEventListener("beforeprint", function () {
      if (state.tab !== "report") {
        state.tab = "report";
        render();
      }
    });
    render();
  }

  C.app = { init: init, VERSION: VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
