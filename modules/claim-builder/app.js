/*
 * JUDICIUM · Module 01 · Academic Claim Builder · user interface.
 * A worksheet: the user writes all content; the software checks consistency and lays it out.
 * Entries stay in memory until the user saves them. No network requests, no external libraries.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var C = J.acb;
  var Wk = J.workspace;
  var t = J.i18n.t;
  var esc = J.ui.esc;

  var MODULE = C.MODULE;
  var VERSION = "0.1.0";
  var STORE_KEY = "judicium.acb.saved";
  var LANG_KEY = "judicium.lang";
  var MAKERS = { terms: C.newTerm, premises: C.newPremise, objections: C.newObjection, candidates: C.newCandidate, sources: C.newSource, rows: C.newRow };

  var state = { rec: null, tab: "assess", dirty: false };
  var F = J.form.create(function () { return data(); }, t);

  function data() {
    return state.rec.data;
  }
  function newRecord() {
    return J.record.create(MODULE, VERSION, C.newCase(J.record.uid("case")), "");
  }
  function normalise(rec) {
    var tpl = C.newCase(rec.data && rec.data.caseId ? rec.data.caseId : J.record.uid("case"));
    rec.data = Wk.conform(rec.data, tpl);
    Object.keys(MAKERS).forEach(function (k) {
      rec.data[k] = rec.data[k].filter(function (x) { return x && typeof x === "object"; }).map(function (x) {
        return Wk.conform(x, MAKERS[k](x.id ? String(x.id) : J.record.uid(k.slice(0, 3))));
      });
    });
    if (!Array.isArray(rec.versions)) rec.versions = [];
    return rec;
  }
  function uiLang() {
    return J.i18n.getLang() === "nb" ? "nb" : "en";
  }
  function prov(kind) {
    return '<span class="j-provenance">' + esc(t("prov." + kind)) + "</span>";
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
  function select(path, label, values, hint) {
    var id = "f-" + path.replace(/\./g, "-");
    var v = J.ui.get(data(), path) || "";
    return '<label for="' + id + '">' + esc(label) + "</label>" + (hint ? '<p class="j-hint">' + esc(hint) + "</p>" : "") +
      '<select id="' + id + '" data-path="' + path + '"><option value="">' + esc(t("opt.none")) + "</option>" +
      values.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (v === x[0] ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select>";
  }
  function premiseOpts() {
    return data().premises.map(function (p, i) { return [p.id, "P" + (i + 1) + (p.text ? ": " + short(p.text) : "")]; });
  }
  function sourceOpts() {
    return data().sources.map(function (s, i) { return [s.id, "#" + (i + 1) + " " + (C.sourceLabel(s) || t("src.untitled"))]; });
  }
  function candOpts() {
    return data().candidates.map(function (x, i) { return [x.id, t("cand.heading", { n: i + 1 }) + (x.text ? ": " + short(x.text) : "")]; });
  }
  function short(s) {
    s = String(s).trim();
    return s.length > 60 ? s.slice(0, 57) + "…" : s;
  }
  function del(kind, i) {
    return '<button type="button" class="j-btn j-btn-small" data-act="del" data-kind="' + kind + '" data-i="' + i + '">' + esc(t("item.delete")) + "</button>";
  }
  function add(kind) {
    return '<button type="button" class="j-btn" data-act="add" data-kind="' + kind + '">' + esc(t("add." + kind)) + "</button>";
  }
  function checkText(x) {
    var p = x.params || {};
    return t(x.id ? "chk." + x.id : x.key, p);
  }
  function layoutLabels() {
    var L = { inference: {}, supportKind: {} };
    ["thesis", "form", "support", "objections", "against", "reply", "concedes", "verdict", "weightiest", "inferenceTarget"].forEach(function (k) { L[k] = t("lay." + k); });
    C.INFERENCE.forEach(function (k) { L.inference[k] = t("inf." + k); });
    C.SUPPORT.forEach(function (k) { L.supportKind[k] = t("sup." + k); });
    return L;
  }

  /* ---------- form ---------- */

  function formHTML() {
    var c = data();
    var o = c.origin;
    var origin = o.question
      ? '<div class="j-dim"><p class="j-dim-name">' + esc(t("origin.heading")) + '</p><blockquote class="acb-quote">' + esc(o.question) + "</blockquote>" +
        '<p class="j-hint">' + esc(t("origin.meta", { caseId: o.caseId || "–" })) + " · " + esc(o.approved ? t("origin.approved") : t("origin.notApproved")) + "</p></div>"
      : "";

    var s1 = F.stage("s1", t("s1.title"), t("s1.intro"), origin +
      F.text("claim.stated", t("s1.stated"), t("s1.statedHint"), { rows: 2 }) +
      F.yesNo("claim.ambiguous", t("s1.ambiguous"), t("s1.ambiguousHint")) +
      F.showIf("claim.ambiguous", "yes", F.text("claim.readings", t("s1.readings"), null, { rows: 3 }) + F.text("claim.chosen", t("s1.chosen"), null, { rows: 2 })) +
      F.text("claim.thesis", t("s1.thesis"), t("s1.thesisHint"), { rows: 2 }) +
      F.choice("claim.kind", t("s1.kind"), null, opts(C.KINDS, "kind.")) +
      F.text("claim.scope", t("s1.scope"), t("s1.scopeHint"), { rows: 2 }) +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s1.terms")) + '</p><p class="j-hint">' + esc(t("s1.termsHint")) + "</p>" +
      c.terms.map(function (x, i) {
        var b = "terms." + i + ".";
        return '<div class="j-cap acb-grid"><div>' + F.text(b + "term", t("term.term"), null, { line: true }) + "</div><div>" + F.text(b + "definition", t("term.definition"), null, { rows: 2 }) + "</div>" + del("terms", i) + "</div>";
      }).join("") + add("terms") + "</div>");

    var s2 = F.stage("s2", t("s2.title"), t("s2.intro"),
      c.premises.map(function (p, i) {
        var b = "premises." + i + ".";
        return '<div class="j-dim acb-item"><p class="j-dim-name">P' + (i + 1) + "</p>" +
          F.text(b + "text", t("prem.text"), t("prem.textHint"), { rows: 2 }) +
          F.check(b + "added", t("prem.added"), t("prem.addedHint")) +
          F.choice(b + "support", t("prem.support"), null, opts(C.SUPPORT, "sup.")) +
          F.text(b + "supportNote", t("prem.supportNote"), null, { rows: 2 }) +
          F.yesNo(b + "needsSource", t("prem.needsSource")) +
          F.showIf(b + "needsSource", "yes", (c.sources.length ? select(b + "sourceId", t("prem.source"), sourceOpts()) : "") + F.text(b + "citation", t("prem.citation"), t("prem.citationHint"), { line: true })) +
          del("premises", i) + "</div>";
      }).join("") + add("premises") +
      F.text("conclusion", t("s2.conclusion"), null, { rows: 2 }) +
      F.choice("inference.kind", t("s2.inference"), t("s2.inferenceHint"), opts(C.INFERENCE, "inf.")) +
      F.text("inference.form", t("s2.form"), t("s2.formHint"), { line: true }));

    var tgt = [["inference", t("obj.inference")]].concat(premiseOpts());
    var s3 = F.stage("s3", t("s3.title"), t("s3.intro"),
      c.objections.map(function (x, i) {
        var b = "objections." + i + ".";
        return '<div class="j-dim acb-item"><p class="j-dim-name">' + esc(t("obj.heading", { n: i + 1 })) + "</p>" +
          select(b + "target", t("obj.target"), tgt) +
          F.text(b + "text", t("obj.text"), t("obj.textHint"), { rows: 3 }) +
          F.text(b + "reply1", t("obj.reply1"), null, { rows: 2 }) + F.text(b + "reply2", t("obj.reply2"), null, { rows: 2 }) +
          F.yesNo(b + "concedes", t("obj.concedes")) +
          F.showIf(b + "concedes", "yes", F.text(b + "concession", t("obj.concession"), null, { rows: 2 })) +
          F.text(b + "attribution", t("obj.attribution"), t("obj.attributionHint"), { line: true }) +
          F.check(b + "attributionChecked", t("obj.attributionChecked")) + del("objections", i) + "</div>";
      }).join("") + add("objections"));

    var s4 = F.stage("s4", t("s4.title"), t("s4.intro"),
      select("verdict.weightiest", t("s4.weightiest"), premiseOpts()) +
      F.text("verdict.weakest", t("s4.weakest"), null, { rows: 2 }) +
      F.text("verdict.strengthen", t("s4.strengthen"), null, { rows: 2 }) +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s4.layout")) + prov("generated") + '</p><p class="j-hint">' + esc(t("s4.layoutHint")) + '</p><pre class="acb-out" id="acb-layout">' + esc(C.layout(c, layoutLabels())) + "</pre>" +
      '<button type="button" class="j-btn" data-act="copy">' + esc(t("s4.copy")) + "</button></div>");

    var k = c.contribution;
    var s5 = F.stage("s5", t("s5.title"), t("s5.intro"),
      '<p class="j-notice">' + esc(t("s5.only")) + "</p>" +
      c.candidates.map(function (x, i) {
        var b = "candidates." + i + ".";
        return '<div class="j-dim acb-item"><p class="j-dim-name">' + esc(t("cand.heading", { n: i + 1 })) + "</p>" +
          F.choice(b + "kind", t("cand.kind"), null, opts(C.CONTRIB, "ck.")) +
          F.text(b + "text", t("cand.text"), null, { rows: 2 }) +
          F.text(b + "passage", t("cand.passage"), t("cand.passageHint"), { line: true }) +
          F.yesNo(b + "argued", t("cand.argued"), t("cand.arguedHint")) +
          F.text(b + "noveltyCited", t("cand.novelty"), t("cand.noveltyHint"), { rows: 2 }) +
          F.check(b + "beyondCited", t("cand.beyond"), t("cand.beyondHint")) +
          F.text(b + "matters", t("cand.matters"), null, { rows: 2 }) + del("candidates", i) + "</div>";
      }).join("") + add("candidates") +
      select("contribution.main", t("s5.main"), candOpts(), t("s5.mainHint")) +
      F.text("contribution.framing", t("s5.framing"), null, { rows: 2 }) +
      F.yesNo("contribution.mismatch", t("s5.mismatch")) +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s5.statements")) + '</p><p class="j-hint">' + esc(t("s5.statementsHint")) + "</p>" +
      F.text("contribution.oneSentence", t("s5.oneSentence"), t("s5.oneSentenceHint"), { rows: 2 }) +
      F.text("contribution.paragraph", t("s5.paragraph"), t("s5.paragraphHint"), { rows: 5 }) +
      F.text("contribution.abstract", t("s5.abstract"), t("s5.abstractHint"), { rows: 3 }) +
      F.text("contribution.notClaimed", t("s5.notClaimed"), t("s5.notClaimedHint"), { rows: 2 }) + "</div>");

    var s6 = F.stage("s6", t("s6.title"), t("s6.intro"),
      '<p class="j-notice">' + esc(t("s6.never")) + "</p>" +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s6.sources")) + '</p><p class="j-hint">' + esc(t("s6.sourcesHint")) + "</p>" +
      c.sources.map(function (s, i) {
        var b = "sources." + i + ".";
        return '<div class="j-cap"><p class="j-label">#' + (i + 1) + (s.from08 ? " " + prov("from08") : "") + '</p><div class="acb-grid">' +
          ["author", "title", "date", "identifier", "locator"].map(function (f) { return "<div>" + F.text(b + f, t("src." + f), null, { line: true }) + "</div>"; }).join("") +
          "</div>" + del("sources", i) + "</div>";
      }).join("") + add("sources") +
      '<div class="j-row"><button type="button" class="j-btn" data-act="transfer">' + esc(t("transfer.import")) + '</button></div><p class="j-hint">' + esc(t("transfer.hint")) + "</p></div>" +
      c.rows.map(function (r, i) {
        var b = "rows." + i + ".";
        return '<div class="j-dim acb-item"><p class="j-dim-name">' + esc(t("row.heading", { n: i + 1 })) + "</p>" +
          F.text(b + "claim", t("row.claim"), null, { rows: 2 }) +
          F.choice(b + "type", t("row.type"), null, opts(C.TYPES, "type.")) +
          '<div class="acb-grid">' + (c.sources.length ? "<div>" + select(b + "sourceId", t("row.source"), sourceOpts()) + "</div>" : "") +
          "<div>" + F.text(b + "citation", t("row.citation"), t("row.citationHint"), { line: true }) + "</div><div>" + F.text(b + "locator", t("row.locator"), null, { line: true }) + "</div></div>" +
          F.check(b + "seen", t("row.seen"), t("row.seenHint")) +
          F.choice(b + "status", t("row.status"), null, opts(C.STATUS, "status.")) +
          '<p class="j-hint" id="rowhint-' + i + '">' + esc(r.status ? t("statusHint." + r.status) : "") + "</p>" +
          F.showIf(b + "status", "notneeded", F.text(b + "reason", t("row.reason"), null, { line: true })) +
          F.showIf(b + "status", "missing", F.text(b + "lookup", t("row.lookup"), t("row.lookupHint"), { line: true })) +
          F.text(b + "note", t("row.note"), t("row.noteHint"), { rows: 2 }) +
          F.check(b + "depends", t("row.depends")) + del("rows", i) + "</div>";
      }).join("") + add("rows"));

    return '<section class="j-card"><h2>' + esc(t("case.heading")) + "</h2>" + F.text("caseId", t("case.id"), t("case.idHint"), { line: true }) + "</section>" +
      s1 + s2 + s3 + s4 + s5 + s6;
  }

  /* ---------- live panel and side ---------- */

  function countsHTML(res) {
    var n = res.counts;
    return '<ul class="acb-counts">' + C.STATUS.map(function (k) { return "<li>" + esc(t("status." + k)) + ": <strong>" + n[k] + "</strong></li>"; }).join("") +
      (n.unset ? "<li>" + esc(t("status.unset")) + ": <strong>" + n.unset + "</strong></li>" : "") + "</ul>";
  }
  function panelHTML(res) {
    return '<h2 id="live-h">' + esc(t("panel.heading")) + "</h2>" +
      '<p class="j-hint">' + esc(t("panel.noContent")) + "</p>" +
      '<p class="j-label">' + esc(t("panel.map")) + "</p>" + countsHTML(res) +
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
      '<button type="button" class="j-btn acb-danger" data-act="clear">' + esc(t("rec.clear")) + '</button></div><p class="j-hint">' + esc(t("rec.clearHint")) + "</p></section>" +
      '<details class="j-card"><summary><h2 class="j-inline">' + esc(t("rec.examples")) + '</h2></summary><p class="j-hint">' + esc(t("rec.examplesHint")) + '</p><ul class="j-examples">' +
      C.EXAMPLES.map(function (e) { return "<li><span>" + esc(e.title[uiLang()] || e.title.en) + '</span> <button type="button" class="j-btn j-btn-small" data-act="example" data-id="' + e.id + '">' + esc(t("rec.loadExample")) + "</button></li>"; }).join("") +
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
    function list(items) {
      return items.length ? "<ul>" + items.map(function (x) { return "<li>" + esc(checkText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>";
    }
    var cl = c.claim;
    var claimRows = (c.origin.question ? row(t("origin.heading"), c.origin.question + " (" + (c.origin.approved ? t("origin.approved") : t("origin.notApproved")) + ")") : "") +
      row(t("s1.stated"), cl.stated) + (cl.ambiguous === "yes" ? row(t("s1.readings"), cl.readings) + row(t("s1.chosen"), cl.chosen) : "") +
      row(t("s1.thesis"), cl.thesis) + row(t("s1.kind"), cl.kind ? t("kind." + cl.kind) : "") + row(t("s1.scope"), cl.scope) +
      c.terms.filter(function (x) { return x.term.trim(); }).map(function (x) { return row(x.term, x.definition); }).join("");
    var k = c.contribution;
    var main = c.candidates.filter(function (x) { return x.id === k.main; })[0];
    var cands = c.candidates.filter(function (x) { return x.text.trim(); }).map(function (x, i) {
      return "<tr><td>" + esc(t("cand.heading", { n: c.candidates.indexOf(x) + 1 })) + (x === main ? " · " + esc(t("report.main")) : "") + "</td><td>" + esc(x.kind ? t("ck." + x.kind) : "–") + "</td><td>" + esc(x.text) + "</td><td>" + esc(x.passage) + "</td><td>" +
        esc(x.argued ? t("ans." + x.argued) : t("ans.unanswered")) + (x.argued === "no" ? " " + esc(t("report.promise")) : "") + "</td><td>" + esc(x.noveltyCited) + (x.beyondCited ? " " + esc(C.MARK_NOVELTY) : "") + "</td><td>" + esc(x.matters) + "</td></tr>";
    }).join("");
    var stmt = row(t("s5.oneSentence"), k.oneSentence) + row(t("s5.paragraph"), k.paragraph) + row(t("s5.abstract"), k.abstract) + row(t("s5.notClaimed"), k.notClaimed) +
      row(t("s5.framing"), k.framing) + row(t("s5.mismatch"), k.mismatch ? t("ans." + k.mismatch) : t("ans.unanswered"));
    var map = c.rows.filter(function (r) { return r.claim.trim(); }).map(function (r) {
      var n = c.rows.indexOf(r) + 1;
      var cit = C.sourceText(c, r) + (r.locator ? (C.sourceText(c, r) ? ", " : "") + r.locator : "");
      var note = [r.status === "notneeded" ? r.reason : "", r.note, r.status === "missing" ? (r.lookup ? t("row.lookup") + ": " + r.lookup : C.MARK_SOURCE) : ""].filter(Boolean).join(" · ");
      return "<tr><td>" + n + "</td><td>" + esc(r.claim) + (r.depends ? " · " + esc(t("report.depends")) : "") + "</td><td>" + esc(r.type) + "</td><td>" + esc(cit || "–") + "</td><td>" + esc(r.status ? t("status." + r.status) : "–") + "</td><td>" + esc(note) + "</td></tr>";
    }).join("");
    var prio = res.priority.filter(function (r) { return r.claim.trim(); }).map(function (r) { return "<li>" + esc(t("row.heading", { n: c.rows.indexOf(r) + 1 })) + ": " + esc(short(r.claim)) + " (" + esc(t("status." + r.status)) + ")</li>"; }).join("");
    return '<article class="j-card j-report" aria-labelledby="rep-h"><p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p>" +
      '<h2 id="rep-h">' + esc(t("report.heading")) + (state.rec.title ? ": " + esc(state.rec.title) : "") + "</h2>" +
      '<p class="j-hint">' + esc(t("report.meta", { caseId: c.caseId, date: new Date(state.rec.modified).toLocaleString(lang), version: VERSION, schema: C.SCHEMA })) + " · " + esc(t("status.label")) + "</p>" +
      '<p class="j-notice">' + esc(t("notice")) + '</p><p class="j-notice">' + esc(t("disclaimer")) + "</p>" +
      "<h3>" + esc(t("report.legend")) + '</h3><ul class="j-legend">' + ["entry", "generated", "check", "open"].map(function (x) { return "<li>" + prov(x) + " " + esc(t("legend." + x)) + "</li>"; }).join("") + "</ul>" +
      "<h3>" + esc(t("s1.title")) + prov("entry") + "</h3>" + table(claimRows) +
      "<h3>" + esc(t("report.argument")) + prov("entry") + prov("generated") + '</h3><pre class="acb-out">' + esc(C.layout(c, layoutLabels())) + "</pre>" +
      "<h3>" + esc(t("s5.title")) + prov("entry") + "</h3>" + (cands ? table(cands, [t("report.col.cand"), t("cand.kind"), t("cand.text"), t("cand.passage"), t("cand.argued"), t("cand.novelty"), t("cand.matters")]) : "<p>" + esc(t("report.none")) + "</p>") + table(stmt) +
      "<h3>" + esc(t("s6.title")) + prov("entry") + "</h3>" + (map ? table(map, ["#", t("row.claim"), t("row.type"), t("report.col.citation"), t("row.status"), t("report.col.note")]) : "<p>" + esc(t("report.none")) + "</p>") +
      "<h4>" + esc(t("panel.map")) + prov("check") + "</h4>" + countsHTML(res) +
      "<h4>" + esc(t("report.priority")) + prov("check") + "</h4>" + (prio ? "<ol>" + prio + "</ol>" : "<p>" + esc(t("report.none")) + "</p>") +
      "<h3>" + esc(t("panel.checks")) + prov("check") + "</h3>" + list(res.checks) +
      "<h3>" + esc(t("panel.open")) + prov("open") + "</h3>" + list(res.open) +
      '<p class="j-notice">' + esc(t("notice")) + "</p></article>";
  }

  function aboutHTML() {
    return '<article class="j-card j-about"><h2>' + esc(t("about.heading")) + "</h2>" +
      ["source", "worksheet", "checks", "notdo", "memory", "status"].map(function (k) { return "<h3>" + esc(t("about." + k)) + "</h3><p>" + esc(t("about." + k + "Text")) + "</p>"; }).join("") +
      "<h3>" + esc(t("about.statuses")) + '</h3><dl class="j-classlist">' + C.STATUS.map(function (k) { return "<dt>" + esc(t("status." + k)) + "</dt><dd>" + esc(t("statusHint." + k)) + "</dd>"; }).join("") + "</dl>" +
      "<h3>" + esc(t("about.types")) + '</h3><dl class="j-classlist">' + C.TYPES.map(function (k) { return "<dt>" + esc(t("type." + k)) + "</dt><dd>" + esc(t("typeHint." + k)) + "</dd>"; }).join("") + "</dl>" +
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
    rendering = true;
    try {
      draw();
    } finally {
      rendering = false;
    }
  }
  function draw() {
    var res = C.check(data());
    renderChrome();
    if (state.tab === "assess") {
      document.getElementById("j-side").innerHTML = sideHTML();
      document.getElementById("j-form").innerHTML = formHTML();
      document.getElementById("j-live").innerHTML = panelHTML(res);
    } else if (state.tab === "report") document.getElementById("panel-report").innerHTML = reportHTML(res);
    else document.getElementById("panel-about").innerHTML = aboutHTML();
  }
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
    document.getElementById("j-live").innerHTML = panelHTML(C.check(c));
    document.getElementById("acb-layout").textContent = C.layout(c, layoutLabels());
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
    J.ui.set(data(), path, el.type === "checkbox" ? el.checked : el.value);
    markDirty();
    /* Premise, candidate and source texts appear in the selection lists, so a finished edit re-renders. */
    var structural = el.tagName === "SELECT" || el.type === "radio" || el.type === "checkbox" || /^(premises|candidates|sources)\.\d+\./.test(path);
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
  var fileMode = "record";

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
    var kind = b.getAttribute("data-kind");
    var i = Number(b.getAttribute("data-i"));
    switch (b.getAttribute("data-act")) {
      case "add":
        c[kind].push(MAKERS[kind](J.record.uid(kind.slice(0, 3))));
        markDirty();
        render();
        break;
      case "del":
        if (root.confirm(t("item.confirmDelete"))) {
          var removed = c[kind].splice(i, 1)[0];
          /* Clear references to the removed item, so no field points at nothing. */
          if (kind === "premises") {
            c.objections.forEach(function (o) { if (o.target === removed.id) o.target = ""; });
            if (c.verdict.weightiest === removed.id) c.verdict.weightiest = "";
          }
          if (kind === "candidates" && c.contribution.main === removed.id) c.contribution.main = "";
          if (kind === "sources") c.premises.concat(c.rows).forEach(function (x) { if (x.sourceId === removed.id) x.sourceId = ""; });
          markDirty();
          render();
        }
        break;
      case "copy": {
        var txt = C.layout(c, layoutLabels());
        if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(txt).then(function () { J.ui.announce(t("copy.done")); }, function () { J.ui.announce(t("copy.manual")); });
        else J.ui.announce(t("copy.manual"));
        break;
      }
      case "transfer":
        fileMode = "transfer";
        document.getElementById("j-file").click();
        break;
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
        var res = C.check(c);
        var derived = { note: "Automatic consistency checks. Recomputed on import; not read back.", checks: res.checks.map(function (x) { return x.id; }), counts: res.counts };
        J.ui.download("judicium-acb-" + J.ui.slug(c.caseId || state.rec.title) + ".json", Wk.exportText(state.rec, C.SCHEMA, derived));
        break;
      }
      case "import":
        fileMode = "record";
        document.getElementById("j-file").click();
        break;
      case "print":
        state.tab = "report";
        render();
        setTimeout(function () { root.print(); }, 50);
        break;
      case "example": {
        if (!confirmLoss()) break;
        var ex = C.EXAMPLES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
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
      var mode = fileMode;
      fileMode = "record";
      readFile(e.target, function (text) {
        if (mode === "transfer") {
          var obj;
          try { obj = JSON.parse(text); } catch (err) { return root.alert(t("import.notJson")); }
          var tr = C.readTransfer(obj);
          if (tr.error) return root.alert(t(tr.error));
          if (data().origin.question && !root.confirm(t("transfer.confirmReplace"))) return;
          C.applyTransfer(data(), tr);
          markDirty();
          render();
          J.ui.announce(t("transfer.done", { n: tr.sources.length }));
          return;
        }
        var res = Wk.parse(text, MODULE, C.validate);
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

  C.app = { init: init, VERSION: VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
