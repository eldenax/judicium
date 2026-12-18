/*
 * JUDICIUM · Module 06 · Indicator Integrity Compass · user interface.
 * Plain browser JavaScript. No network requests, no external libraries.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var I = J.iic;
  var t = J.i18n.t;
  var esc = J.ui.esc;

  var MODULE = "indicator-integrity";
  var VERSION = "0.1.0";
  var STORE_KEY = "judicium.iic.current";
  var LANG_KEY = "judicium.lang";

  var state = { rec: null, cur: 0, tab: "assess" };
  var F = J.form.create(function () {
    return current();
  }, t);

  /* ---------- helpers ---------- */

  function items() {
    return state.rec.data.uses;
  }
  function current() {
    return items()[state.cur];
  }
  function nameOf(u, i) {
    return u.title && u.title.trim() ? u.title : t("item.untitled", { n: i + 1 });
  }
  function rivalLabel(u, id) {
    var i = u.rivals.map(function (r) { return r.id; }).indexOf(id);
    return t("rival.heading", { n: i + 1 });
  }
  function fmt(n) {
    if (n === null || n === undefined || !isFinite(n)) return "–";
    var s = String(Number(n.toPrecision(6)));
    return J.i18n.getLang() === "nb" ? s.replace(".", ",") : s;
  }
  var TONE_EV = { support: "ok", equivalence: "warn", rivalFavoured: "bad", indeterminate: "none" };
  var TONE_CL = { withinRange: "ok", pointOnly: "warn", notOverstated: "ok", rangeOnly: "warn", overstatement: "bad", unresolved: "none", notAssessed: "none" };
  var TONE_IN = { selfConfirmation: "bad", recursive: "bad", notEstablished: "none", unresolved: "none", notAssessed: "none" };
  function chip(prefix, tone, c, extra) {
    return '<span class="j-class" data-tone="' + tone[c] + '">' + esc(t(prefix + c)) + (extra ? " · " + esc(extra) : "") + "</span>";
  }
  function evChip(e) {
    var extra = e.result === "support" || e.result === "rivalFavoured" ? (e.strength ? t("strengthTag." + e.strength) : "") : "";
    return chip("ev.", TONE_EV, e.result, extra);
  }
  function clChip(c) {
    return chip("cl.", TONE_CL, c.result);
  }
  function inChip(x) {
    return chip("inst.", TONE_IN, x.result);
  }
  function prov(kind) {
    return '<span class="j-provenance">' + esc(t("report.prov." + kind)) + "</span>";
  }
  function names(arr, prefix) {
    return arr.length ? arr.map(function (k) { return t(prefix + k); }).join(", ") : "–";
  }
  function ruleText(r) {
    var p = r.params || {};
    var q = {};
    if (p.items) q.items = names(p.items, r.id === "S2s" || r.id === "R1" ? "recursion." : "cond.");
    if (p.form) q.form = names(p.form, "form.");
    if (p.claimed !== undefined) q.claimed = fmt(p.claimed);
    if (p.lr !== undefined) q.lr = fmt(p.lr);
    return t("rule." + r.id, q);
  }
  function itemText(u, o) {
    var p = o.params || {};
    var q = {};
    if (p.rival) q.rival = rivalLabel(u, p.rival);
    if (p.item) q.item = t((o.key === "out.enabling" ? "enabling." : o.key === "out.form" ? "form." : "recursion.") + p.item);
    if (p.items) q.items = names(p.items, "enabling.");
    return t(o.key, q);
  }
  function classifyAll() {
    return I.classifyAll(items());
  }
  function save() {
    J.record.touch(state.rec);
    J.record.store.save(STORE_KEY, state.rec);
  }
  function newUse() {
    return I.newUse(J.record.uid("use"), J.record.uid("riv"));
  }
  function newRecord(title) {
    return J.record.create(MODULE, VERSION, { uses: [newUse()] }, title || "");
  }
  function fill(target, src) {
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k])) {
        if (!target[k] || typeof target[k] !== "object") target[k] = {};
        fill(target[k], src[k]);
      } else if (target[k] === undefined) target[k] = src[k];
    });
  }
  function normalise(u) {
    var blank = I.newUse(u.id || J.record.uid("use"), "x");
    var rivals = Array.isArray(u.rivals) && u.rivals.length ? u.rivals : [I.newRival(J.record.uid("riv"))];
    delete blank.rivals;
    fill(u, blank);
    u.rivals = rivals.map(function (r) {
      fill(r, I.newRival(r.id || J.record.uid("riv")));
      return r;
    });
    return u;
  }
  function normaliseRecord(rec) {
    if (!rec.data || !Array.isArray(rec.data.uses) || !rec.data.uses.length) rec.data = { uses: [newUse()] };
    rec.data.uses.forEach(normalise);
    return rec;
  }

  /* ---------- form ---------- */

  function cond3(path, label, hint) {
    return F.choice(path, label, hint, [["supported", t("cond3.supported")], ["contradicted", t("cond3.contradicted")], ["unresolved", t("cond3.unresolved")]]);
  }

  function chartHTML(r, e) {
    var p1 = I.prob(r.p1);
    var p2 = I.prob(r.p2);
    if (p1 === null || p2 === null) return '<p class="j-hint">' + esc(t("calc.none")) + "</p>";
    function bar(cls, label, p, lo, hi) {
      var whisker = lo !== null && hi !== null && lo <= p && hi >= p ? '<span class="iic-range" style="left:' + lo * 100 + "%;width:" + (hi - lo) * 100 + '%"></span>' : "";
      return (
        '<div class="iic-row"><span class="iic-label">' + esc(label) + '</span><span class="iic-track" title="' + esc(label + ": " + fmt(p)) + '">' +
        '<span class="iic-bar ' + cls + '" style="width:' + p * 100 + '%"></span>' + whisker + '</span><span class="iic-val">' + esc(fmt(p)) + "</span></div>"
      );
    }
    var rows =
      bar("iic-h1", t("chart.h1"), p1, I.prob(r.p1lo), I.prob(r.p1hi)) + bar("iic-h2", t("chart.h2"), p2, I.prob(r.p2lo), I.prob(r.p2hi));
    var lines = "<dt>" + esc(t("calc.lr")) + "</dt><dd>" + esc(fmt(e.lr)) + "</dd>";
    if (e.lrMin !== null) lines += "<dt>" + esc(t("calc.range")) + "</dt><dd>" + esc(fmt(e.lrMin)) + " – " + esc(fmt(e.lrMax)) + "</dd>";
    if (e.posterior) lines += "<dt>" + esc(t("calc.prior")) + "</dt><dd>" + esc(fmt(e.posterior.prior)) + "</dd><dt>" + esc(t("calc.posterior")) + "</dt><dd>" + esc(fmt(e.posterior.odds)) + "</dd>";
    return (
      '<figure class="iic-chart"><figcaption class="j-hint">' + esc(t("chart.caption")) + "</figcaption>" + rows + "</figure>" +
      '<dl class="iic-calc">' + lines + '</dl><p class="j-hint">' + esc(t("calc.rounded")) + "</p>"
    );
  }

  function voiHTML(u) {
    var v = u.review.voi;
    var r = I.voi(v);
    if (!r) return '<p class="j-hint">' + esc(t("voi.none")) + "</p>";
    var unit = v.unit ? " " + v.unit : "";
    var nm = function (c) { return c === "tie" ? t("voi.tie") : c === "A" ? (v.actA || t("voi.A")) : (v.actB || t("voi.B")); };
    var s1 = v.state1 || t("voi.S1"), s2 = v.state2 || t("voi.S2");
    var d = function (k, val, params) { return "<dt>" + esc(t(k, params || {})) + "</dt><dd>" + esc(val) + "</dd>"; };
    var lines =
      d("voi.evA", fmt(r.evA) + unit, { a: v.actA || t("voi.A") }) +
      d("voi.evB", fmt(r.evB) + unit, { b: v.actB || t("voi.B") }) +
      d("voi.choice", nm(r.choice)) +
      d("voi.evpi", fmt(r.evpi) + unit);
    if (r.sample) {
      r.sample.signals.forEach(function (s) {
        if (s.posterior === null) return;
        var label = s.id === "s1" ? t("voi.sig1", { s: s1 }) : t("voi.sig2", { s: s2 });
        lines += d("voi.signal", t("voi.signalVal", { prob: fmt(s.prob), post: fmt(s.posterior), choice: nm(s.choice), gain: fmt(s.gain) + unit }), { sig: label, s: s1 });
      });
      lines += d("voi.evsi", fmt(r.sample.evsi) + unit);
    }
    var verdict = "";
    if (r.cost) verdict = '<p class="j-label">' + esc(t("voi.cost." + r.cost.against + "." + r.cost.result, { cost: fmt(r.cost.value) + unit })) + "</p>";
    return (
      '<dl class="iic-calc">' + lines + "</dl>" + verdict +
      '<ul class="j-hint">' + ["voi.c1", "voi.c2", "voi.c3", "voi.c4"].map(function (k) { return "<li>" + esc(t(k)) + "</li>"; }).join("") + "</ul>" +
      '<p class="j-hint">' + esc(t("voi.rounded")) + "</p>"
    );
  }

  function rivalHTML(u, r, i) {
    var base = "rivals." + i + ".";
    var del = u.rivals.length > 1 ? '<button type="button" class="j-btn j-btn-small" data-act="del-rival" data-i="' + i + '">' + esc(t("rival.delete")) + "</button>" : "";
    return (
      '<div class="j-dim iic-rival"><p class="j-dim-name">' + esc(t("rival.heading", { n: i + 1 })) + "</p>" +
      F.text(base + "account", t("rival.account"), null, { rows: 2 }) +
      F.text(base + "basis", t("rival.basis"), null, { rows: 2 }) +
      F.yesNo(base + "relevant", t("rival.relevant")) +
      F.yesNo(base + "changes", t("rival.changes")) +
      F.text(base + "tolerance", t("rival.tolerance"), null, { rows: 2 }) +
      del + "</div>"
    );
  }

  function compareHTML(u, r, i, all) {
    var base = "rivals." + i + ".";
    var e = all[u.id].rivals[i].evidence;
    var num =
      F.text(base + "p1", t("rival.p1"), t("rival.pHint"), { line: true }) +
      F.text(base + "p2", t("rival.p2"), null, { line: true }) +
      '<p class="j-label">' + esc(t("rival.range")) + '</p><div class="iic-grid">' +
      ["p1lo", "p1hi", "p2lo", "p2hi"].map(function (k) { return "<div>" + F.text(base + k, t("rival." + k), null, { line: true }) + "</div>"; }).join("") +
      "</div>" +
      '<p class="j-label">' + esc(t("rival.priors")) + '</p><div class="iic-grid">' +
      ["prior1", "prior2"].map(function (k) { return "<div>" + F.text(base + k, t("rival." + k), null, { line: true }) + "</div>"; }).join("") +
      "</div>" +
      '<div class="iic-calcbox" id="calc-' + i + '" aria-live="polite">' + chartHTML(r, e) + "</div>";
    var qual =
      F.choice(base + "qual", t("rival.qual"), null, [["equal", t("qual.equal")], ["h1", t("qual.h1")], ["h2", t("qual.h2")]]);
    return (
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("rival.heading", { n: i + 1 })) + (r.account ? ": " + esc(r.account.slice(0, 90)) : "") + "</p>" +
      F.choice(base + "mode", t("rival.mode"), null, [["numeric", t("mode.numeric")], ["qualitative", t("mode.qualitative")]]) +
      F.showIf(base + "mode", "numeric", num) +
      F.showIf(base + "mode", "qualitative", qual) +
      F.choice(base + "strength", t("rival.strength"), null, [["slight", t("strength.slight")], ["substantial", t("strength.substantial")]]) +
      F.text(base + "reasons", t("rival.reasons"), null, { rows: 3 }) +
      F.text(base + "distinguish", t("rival.distinguish"), null, { rows: 2 }) +
      F.yesNo(base + "collected", t("rival.collected")) +
      F.yesNo(base + "excluded", t("rival.excluded")) +
      F.yesNo(base + "fullRecord", t("rival.fullRecord")) +
      "</div>"
    );
  }

  function formHTML(all) {
    var u = current();
    var src = "";
    if (u.source) {
      var c = u.source.classification;
      var cl = "";
      if (c) {
        var key = u.source.module === "warrant-continuity" ? "wccClass." + c : "iaaClass." + c;
        cl = t("item.sourceClass", { c: J.i18n.has(key) ? t(key) : c });
      }
      src = '<p class="j-linked"><strong>' + esc(t("item.source")) + ":</strong> " +
        esc(t("item.sourceText", { item: u.source.itemTitle, record: u.source.recordTitle || "–", module: t("mod." + u.source.module), classification: cl })) + "</p>";
    }
    var head = '<section class="j-card" aria-labelledby="item-head"><h2 id="item-head" tabindex="-1">' + esc(nameOf(u, state.cur)) + "</h2>" +
      F.text("title", t("item.titleLabel"), null, { line: true }) + src + "</section>";

    var s1 = F.stage("s1", t("s1.title"), t("s1.intro"),
      F.text("indicator.measure", t("s1.measure"), null, { rows: 2 }) +
      F.text("indicator.calculation", t("s1.calculation"), null, { rows: 2 }) +
      F.text("indicator.objective", t("s1.objective"), null, { rows: 2 }) +
      F.text("indicator.criterion", t("s1.criterion"), null, { rows: 2 }) +
      F.text("indicator.setBy", t("s1.setBy"), null, { line: true }));

    var s2 = F.stage("s2", t("s2.title"), t("s2.intro"),
      F.text("achievement.result", t("s2.result"), null, { rows: 2 }) +
      F.text("achievement.target", t("s2.target"), null, { line: true }) +
      F.yesNo("achievement.targetMet", t("s2.targetMet")) +
      F.text("achievement.evidence", t("s2.evidence"), null, { rows: 2 }) +
      F.text("achievement.conditions", t("s2.conditions"), null, { rows: 2 }) +
      F.yesNo("achievement.independent", t("s2.independent")) +
      F.showIf("achievement.independent", "yes", F.text("achievement.independentFinding", t("s2.independentFinding"), null, { rows: 2 })));

    var s3 = F.stage("s3", t("s3.title"), t("s3.intro"),
      "<fieldset><legend class=\"j-visually-hidden\">" + esc(t("s3.title")) + "</legend>" +
      I.CLAIMS.map(function (k) { return F.check("inference.claims." + k, t("claim." + k)); }).join("") + "</fieldset>" +
      F.text("inference.h1", t("s3.h1"), t("s3.h1Hint"), { rows: 2 }) +
      F.text("inference.note", t("s3.note"), null, { rows: 2 }) +
      F.choice("inference.claimedStrength", t("s3.claimedStrength"), null, I.CLAIMED.map(function (k) { return [k, t("claimed." + k)]; })) +
      F.text("inference.claimedFactor", t("s3.claimedFactor"), null, { line: true }) +
      F.text("inference.claimSource", t("s3.claimSource"), null, { line: true }));

    var s4 = F.stage("s4", t("s4.title"), t("s4.intro"),
      I.ENABLING.map(function (k) {
        var p = "enabling.items." + k + ".";
        return '<div class="j-cap">' + F.check(p + "relevant", t("enabling." + k)) +
          F.showIf(p + "relevant", "true", F.yesNo(p + "remains", t("s4.remains")) + F.text(p + "note", t("note.label"), null, { line: true })) + "</div>";
      }).join("") +
      F.text("enabling.whyUseful", t("s4.whyUseful"), null, { rows: 2 }));

    var s5 = F.stage("s5", t("s5.title"), t("s5.intro"),
      u.rivals.map(function (r, i) { return rivalHTML(u, r, i); }).join("") +
      '<button type="button" class="j-btn" data-act="add-rival">' + esc(t("rival.add")) + "</button>");

    var s6 = F.stage("s6", t("s6.title"), t("s6.intro"), u.rivals.map(function (r, i) { return compareHTML(u, r, i, all); }).join(""));

    var s7 = F.stage("s7", t("s7.title"), t("s7.intro"),
      F.text("decision.owner", t("s7.owner"), null, { line: true }) +
      F.text("decision.what", t("s7.what"), null, { rows: 2 }) +
      F.text("decision.passage", t("s7.passage"), null, { line: true }) +
      F.text("decision.role", t("s7.role"), null, { rows: 2 }) +
      u.rivals.map(function (r, i) {
        return '<div class="j-dim"><p class="j-dim-name">' + esc(t("cond.attribution")) + " · " + esc(t("rival.heading", { n: i + 1 })) + "</p>" +
          cond3("rivals." + i + ".attribution", t("cond.attributionQ")) +
          F.text("rivals." + i + ".attributionNote", t("note.label"), null, { line: true }) +
          '<p class="j-label">' + esc(t("cond.equivalence")) + '</p><p class="j-hint">' + esc(t("cond.equivalenceQ")) + '</p><p id="eqv-' + i + '">' + esc(t("cond3." + all[u.id].rivals[i].institution.conditions.equivalence)) + "</p></div>";
      }).join("") +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("cond.uptake")) + "</p>" + cond3("decision.uptake", t("cond.uptakeQ")) + F.text("decision.uptakeNote", t("note.label"), null, { line: true }) + "</div>");

    var s8 = F.stage("s8", t("s8.title"), t("s8.intro"),
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s8.formTitle")) + '</p><p class="j-hint">' + esc(t("s8.formIntro")) + "</p>" +
      I.RECURSIVE_FORM.map(function (k) { return cond3("recursion.form." + k, t("form." + k), t("form." + k + "Q")); }).join("") +
      F.text("recursion.formNote", t("note.label"), null, { rows: 2 }) + "</div>" +
      '<p class="j-label">' + esc(t("s8.signsTitle")) + '</p><p class="j-hint">' + esc(t("s8.signsIntro")) + "</p>" +
      I.RECURSION.map(function (k) { return '<div class="j-cap">' + F.yesNo("recursion.items." + k, t("recursion." + k)) + "</div>"; }).join("") +
      F.text("recursion.lost", t("s8.lost"), null, { rows: 2 }));

    var vb = "review.voi.";
    var cell = function (k, label, hint) { return "<div>" + F.text(vb + k, label, hint || null, { line: true }) + "</div>"; };
    var voiForm =
      '<details class="iic-voi"' + (u.review.voi.a1 ? " open" : "") + "><summary>" + esc(t("voi.title")) + '</summary><p class="j-hint">' + esc(t("voi.intro")) + "</p>" +
      '<div class="iic-grid">' + cell("state1", t("voi.state1")) + cell("state2", t("voi.state2")) + cell("actA", t("voi.actA")) + cell("actB", t("voi.actB")) + "</div>" +
      '<p class="j-label">' + esc(t("voi.payoffs")) + '</p><p class="j-hint">' + esc(t("voi.payoffsHint")) + '</p><div class="iic-grid">' +
      cell("a1", t("voi.a1")) + cell("a2", t("voi.a2")) + cell("b1", t("voi.b1")) + cell("b2", t("voi.b2")) + "</div>" +
      '<div class="iic-grid">' + cell("unit", t("voi.unit")) + cell("p", t("voi.p"), t("voi.pHint")) + "</div>" +
      '<p class="j-label">' + esc(t("voi.test")) + '</p><p class="j-hint">' + esc(t("voi.testHint")) + '</p><div class="iic-grid">' +
      cell("sens", t("voi.sens")) + cell("spec", t("voi.spec")) + cell("cost", t("voi.cost")) + "</div>" +
      '<div class="iic-calcbox" id="voi-box" aria-live="polite">' + voiHTML(u) + "</div></details>";
    var s9 = F.stage("s9", t("s9.title"), t("s9.intro"),
      I.REVIEW.map(function (k) { return F.text("review." + k, t("s9." + k), null, { rows: 2 }); }).join("") +
      voiForm +
      F.yesNo("review.proceed", t("s9.proceed")) +
      F.showIf("review.proceed", "yes", F.text("review.proceedRationale", t("s9.proceedRationale"), null, { rows: 2 })));

    var actions = items().length > 1 ? '<div class="j-row j-no-print"><button type="button" class="j-btn" data-act="delete">' + esc(t("item.delete")) + "</button></div>" : "";
    return head + s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 + s9 + actions;
  }

  /* ---------- live panel, side ---------- */

  function reasons(u, list) {
    return list.map(function (x) { return "<li>" + esc(x.id ? ruleText(x) : itemText(u, x)) + "</li>"; }).join("");
  }

  function rivalFindings(u, x, i, open) {
    return (
      '<div class="j-route"><h3>' + esc(t("rival.heading", { n: i + 1 })) + ' <span class="j-hint">' + esc(t("rstatus." + x.status)) + "</span></h3>" +
      '<dl class="iic-findings"><dt>' + esc(t("dim.evidence")) + "</dt><dd>" + evChip(x.evidence) + "</dd>" +
      "<dt>" + esc(t("dim.claim")) + "</dt><dd>" + clChip(x.claim) + "</dd>" +
      "<dt>" + esc(t("dim.institution")) + "</dt><dd>" + inChip(x.institution) + "</dd></dl>" +
      "<details" + (open ? " open" : "") + "><summary>" + esc(t("panel.why")) + "</summary><ul>" +
      reasons(u, x.evidence.rules) + reasons(u, x.evidence.notes) + reasons(u, x.claim.rules) + reasons(u, x.institution.rules) +
      "</ul></details></div>"
    );
  }

  function panelHTML(all) {
    var u = current();
    var r = all[u.id];
    var useLines = reasons(u, r.rules) + reasons(u, r.notes);
    return (
      '<h2 id="live-h">' + esc(t("panel.heading")) + ' <span class="j-hint">' + esc(t("panel.for", { name: nameOf(u, state.cur) })) + "</span></h2>" +
      r.rivals.map(function (x, i) { return rivalFindings(u, x, i, i === 0); }).join("") +
      (useLines ? "<details open><summary>" + esc(t("panel.use")) + "</summary><ul>" + useLines + "</ul></details>" : "") +
      "<details><summary>" + esc(t("panel.open")) + " (" + r.outstanding.length + ")</summary>" +
      (r.outstanding.length ? "<ul>" + reasons(u, r.outstanding) + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") + "</details>"
    );
  }

  function listHTML(all) {
    return items().map(function (u, i) {
      var r = all[u.id];
      var chips = r.rivals.map(function (x) { return evChip(x.evidence); }).join("");
      return '<li><button type="button" class="j-wte-btn" data-act="select" data-i="' + i + '"' + (i === state.cur ? ' aria-current="true"' : "") + ">" +
        '<span class="j-wte-name">' + esc(i + 1 + ". " + nameOf(u, i)) + "</span>" + chips + "</button></li>";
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
    return (
      '<section class="j-card" aria-labelledby="rec-h"><h2 id="rec-h">' + esc(t("rec.heading")) + "</h2>" +
      '<label for="f-rec-title">' + esc(t("rec.title")) + "</label>" +
      '<input type="text" id="f-rec-title" data-rec="title" value="' + esc(state.rec.title) + '" placeholder="' + esc(t("rec.titlePlaceholder")) + '">' +
      '<div class="j-row">' +
      ["new", "import", "export", "print"].map(function (k) { return '<button type="button" class="j-btn" data-act="' + k + '">' + esc(t("rec." + k)) + "</button>"; }).join("") +
      "</div>" +
      '<p class="j-label">' + esc(t("rec.importOther")) + '</p><div class="j-row">' +
      '<button type="button" class="j-btn" data-act="import-wcc">' + esc(t("rec.importWcc")) + "</button>" +
      '<button type="button" class="j-btn" data-act="import-iaa">' + esc(t("rec.importIaa")) + "</button></div>" +
      '<p class="j-hint">' + esc(t("rec.importHint")) + "</p>" +
      '<p class="j-hint">' + esc(t("rec.autosave")) + "</p></section>" +
      '<section class="j-card" aria-labelledby="items-h"><h2 id="items-h">' + esc(t("item.heading")) + "</h2>" +
      '<p class="j-hint">' + esc(t("item.explain")) + "</p>" +
      '<ol class="j-wtes" id="j-items">' + listHTML(all) + "</ol>" +
      '<button type="button" class="j-btn" data-act="add">' + esc(t("item.add")) + "</button></section>" +
      '<section class="j-card" aria-labelledby="ver-h"><h2 id="ver-h">' + esc(t("rec.versions")) + "</h2>" +
      '<button type="button" class="j-btn" data-act="version">' + esc(t("rec.saveVersion")) + "</button>" +
      '<div id="j-versions">' + versionsHTML() + "</div></section>" +
      '<details class="j-card"><summary><h2 class="j-inline">' + esc(t("rec.examples")) + '</h2></summary><p class="j-hint">' + esc(t("rec.examplesHint")) + '</p><ul class="j-examples">' +
      I.EXAMPLES.map(function (e) {
        return "<li><span>" + esc(e.record.title) + '</span> <button type="button" class="j-btn j-btn-small" data-act="example" data-id="' + e.id + '">' + esc(t("rec.loadExample")) + "</button></li>";
      }).join("") + "</ul></details>"
    );
  }

  /* ---------- report ---------- */

  function suppliedRows(u) {
    var rows = [];
    function ans(v) {
      return v ? (J.i18n.has("ans." + v) ? t("ans." + v) : t("cond3." + v)) : t("ans.unanswered");
    }
    function row(label, v) {
      rows.push('<tr><th scope="row">' + esc(label) + "</th><td>" + (v && String(v).trim() ? esc(v) : '<span class="j-hint">' + esc(t("report.empty")) + "</span>") + "</td></tr>");
    }
    ["measure", "calculation", "objective", "criterion", "setBy"].forEach(function (k) { row(t("s1." + k), u.indicator[k]); });
    row(t("s2.result"), u.achievement.result);
    row(t("s2.target"), u.achievement.target);
    row(t("s2.targetMet"), ans(u.achievement.targetMet));
    row(t("s2.evidence"), u.achievement.evidence);
    row(t("s2.conditions"), u.achievement.conditions);
    row(t("s2.independent"), ans(u.achievement.independent) + (u.achievement.independentFinding ? " — " + u.achievement.independentFinding : ""));
    row(t("s3.title"), I.CLAIMS.filter(function (k) { return u.inference.claims[k]; }).map(function (k) { return t("claim." + k); }).join("; "));
    row(t("s3.h1"), u.inference.h1);
    row(t("s3.note"), u.inference.note);
    row(t("s3.claimedStrength"), u.inference.claimedStrength ? t("claimed." + u.inference.claimedStrength) : "");
    row(t("s3.claimedFactor"), u.inference.claimedFactor);
    row(t("s3.claimSource"), u.inference.claimSource);
    I.ENABLING.forEach(function (k) {
      var it = u.enabling.items[k];
      if (it.relevant) row(t("enabling." + k), t("s4.remains") + " " + ans(it.remains) + (it.note ? " — " + it.note : ""));
    });
    row(t("s4.whyUseful"), u.enabling.whyUseful);
    u.rivals.forEach(function (r, i) {
      var h = t("rival.heading", { n: i + 1 }) + ": ";
      row(h + t("rival.account"), r.account);
      row(h + t("rival.basis"), r.basis);
      row(h + t("rival.relevant"), ans(r.relevant));
      row(h + t("rival.changes"), ans(r.changes));
      row(h + t("rival.tolerance"), r.tolerance);
      row(h + t("rival.mode"), r.mode ? t("mode." + r.mode) : "");
      if (r.mode === "numeric") {
        row(h + "P(E | H₁, D)", r.p1);
        row(h + "P(E | H₂, D)", r.p2);
        if (r.p1lo || r.p1hi || r.p2lo || r.p2hi) row(h + t("calc.range"), "H₁ " + r.p1lo + "–" + r.p1hi + "; H₂ " + r.p2lo + "–" + r.p2hi);
        if (r.prior1 || r.prior2) row(h + t("calc.prior"), r.prior1 + " : " + r.prior2);
      }
      if (r.mode === "qualitative") row(h + t("rival.qual"), r.qual ? t("qual." + r.qual) : "");
      row(h + t("rival.strength"), r.strength ? t("strength." + r.strength) : "");
      row(h + t("rival.reasons"), r.reasons);
      row(h + t("rival.distinguish"), r.distinguish);
      row(h + t("rival.collected"), ans(r.collected));
      row(h + t("rival.excluded"), ans(r.excluded));
      row(h + t("rival.fullRecord"), ans(r.fullRecord));
      row(h + t("cond.attribution"), ans(r.attribution) + (r.attributionNote ? " — " + r.attributionNote : ""));
    });
    ["owner", "what", "passage", "role"].forEach(function (k) { row(t("s7." + k), u.decision[k]); });
    row(t("cond.uptake"), ans(u.decision.uptake) + (u.decision.uptakeNote ? " — " + u.decision.uptakeNote : ""));
    I.RECURSION.forEach(function (k) { row(t("recursion." + k), ans(u.recursion.items[k])); });
    row(t("s8.lost"), u.recursion.lost);
    I.RECURSIVE_FORM.forEach(function (k) { row(t("form." + k), t("cond3." + (u.recursion.form[k] || "unresolved"))); });
    row(t("note.label"), u.recursion.formNote);
    I.REVIEW.forEach(function (k) { row(t("s9." + k), u.review[k]); });
    var vv = u.review.voi;
    if (I.voi(vv)) row(t("voi.title"), [vv.state1, vv.state2, vv.actA, vv.actB].filter(Boolean).join(" · ") + " — " + ["a1", "a2", "b1", "b2", "p", "sens", "spec", "cost"].map(function (k) { return k + " = " + (vv[k] || "–"); }).join(", ") + (vv.unit ? " (" + vv.unit + ")" : ""));
    row(t("s9.proceed"), ans(u.review.proceed) + (u.review.proceedRationale ? " — " + u.review.proceedRationale : ""));
    return rows.join("");
  }

  function reportHTML(all) {
    var lang = J.i18n.getLang() === "nb" ? "nb-NO" : "en-GB";
    var summary = items().map(function (u, i) {
      return all[u.id].rivals.map(function (x, k) {
        return "<tr><td>" + esc(i + 1 + ". " + nameOf(u, i)) + "</td><td>" + esc(t("rival.heading", { n: k + 1 })) + "</td><td>" + evChip(x.evidence) + "</td><td>" + clChip(x.claim) + "</td><td>" + inChip(x.institution) + "</td></tr>";
      }).join("");
    }).join("");
    var details = items().map(function (u, i) {
      var r = all[u.id];
      var src = u.source ? '<p class="j-hint">' + esc(t("item.source")) + ": " + esc(u.source.itemTitle) + " (" + esc(t("mod." + u.source.module)) + ")</p>" : "";
      var perRival = r.rivals.map(function (x, k) {
        var rv = u.rivals[k];
        var calc = rv.mode === "numeric" && x.evidence.lr !== null ? '<div class="iic-calcbox">' + chartHTML(rv, x.evidence) + "</div>" : "";
        return "<h5>" + esc(t("rival.heading", { n: k + 1 })) + (rv.account ? ": " + esc(rv.account) : "") + ' <span class="j-hint">' + esc(t("rstatus." + x.status)) + "</span></h5>" +
          '<dl class="iic-findings"><dt>' + esc(t("dim.evidence")) + "</dt><dd>" + evChip(x.evidence) + " " + esc(t("evDesc." + x.evidence.result)) + "</dd>" +
          "<dt>" + esc(t("dim.claim")) + "</dt><dd>" + clChip(x.claim) + " " + esc(t("clDesc." + x.claim.result)) + "</dd>" +
          "<dt>" + esc(t("dim.institution")) + "</dt><dd>" + inChip(x.institution) + " " + esc(t("instDesc." + x.institution.result)) + "</dd></dl>" +
          calc + "<ul>" + reasons(u, x.evidence.rules) + reasons(u, x.evidence.notes) + reasons(u, x.claim.rules) + reasons(u, x.institution.rules) + "</ul>";
      }).join("");
      var useLines = reasons(u, r.rules) + reasons(u, r.notes);
      return '<section class="j-report-wte"><h3>' + esc(t("report.item", { n: i + 1, name: nameOf(u, i) })) + "</h3>" + src +
        "<h4>" + esc(t("report.findings")) + prov("software") + "</h4>" + perRival +
        (useLines ? "<h4>" + esc(t("panel.use")) + prov("software") + "</h4><ul>" + useLines + "</ul>" : "") +
        (I.voi(u.review.voi) ? "<h4>" + esc(t("voi.title")) + prov("software") + '</h4><div class="iic-calcbox">' + voiHTML(u) + "</div>" : "") +
        "<h4>" + esc(t("report.outstanding")) + prov("open") + "</h4>" + (r.outstanding.length ? "<ul>" + reasons(u, r.outstanding) + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
        "<h4>" + esc(t("report.supplied")) + prov("user") + '</h4><table class="j-table j-supplied"><tbody>' + suppliedRows(u) + "</tbody></table></section>";
    }).join("");
    var versions = state.rec.versions.length
      ? "<ol>" + state.rec.versions.map(function (v) { return "<li>" + esc(new Date(v.at).toLocaleString(lang)) + (v.note ? " · " + esc(v.note) : "") + "</li>"; }).join("") + "</ol>"
      : "<p>" + esc(t("rec.noVersions")) + "</p>";
    return (
      '<article class="j-card j-report" aria-labelledby="rep-h">' +
      '<p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p>" +
      '<h2 id="rep-h">' + esc(t("report.heading")) + (state.rec.title ? ": " + esc(state.rec.title) : "") + "</h2>" +
      '<p class="j-hint">' + esc(t("report.generated", { date: new Date().toLocaleString(lang), app: t("app.title"), version: VERSION })) + " · " + esc(t("status.prototype")) + "</p>" +
      '<p class="j-notice">' + esc(t("notice")) + '</p><p class="j-notice">' + esc(t("disclaimer")) + "</p>" +
      '<blockquote class="j-principle"><p>' + esc(t("principle.text")) + "</p><footer>" + esc(t("principle.label")) + "</footer></blockquote>" +
      "<p>" + esc(t("principle.note")) + "</p><p>" + esc(t("keep")) + "</p>" +
      "<h3>" + esc(t("report.legend")) + '</h3><ul class="j-legend"><li>' + prov("user") + " " + esc(t("report.legendUser")) + "</li><li>" + prov("software") + " " + esc(t("report.legendSoftware")) + "</li><li>" + prov("open") + " " + esc(t("report.legendOpen")) + "</li></ul>" +
      "<h3>" + esc(t("report.summary")) + prov("software") + '</h3><div class="j-scroll"><table class="j-table"><thead><tr><th scope="col">' + esc(t("report.col.use")) + '</th><th scope="col">' + esc(t("report.col.rival")) + '</th><th scope="col">' + esc(t("dim.evidence")) + '</th><th scope="col">' + esc(t("dim.claim")) + '</th><th scope="col">' + esc(t("dim.institution")) + "</th></tr></thead><tbody>" + summary + "</tbody></table></div>" +
      details +
      "<h3>" + esc(t("report.versions")) + "</h3>" + versions +
      "<h3>" + esc(t("report.source")) + "</h3><p>" + esc(t("report.citation")) + "</p></article>"
    );
  }

  function aboutHTML() {
    function list(prefix, descPrefix, keys, chipFn) {
      return '<dl class="j-classlist">' + keys.map(function (k) { return "<dt>" + chipFn(k) + "</dt><dd>" + esc(t(descPrefix + k)) + "</dd>"; }).join("") + "</dl>";
    }
    return (
      '<article class="j-card j-about" aria-labelledby="about-h"><h2 id="about-h">' + esc(t("about.heading")) + "</h2>" +
      "<h3>" + esc(t("about.source")) + "</h3><p>" + esc(t("report.citation")) + "</p>" +
      '<blockquote class="j-principle"><p>' + esc(t("principle.text")) + "</p><footer>" + esc(t("principle.label")) + "</footer></blockquote><p>" + esc(t("principle.note")) + "</p>" +
      "<h3>" + esc(t("about.scope")) + "</h3><p>" + esc(t("about.scopeText")) + "</p>" +
      "<h3>" + esc(t("about.math")) + "</h3><p>" + esc(t("about.mathText")) + "</p>" +
      "<h3>" + esc(t("about.distinction")) + "</h3><p>" + esc(t("about.distinctionText")) + "</p>" +
      "<h3>" + esc(t("about.classes")) + "</h3>" +
      "<h4>" + esc(t("dim.evidence")) + "</h4>" + list("ev.", "evDesc.", I.EVIDENCE, function (k) { return chip("ev.", TONE_EV, k); }) +
      "<h4>" + esc(t("dim.claim")) + "</h4>" + list("cl.", "clDesc.", I.CLAIM_RESULTS, function (k) { return chip("cl.", TONE_CL, k); }) +
      "<h4>" + esc(t("dim.institution")) + "</h4>" + list("inst.", "instDesc.", I.INSTITUTION, function (k) { return chip("inst.", TONE_IN, k); }) +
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
    var u = current();
    document.getElementById("j-live").innerHTML = panelHTML(all);
    document.getElementById("j-items").innerHTML = listHTML(all);
    var h = document.getElementById("item-head");
    if (h) h.textContent = nameOf(u, state.cur);
    u.rivals.forEach(function (r, i) {
      var box = document.getElementById("calc-" + i);
      if (box) box.innerHTML = chartHTML(r, all[u.id].rivals[i].evidence);
      var eq = document.getElementById("eqv-" + i);
      if (eq) eq.textContent = t("cond3." + all[u.id].rivals[i].institution.conditions.equivalence);
    });
    var vbox = document.getElementById("voi-box");
    if (vbox) vbox.innerHTML = voiHTML(u);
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

  function addUses(made) {
    var u = current();
    var empty = items().length === 1 && !u.title && !u.indicator.measure && !u.achievement.result;
    state.rec.data.uses = empty ? made : items().concat(made);
    state.cur = empty ? 0 : items().length - made.length;
    save();
    render();
    J.ui.announce(t("rec.importedOther", { n: made.length }));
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
        items().push(newUse());
        state.cur = items().length - 1;
        save();
        render();
        document.getElementById("item-head").focus();
        break;
      case "delete":
        if (items().length > 1 && root.confirm(t("item.confirmDelete"))) {
          items().splice(state.cur, 1);
          state.cur = Math.max(0, state.cur - 1);
          save();
          render();
        }
        break;
      case "add-rival":
        current().rivals.push(I.newRival(J.record.uid("riv")));
        save();
        render();
        document.getElementById("f-rivals-" + (current().rivals.length - 1) + "-account").focus();
        break;
      case "del-rival":
        if (current().rivals.length > 1) {
          current().rivals.splice(i, 1);
          save();
          render();
          document.getElementById("s5-h").focus();
        }
        break;
      case "new":
        if (root.confirm(t("rec.confirmReplace"))) replaceRecord(newRecord());
        break;
      case "example": {
        if (!root.confirm(t("rec.confirmReplace"))) break;
        var ex = I.EXAMPLES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
        var rec = newRecord(ex.record.title);
        rec.data.uses = J.record.clone(ex.record.uses);
        replaceRecord(rec);
        break;
      }
      case "export": {
        var all = classifyAll();
        var derived = { note: "Generated by the software. Recomputed on import; not read back.", findings: {} };
        items().forEach(function (u) {
          derived.findings[u.id] = all[u.id].rivals.map(function (x) {
            return { rival: x.id, status: x.status, evidence: x.evidence.result, likelihoodRatio: x.evidence.lr, claim: x.claim.result, institution: x.institution.result };
          });
        });
        J.ui.download("judicium-iic-" + J.ui.slug(state.rec.title) + ".json", J.record.serialise(state.rec, derived));
        break;
      }
      case "import":
        document.getElementById("j-file").click();
        break;
      case "import-wcc":
        document.getElementById("j-file-wcc").click();
        break;
      case "import-iaa":
        document.getElementById("j-file-iaa").click();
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

  function importOther(text, module, errKey, fn) {
    var res = J.record.parse(text, module);
    if (!res.ok) return root.alert(t(res.error === "import.otherModule" ? errKey : res.error));
    var made = fn(res.record, function () { return J.record.uid("x"); });
    if (!made.length) return root.alert(t(errKey));
    addUses(made);
  }

  function onChange(e) {
    var id = e.target.id;
    if (id === "j-file") {
      readFile(e.target, function (text) {
        var res = J.record.parse(text, MODULE);
        if (!res.ok) return root.alert(t(res.error));
        if (!root.confirm(t("rec.confirmReplace"))) return;
        replaceRecord(res.record);
        J.ui.announce(t("rec.imported"));
      });
    } else if (id === "j-file-wcc") {
      readFile(e.target, function (text) { importOther(text, "warrant-continuity", "import.notWcc", I.fromWarrantRecord); });
    } else if (id === "j-file-iaa") {
      readFile(e.target, function (text) { importOther(text, "answerability-audit", "import.notIaa", I.fromAnswerabilityRecord); });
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

  I.app = { init: init, VERSION: VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
