/*
 * JUDICIUM · Module 02 · AI Use Compass · user interface.
 * Entries stay in memory until the user saves them. No network requests, no external libraries.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var A = J.auc;
  var Wk = J.workspace;
  var t = J.i18n.t;
  var esc = J.ui.esc;

  var MODULE = "ai-use-compass";
  var VERSION = "0.1.0";
  var STORE_KEY = "judicium.auc.saved";
  var LANG_KEY = "judicium.lang";
  /* Quadrants in the order the reflection questions are asked: the one needing most attention first. */
  var REFLECT_ORDER = ["q4", "q3", "q2", "q1"];

  var state = { rec: null, tab: "assess", dirty: false };
  var F = J.form.create(function () { return data(); }, t);

  function data() {
    return state.rec.data;
  }
  function newRecord() {
    return J.record.create(MODULE, VERSION, A.newCase(J.record.uid("case")), "");
  }
  function normalise(rec) {
    var tpl = A.newCase(rec.data && rec.data.caseId ? rec.data.caseId : J.record.uid("case"));
    rec.data = Wk.conform(rec.data, tpl);
    if (!Array.isArray(rec.versions)) rec.versions = [];
    return rec;
  }
  function uiLang() {
    return J.i18n.getLang() === "nb" ? "nb" : "en";
  }
  function declLang() {
    var l = data().declaration.lang;
    return A.OUT_LANGS.indexOf(l) >= 0 ? l : uiLang();
  }
  function inst() {
    return A.instName(data(), uiLang());
  }
  function prefs() {
    return A.prefList(data(), uiLang());
  }
  function useNames(ids) {
    return ids.map(function (id) { return t("use." + id); }).join("; ");
  }
  function prov(kind) {
    return '<span class="j-provenance">' + esc(t("prov." + kind)) + "</span>";
  }
  function chip(tone, text) {
    return '<span class="j-class" data-tone="' + tone + '">' + esc(text) + "</span>";
  }
  function markDirty() {
    state.dirty = true;
    J.record.touch(state.rec);
    var s = document.getElementById("j-savestate");
    if (s) s.textContent = t("rec.unsaved");
  }
  function opts(list, prefix) {
    return list.map(function (k) { return [k, t(prefix + k)]; });
  }
  function normText(id, r) {
    var n = A.NORMS[id];
    var line = t("norm.line", { own: t("lvl.own." + n.own), trans: t("lvl.trans." + n.trans) });
    if (!r) return line;
    var parts = [];
    if (r.ownBelow) parts.push(t("gap.own"));
    if (r.transBelow) parts.push(t("gap.trans"));
    return line + " " + (r.met ? t("norm.met") : t("norm.gap", { parts: parts.join(" " + t("norm.and") + " ") }));
  }
  function checkText(x) {
    var p = x.params || {};
    var q = {};
    if (p.use) q.use = t("use." + p.use);
    if (p.quad) q.quad = t("quad." + p.quad);
    return t(x.id ? "chk." + x.id : x.key, q);
  }

  /* ---------- form ---------- */

  function formHTML(res) {
    var c = data();
    var setup = '<details class="j-card" id="setup"' + (c.institution.name || c.institution.pref1 ? " open" : "") + '><summary><h2 class="j-inline">' + esc(t("setup.title")) + "</h2></summary>" +
      '<p class="j-intro">' + esc(t("setup.help")) + "</p>" +
      F.text("institution.name", t("inst.label"), null, { line: true }) +
      '<div class="auc-grid">' + ["pref1", "pref2"].map(function (k, i) {
        return "<div>" + F.text("institution." + k, t("pref.head") + " " + (i + 1) + " · " + t("pref.name"), null, { line: true }) + "</div>";
      }).join("") + "</div>" +
      F.check("institution.norms", t("showNorms")) + "</details>";

    var prefTools = ["pref1", "pref2"].filter(function (k) { return c.institution[k].trim(); });
    var s1 = F.stage("s1", t("s1.title"), null,
      F.choice("work.kind", t("s1.workType"), null, opts(A.WORK, "work.")) +
      F.text("work.title", t("s1.workTitle"), t("s1.workTitlePh"), { line: true }) +
      '<fieldset class="j-q"><legend class="j-label">' + esc(t("s1.tools")) + '</legend><p class="j-hint">' + esc(t("s1.toolsHelp")) + '</p><div class="auc-checks">' +
      prefTools.map(function (k) {
        return F.check("prefUsed." + k, c.institution[k].trim(), t("recBadge", { inst: inst() }));
      }).join("") +
      A.otherTools(c).map(function (n) { return F.check("tools." + n, n); }).join("") + "</div>" +
      F.text("otherTool", t("s1.other"), t("s1.otherPh"), { line: true }) + "</fieldset>" +
      '<div id="auc-nudge">' + nudgeHTML(res) + "</div>");

    var s2 = F.stage("s2", t("s2.title"), t("s2.intro"),
      A.USES.map(function (id) {
        var b = "uses." + id + ".";
        var u = c.uses[id];
        return '<div class="j-dim auc-use">' + F.check(b + "on", t("use." + id)) +
          F.showIf(b + "on", "true",
            '<div class="auc-axes"><div>' + F.choice(b + "own", t("lab.own"), t("lab.ownR") + " … " + t("lab.ownL"), opts(A.OWN, "lvl.own.")) + "</div><div>" +
            F.choice(b + "trans", t("lab.trans"), t("lab.transR") + " … " + t("lab.transL"), opts(A.TRANS, "lvl.trans.")) + "</div></div>" +
            F.check(b + "sens", t("lab.sens")) +
            '<p class="auc-norm" id="norm-' + id + '">' + normLineHTML(id, u, res) + "</p>") + "</div>";
      }).join("") +
      (c.institution.norms ? normsTableHTML(false) : ""));

    var sMap = F.stage("smap", t("map.title"), t("map.desc"), '<div id="auc-map">' + mapHTML(res) + belowHTML(res) + "</div>");

    var s3 = F.stage("s3", t("reflect.title"), t("reflect.intro"), '<div id="auc-reflect">' + reflectHTML(res) + "</div>");

    var s4 = F.stage("s4", t("log.title"), t("log.help"),
      '<p class="j-hint">' + esc(t("log.lang")) + '</p><pre class="auc-out" id="auc-log">' + esc(A.log(c, uiLang())) + "</pre>" +
      '<div class="j-row"><button type="button" class="j-btn" data-act="copy" data-what="log">' + esc(t("log.copy")) + '</button><button type="button" class="j-btn" data-act="dl" data-what="log">' + esc(t("log.download")) + "</button></div>");

    var s5 = F.stage("s5", t("d.title"), t("d.help"),
      F.check("declaration.noAI", t("d.noAI")) +
      F.choice("declaration.format", t("d.format"), null, opts(A.FORMATS, "fmt.")) +
      F.choice("declaration.authors", t("d.authors"), null, opts(A.AUTHORS, "auth.")) +
      F.choice("declaration.lang", t("d.lang"), null, [["", t("d.langFollow")]].concat(opts(A.OUT_LANGS, "dlang."))) +
      F.text("declaration.details", t("d.details"), t("d.detailsPh"), { line: true }) +
      F.check("declaration.confirmed", t("d.confirm")) +
      '<div id="auc-declbox">' + declHTML(c) + "</div>");

    return '<section class="j-card"><h2>' + esc(t("case.heading")) + "</h2>" + F.text("caseId", t("case.id"), t("case.idHint"), { line: true }) + "</section>" +
      setup + s1 + s2 + sMap + s3 + s4 + s5;
  }

  function nudgeHTML(res) {
    return res.nudge ? '<p class="j-notice">' + esc(t("nudge", { inst: inst(), pref: prefs() })) + "</p>" : "";
  }
  function normLineHTML(id, u, res) {
    if (!data().institution.norms) return "";
    var row = res.rows.filter(function (r) { return r.id === id; })[0];
    var r = row ? row.norm : null;
    var tone = r ? (r.met ? "ok" : "warn") : "none";
    return chip(tone, normText(id, r)) + (u.sens ? " " + esc(t("norm.sens")) : "");
  }
  function normsTableHTML(open) {
    return '<details class="auc-norms"' + (open ? " open" : "") + "><summary>" + esc(t("norms.title")) + "</summary>" +
      "<p>" + esc(t("norms.intro", { inst: inst() })) + "</p><ul>" + [1, 2, 3, 4, 5].map(function (i) { return "<li>" + esc(t("norms.p" + i)) + "</li>"; }).join("") + "</ul>" +
      '<p class="j-hint">' + esc(t("norms.scale")) + "</p>" +
      '<div class="j-scroll"><table class="j-table"><thead><tr><th scope="col">' + esc(t("th.use")) + '</th><th scope="col">' + esc(t("th.own")) + '</th><th scope="col">' + esc(t("th.trans")) + '</th><th scope="col">' + esc(t("th.why")) + "</th></tr></thead><tbody>" +
      A.USES.map(function (id) {
        var n = A.NORMS[id];
        return '<tr><th scope="row">' + esc(t("use." + id)) + "</th><td>" + esc(t("lvl.own." + n.own)) + "</td><td>" + esc(t("lvl.trans." + n.trans)) + "</td><td>" + esc(t("why." + id)) + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      "<p><strong>" + esc(t("below.title")) + ".</strong> " + esc(t("below.advice")) + "</p></details>";
  }
  function reflectHTML(res) {
    var c = data();
    var qs = REFLECT_ORDER.filter(function (q) { return res.groups[q]; });
    if (!qs.length) return '<p class="j-hint">' + esc(t("reflect.empty")) + "</p>";
    return qs.map(function (q) {
      return '<div class="j-dim auc-q" data-quad="' + q + '"><p class="j-dim-name">' + esc(t("quad." + q)) + '</p><p>' + esc(t("quadText." + q)) + "</p>" +
        '<p class="j-hint">' + esc(t("reflect.uses", { uses: useNames(res.groups[q]) })) + "</p><ul>" +
        A.LENSES.map(function (k) { return '<li><span class="auc-lens">' + esc(t("lens." + k)) + ":</span> " + esc(t("lensText." + k, { inst: inst() })) + "</li>"; }).join("") + "</ul>" +
        F.text("reflections." + q, t("reflect.note"), null, { rows: 3 }) + "</div>";
    }).join("") +
    /* Notes kept for a quadrant that no longer has a use are not lost; they are shown read-only. */
    A.QUADS.filter(function (q) { return !res.groups[q] && c.reflections[q].trim(); }).map(function (q) {
      return '<p class="j-hint">' + esc(t("quad." + q)) + ": " + esc(c.reflections[q]) + "</p>";
    }).join("");
  }

  /* ---------- compass map: a grid of levels, no coordinates ---------- */

  function mapHTML(res) {
    var c = data();
    var placed = res.rows.filter(function (r) { return r.quadrant; });
    if (!placed.length) return '<p class="j-hint">' + esc(t("map.empty")) + "</p>";
    var own = A.OWN.slice().reverse(); /* lowest ownership on the left */
    var html = '<table class="auc-map"><caption class="j-visually-hidden">' + esc(t("map.desc")) + "</caption><thead><tr><td></td>" +
      own.map(function (o) { return '<th scope="col">' + esc(t("lvl.own." + o)) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      A.TRANS.map(function (tr) {
        return '<tr><th scope="row">' + esc(t("lvl.trans." + tr)) + "</th>" + own.map(function (o) {
          var q = A.quadrant({ own: o, trans: tr });
          var here = placed.filter(function (r) { return c.uses[r.id].own === o && c.uses[r.id].trans === tr; });
          return '<td data-quad="' + q + '">' + here.map(function (r) {
            var tone = r.norm ? (r.norm.met ? "ok" : "warn") : "none";
            return '<span class="auc-dot" data-tone="' + tone + '">' + (r.sens ? "⚠ " : "") + esc(t("use." + r.id)) + "</span>";
          }).join("") + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table>";
    return '<p class="j-hint">' + esc(t("map.transAxis")) + " · " + esc(t("map.ownAxis")) + '</p><div class="j-scroll">' + html + '</div><p class="j-hint">' + esc(t("map.legend")) + "</p>";
  }

  /* As on the published page: each use below its norm, with the norm, the gap and the reason for the norm. */
  function belowHTML(res) {
    var below = res.rows.filter(function (r) { return r.norm && !r.norm.met; });
    if (!below.length) return "";
    return '<div class="j-dim auc-below"><p class="j-dim-name">' + esc(t("below.title")) + "</p><ul>" +
      below.map(function (r) { return '<li><span class="auc-lens">' + esc(t("use." + r.id)) + ":</span> " + esc(normText(r.id, r.norm)) + " " + esc(t("why." + r.id)) + "</li>"; }).join("") +
      "</ul><p>" + esc(t("below.advice")) + "</p></div>";
  }
  function summaryHTML(res) {
    if (!res.summary) return "<p>" + esc(t("summary.off")) + "</p>";
    var met = res.rows.filter(function (r) { return r.norm && r.norm.met; }).map(function (r) { return r.id; });
    var below = res.rows.filter(function (r) { return r.norm && !r.norm.met; }).map(function (r) { return r.id; });
    var unplaced = res.rows.filter(function (r) { return !r.quadrant; }).map(function (r) { return r.id; });
    var out = [];
    if (met.length) out.push("<li>" + chip("ok", t("summary.met", { uses: useNames(met) })) + "</li>");
    if (below.length) out.push("<li>" + chip("warn", t("summary.below", { uses: useNames(below) })) + "</li>");
    if (unplaced.length) out.push("<li>" + chip("none", t("summary.unplaced", { uses: useNames(unplaced) })) + "</li>");
    return out.length ? '<ul class="auc-sum">' + out.join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>";
  }
  function warningsHTML(res) {
    var w = res.warnings.map(function (k) { return '<p class="j-notice">' + esc(t("warn." + k, { inst: inst(), pref: prefs() })) + "</p>"; });
    if (res.nudge) w.push('<p class="j-notice">' + esc(t("nudge", { inst: inst(), pref: prefs() })) + "</p>");
    return w.join("");
  }

  /* ---------- live panel and side ---------- */

  function panelHTML(res) {
    var warn = warningsHTML(res);
    return '<h2 id="live-h">' + esc(t("panel.heading")) + "</h2>" +
      '<p class="j-label">' + esc(t("summary.heading")) + "</p>" + summaryHTML(res) +
      (warn ? '<p class="j-label">' + esc(t("panel.warnings")) + "</p>" + warn : "") +
      "<details open><summary>" + esc(t("panel.checks")) + " (" + res.checks.length + ")</summary>" + (res.checks.length ? "<ul>" + res.checks.map(function (x) { return "<li>" + esc(checkText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") + "</details>" +
      "<details><summary>" + esc(t("panel.open")) + " (" + res.open.length + ")</summary>" + (res.open.length ? "<ul>" + res.open.map(function (x) { return "<li>" + esc(checkText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") + "</details>";
  }

  function sideHTML() {
    var saved = Wk.load(STORE_KEY);
    return '<section class="j-card" aria-labelledby="rec-h"><h2 id="rec-h">' + esc(t("rec.heading")) + "</h2>" +
      '<p class="j-notice">' + esc(t("rec.memory")) + '</p><p id="j-savestate" class="j-hint" aria-live="polite">' + esc(state.dirty ? t("rec.unsaved") : t("rec.clean")) + "</p>" +
      '<label for="f-rec-title">' + esc(t("rec.title")) + '</label><input type="text" id="f-rec-title" data-rec="title" value="' + esc(state.rec.title) + '">' +
      '<div class="j-row">' + ["save", "export", "import", "print"].map(function (k) { return '<button type="button" class="j-btn" data-act="' + k + '">' + esc(t("rec." + k)) + "</button>"; }).join("") + "</div>" +
      '<div class="j-row">' + (saved ? '<button type="button" class="j-btn" data-act="load">' + esc(t("rec.load")) + "</button>" : "") +
      '<button type="button" class="j-btn auc-danger" data-act="clear">' + esc(t("rec.clear")) + '</button></div><p class="j-hint">' + esc(t("rec.clearHint")) + "</p></section>" +
      '<details class="j-card"><summary><h2 class="j-inline">' + esc(t("rec.examples")) + '</h2></summary><p class="j-hint">' + esc(t("rec.examplesHint")) + '</p><ul class="j-examples">' +
      A.EXAMPLES.map(function (e) { return "<li><span>" + esc(e.title[uiLang()] || e.title.en) + '</span> <button type="button" class="j-btn j-btn-small" data-act="example" data-id="' + e.id + '">' + esc(t("rec.loadExample")) + "</button></li>"; }).join("") +
      "</ul></details>";
  }

  /* ---------- report ---------- */

  function reportHTML(res) {
    var c = data();
    var lang = uiLang() === "nb" ? "nb-NO" : "en-GB";
    function row(label, v) {
      return '<tr><th scope="row">' + esc(label) + "</th><td>" + (v && String(v).trim() ? esc(v) : '<span class="j-hint">' + esc(t("report.empty")) + "</span>") + "</td></tr>";
    }
    function table(body, head) {
      return '<div class="j-scroll"><table class="j-table' + (head ? "" : " j-supplied") + '">' + (head ? "<thead><tr>" + head.map(function (h) { return '<th scope="col">' + esc(h) + "</th>"; }).join("") + "</tr></thead>" : "") + "<tbody>" + body + "</tbody></table></div>";
    }
    var pref = ["pref1", "pref2"].map(function (k) { return c.institution[k].trim(); }).filter(Boolean).join("; ");
    var wrows = row(t("report.institution"), c.institution.name) + row(t("report.preferred"), pref) +
      row(t("s1.workType"), c.work.kind ? t("work." + c.work.kind) : "") + row(t("s1.workTitle"), c.work.title) +
      row(t("s1.tools"), res.tools.join("; ")) + row(t("report.noAI"), c.declaration.noAI ? t("ans.yes") : t("ans.no"));
    var urows = res.rows.map(function (r) {
      var u = c.uses[r.id];
      return '<tr><th scope="row">' + esc(t("use." + r.id)) + "</th><td>" + esc(u.own ? t("lvl.own." + u.own) : t("report.empty")) + "</td><td>" + esc(u.trans ? t("lvl.trans." + u.trans) : t("report.empty")) + "</td><td>" + esc(u.sens ? t("ans.yes") : t("ans.no")) + "</td><td>" +
        (r.quadrant ? esc(t("quad." + r.quadrant)) : "–") + "</td><td>" + (c.institution.norms ? esc(normText(r.id, r.norm)) : "–") + "</td></tr>";
    }).join("");
    var notes = A.QUADS.filter(function (q) { return c.reflections[q].trim(); }).map(function (q) { return row(t("quad." + q), c.reflections[q]); }).join("");
    var warn = warningsHTML(res);
    return '<article class="j-card j-report" aria-labelledby="rep-h"><p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p>" +
      '<h2 id="rep-h">' + esc(t("report.heading")) + (state.rec.title ? ": " + esc(state.rec.title) : "") + "</h2>" +
      '<p class="j-hint">' + esc(t("report.meta", { caseId: c.caseId, date: new Date(state.rec.modified).toLocaleString(lang), version: VERSION, schema: A.SCHEMA })) + " · " + esc(t("status.label")) + "</p>" +
      '<p class="j-notice">' + esc(t("notice")) + '</p><p class="j-notice">' + esc(t("disclaimer")) + "</p>" +
      "<h3>" + esc(t("report.legend")) + '</h3><ul class="j-legend">' + ["entry", "generated", "check", "open"].map(function (k) { return "<li>" + prov(k) + " " + esc(t("legend." + k)) + "</li>"; }).join("") + "</ul>" +
      "<h3>" + esc(t("report.work")) + prov("entry") + "</h3>" + table(wrows) +
      "<h3>" + esc(t("report.uses")) + prov("entry") + prov("check") + "</h3>" + (urows ? table(urows, [t("report.col.use"), t("report.col.own"), t("report.col.trans"), t("report.col.sens"), t("report.col.quad"), t("report.col.norm")]) : "<p>" + esc(t("report.none")) + "</p>") +
      "<h3>" + esc(t("map.title")) + prov("generated") + "</h3>" + mapHTML(res) +
      "<h3>" + esc(t("summary.heading")) + prov("check") + "</h3>" + summaryHTML(res) + belowHTML(res) +
      (warn ? "<h3>" + esc(t("panel.warnings")) + prov("check") + "</h3>" + warn : "") +
      "<h3>" + esc(t("report.notes")) + prov("entry") + "</h3>" + (notes ? table(notes) : "<p>" + esc(t("report.none")) + "</p>") +
      "<h3>" + esc(t("report.log")) + prov("generated") + '</h3><pre class="auc-out">' + esc(A.log(c, uiLang())) + "</pre>" +
      "<h3>" + esc(t("report.declaration")) + prov("generated") + "</h3>" + declOut(c) +
      "<h3>" + esc(t("panel.checks")) + prov("check") + "</h3>" + (res.checks.length ? "<ul>" + res.checks.map(function (x) { return "<li>" + esc(checkText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
      "<h3>" + esc(t("panel.open")) + prov("open") + "</h3>" + (res.open.length ? "<ul>" + res.open.map(function (x) { return "<li>" + esc(checkText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
      '<p class="j-notice">' + esc(t("notice")) + "</p></article>";
  }

  function aboutHTML() {
    return '<article class="j-card j-about"><h2>' + esc(t("about.heading")) + "</h2>" +
      ["source", "levels", "checks", "notdo", "memory", "status"].map(function (k) { return "<h3>" + esc(t("about." + k)) + "</h3><p>" + esc(t("about." + k + "Text")) + "</p>"; }).join("") +
      "<h3>" + esc(t("about.norms")) + "</h3>" + normsTableHTML(true) +
      "<h3>" + esc(t("map.title")) + '</h3><dl class="j-classlist">' + A.QUADS.map(function (q) { return "<dt>" + esc(t("quad." + q)) + "</dt><dd>" + esc(t("quadText." + q)) + "</dd>"; }).join("") + "</dl>" +
      "<p>" + esc(t("about.docs")) + "</p></article>";
  }

  /* ---------- rendering and events ---------- */

  function renderChrome() {
    document.documentElement.lang = uiLang();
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
  var rendering = false;
  function render() {
    A.lapseConfirmation(data());
    rendering = true;
    try {
      draw();
    } finally {
      rendering = false;
    }
  }
  function draw() {
    var res = A.check(data());
    renderChrome();
    if (state.tab === "assess") {
      document.getElementById("j-side").innerHTML = sideHTML();
      document.getElementById("j-form").innerHTML = formHTML(res);
      document.getElementById("j-live").innerHTML = panelHTML(res);
    } else if (state.tab === "report") document.getElementById("panel-report").innerHTML = reportHTML(res);
    else document.getElementById("panel-about").innerHTML = aboutHTML();
  }
  /* Typing updates the outputs in place; choices that change which fields exist re-render the form. */
  function refresh(structural) {
    if (structural) {
      var y = root.scrollY;
      var id = document.activeElement && document.activeElement.id;
      render();
      if (id && document.getElementById(id)) document.getElementById(id).focus();
      root.scrollTo(0, y);
      return;
    }
    var c = data();
    if (A.lapseConfirmation(c)) {
      var box = document.querySelector('[data-path="declaration.confirmed"]');
      if (box) box.checked = false;
    }
    var res = A.check(c);
    document.getElementById("j-live").innerHTML = panelHTML(res);
    document.getElementById("auc-log").textContent = A.log(c, uiLang());
    document.getElementById("auc-declbox").innerHTML = declHTML(c);
    document.getElementById("auc-nudge").innerHTML = nudgeHTML(res);
    document.getElementById("auc-map").innerHTML = mapHTML(res) + belowHTML(res);
    F.refreshVisibility(document.getElementById("j-form"));
  }

  function onInput(e) {
    if (rendering) return;
    var el = e.target;
    if (el.hasAttribute("data-rec")) {
      state.rec[el.getAttribute("data-rec")] = el.value;
      markDirty();
      return;
    }
    var path = el.getAttribute("data-path");
    if (!path) return;
    var v = el.type === "checkbox" ? el.checked : el.value;
    J.ui.set(data(), path, v);
    /* The confirmation applies to the declaration as it reads now (IC2-16). */
    if (path === "declaration.confirmed") data().declaration.confirmedFor = v ? A.declarationKey(data()) : "";
    markDirty();
    /* Institution names relabel the tool list, the badges and the reflection questions. */
    var structural = el.type === "radio" || el.type === "checkbox" || /^institution\./.test(path);
    refresh(structural && e.type === "change");
  }

  function replaceRecord(rec) {
    state.rec = normalise(rec);
    state.dirty = false;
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
  function confirmLoss() {
    return !state.dirty || root.confirm(t("rec.confirmReplace"));
  }
  function outText(what) {
    return what === "log" ? A.log(data(), uiLang()) : A.declarationText(data(), declLang());
  }
  /* The declaration, or the reason it is withheld (IC2-15, IC2-16). */
  function declOut(c) {
    var gate = A.declarationGate(c);
    return gate ? '<p class="j-notice" id="auc-decl-withheld">' + esc(t("d.withheld." + gate)) + "</p>" : '<pre class="auc-out" id="auc-decl">' + esc(A.declarationText(c, declLang())) + "</pre>";
  }
  function declHTML(c) {
    var off = A.declarationGate(c) ? " disabled" : "";
    return declOut(c) + '<div class="j-row"><button type="button" class="j-btn" data-act="copy" data-what="decl"' + off + ">" + esc(t("d.copy")) + '</button><button type="button" class="j-btn" data-act="dl" data-what="decl"' + off + ">" + esc(t("d.txt")) + "</button></div>";
  }
  function copyText(what) {
    if (what !== "log" && A.declarationGate(data())) return;
    var txt = outText(what);
    function fallback() {
      var pre = document.getElementById(what === "log" ? "auc-log" : "auc-decl");
      var range = document.createRange();
      range.selectNodeContents(pre);
      var sel = root.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      J.ui.announce(t("log.manualCopy"));
    }
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) {
      root.navigator.clipboard.writeText(txt).then(function () { J.ui.announce(t("copy.done")); }, fallback);
    } else fallback();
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
    var c = data();
    switch (b.getAttribute("data-act")) {
      case "copy":
        copyText(b.getAttribute("data-what"));
        break;
      case "dl": {
        var what = b.getAttribute("data-what");
        if (what !== "log" && A.declarationGate(c)) break;
        var name = t(what === "log" ? "file.log" : "file.decl") + (c.work.title ? "-" + J.ui.slug(c.work.title) : "") + ".txt";
        J.ui.download(name, outText(what), "text/plain;charset=utf-8");
        break;
      }
      case "save":
        Wk.save(STORE_KEY, state.rec);
        state.dirty = false;
        render();
        J.ui.announce(t("rec.saved"));
        break;
      case "load":
        if (confirmLoss()) {
          var s = Wk.load(STORE_KEY);
          if (s && s.module === MODULE) replaceRecord(s);
          J.ui.announce(t("rec.loaded"));
        }
        break;
      case "clear":
        if (root.confirm(t("rec.confirmClear"))) {
          Wk.clear(STORE_KEY);
          replaceRecord(newRecord());
          J.ui.announce(t("rec.cleared"));
        }
        break;
      case "export": {
        var res = A.check(c);
        var derived = {
          note: "Automatic placements and checks. Recomputed on import; not read back.",
          quadrants: res.groups,
          norms: res.rows.map(function (r) { return { use: r.id, met: r.norm ? r.norm.met : null }; }),
          checks: res.checks.map(function (x) { return x.id; }),
        };
        J.ui.download("judicium-auc-" + J.ui.slug(c.caseId || state.rec.title) + ".json", Wk.exportText(state.rec, A.SCHEMA, derived));
        break;
      }
      case "import":
        document.getElementById("j-file").click();
        break;
      case "print":
        state.tab = "report";
        render();
        setTimeout(function () { root.print(); }, 50);
        break;
      case "example": {
        if (!confirmLoss()) break;
        var ex = A.EXAMPLES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
        var rec = newRecord();
        rec.title = ex.title[uiLang()] || ex.title.en;
        rec.data = J.record.clone(ex.data);
        replaceRecord(rec);
        break;
      }
    }
  }

  function onChange(e) {
    if (e.target.id === "j-file") {
      readFile(e.target, function (text) {
        var res = Wk.parse(text, MODULE, A.validate);
        if (!res.ok) return root.alert(t(res.error));
        if (!confirmLoss()) return;
        replaceRecord(res.record);
        J.ui.announce(t("rec.imported"));
      });
      return;
    }
    onInput(e);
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
    state.rec = newRecord();
    document.addEventListener("input", onInput);
    document.addEventListener("change", onChange);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    root.addEventListener("beforeunload", function (e) {
      if (state.dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
    root.addEventListener("beforeprint", function () {
      if (state.tab !== "report") {
        state.tab = "report";
        render();
      }
    });
    render();
  }

  A.app = { init: init, VERSION: VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
