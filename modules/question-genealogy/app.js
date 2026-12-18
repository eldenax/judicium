/*
 * JUDICIUM · Module 08 · Research Question Genealogy · user interface.
 * Entries stay in memory until the user saves them. No network requests, no external libraries.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var Q = J.rqg;
  var Wk = J.workspace;
  var t = J.i18n.t;
  var esc = J.ui.esc;

  var MODULE = "question-genealogy";
  var VERSION = "0.1.0";
  var STORE_KEY = "judicium.rqg.saved";
  var LANG_KEY = "judicium.lang";

  var state = { rec: null, tab: "assess", dirty: false };
  var F = J.form.create(function () { return data(); }, t);

  function data() {
    return state.rec.data;
  }
  function newRecord() {
    return J.record.create(MODULE, VERSION, Q.newCase(J.record.uid("case")), "");
  }
  function normalise(rec) {
    var tpl = Q.newCase(rec.data && rec.data.caseId ? rec.data.caseId : J.record.uid("case"));
    rec.data = Wk.conform(rec.data, tpl);
    var makers = { sources: Q.newSource, links: Q.newLink, searches: Q.newSearch, positions: Q.newPosition, revisions: Q.newRevision };
    Object.keys(makers).forEach(function (k) {
      rec.data[k] = rec.data[k].filter(function (x) { return x && typeof x === "object"; }).map(function (x) {
        return Wk.conform(x, makers[k](x.id ? String(x.id) : J.record.uid(k.slice(0, 3))));
      });
    });
    if (!Array.isArray(rec.versions)) rec.versions = [];
    return rec;
  }
  function srcLabel(id) {
    var c = data();
    var i = c.sources.map(function (s) { return s.id; }).indexOf(id);
    if (i < 0) return t("src.missing");
    var s = c.sources[i];
    var bits = [s.author, s.date ? "(" + s.date + (s.dateUncertain ? "?" : "") + ")" : "", s.title].filter(Boolean).join(" ");
    return "#" + (i + 1) + (bits ? " " + bits : "");
  }
  function names(arr, prefix) {
    return arr.map(function (k) { return t(prefix + k); }).join(", ");
  }
  function checkText(x) {
    var p = x.params || {};
    var q = {};
    if (p.items) q.items = names(p.items, "comp.");
    if (p.n !== undefined) q.n = p.n;
    if (p.source) q.source = srcLabel(p.source);
    if (p.access) q.access = t("access." + p.access);
    if (p.link) q.link = linkLabel(p.link);
    if (p.term) q.term = p.term;
    if (p.a) q.a = srcLabel(p.a);
    if (p.b) q.b = srcLabel(p.b);
    if (p.finding) q.finding = t("finding." + p.finding);
    if (p.level) q.level = t("level." + p.level);
    ["sources", "inspected", "searches"].forEach(function (k) { if (p[k] !== undefined) q[k] = p[k]; });
    return t(x.id ? "chk." + x.id : x.key, q);
  }
  function linkLabel(id) {
    var c = data();
    var i = c.links.map(function (l) { return l.id; }).indexOf(id);
    return t("link.heading", { n: i + 1 });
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
  function select(path, label, values, hint) {
    var id = "f-" + path.replace(/\./g, "-");
    var v = J.ui.get(data(), path) || "";
    return '<label for="' + id + '">' + esc(label) + "</label>" + (hint ? '<p class="j-hint">' + esc(hint) + "</p>" : "") +
      '<select id="' + id + '" data-path="' + path + '"><option value="">' + esc(t("opt.none")) + "</option>" +
      values.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (v === x[0] ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select>";
  }
  function srcOptions() {
    return data().sources.map(function (s) { return [s.id, srcLabel(s.id)]; });
  }
  function del(kind, i) {
    return '<button type="button" class="j-btn j-btn-small" data-act="del" data-kind="' + kind + '" data-i="' + i + '">' + esc(t("item.delete")) + "</button>";
  }
  function add(kind) {
    return '<button type="button" class="j-btn" data-act="add" data-kind="' + kind + '">' + esc(t("add." + kind)) + "</button>";
  }

  /* ---------- form ---------- */

  function formHTML(res) {
    var c = data();
    var q = c.question;
    var s1 = F.stage("s1", t("s1.title"), t("s1.intro"),
      F.text("question.original", t("s1.original"), t("s1.originalHint"), { rows: 3 }) +
      F.text("question.prompted", t("s1.prompted"), null, { rows: 2 }) +
      F.text("question.whose", t("s1.whose"), null, { rows: 2 }) +
      F.text("question.premise", t("s1.premise"), null, { rows: 2 }) +
      F.text("question.answer", t("s1.answer"), null, { rows: 2 }) +
      '<fieldset class="j-q"><legend class="j-label">' + esc(t("s1.components")) + '</legend><div class="rqg-checks">' +
      Q.COMPONENTS.map(function (k) { return F.check("question.components." + k, t("comp." + k)); }).join("") + "</div></fieldset>" +
      F.yesNo("question.compound", t("s1.compound"), t("s1.compoundHint")) +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s1.preferredHeading")) + "</p>" +
      F.text("question.preferred", t("s1.preferred"), t("s1.preferredHint"), { rows: 2 }) +
      F.text("question.abandon", t("s1.abandon"), null, { rows: 2 }) +
      F.yesNo("question.everyOutcomeConfirms", t("s1.every")) + "</div>" +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s1.revisions")) + '</p><p class="j-hint">' + esc(t("s1.revisionsHint")) + "</p>" +
      '<blockquote class="rqg-original"><span class="j-label">' + esc(t("s1.originalShort")) + "</span><br>" + esc(q.original || "–") + "</blockquote>" +
      c.revisions.map(function (r, i) {
        var b = "revisions." + i + ".";
        return '<div class="j-cap"><p class="j-label">' + esc(t("rev.heading", { n: i + 1 })) + "</p>" +
          F.text(b + "text", t("rev.text"), null, { rows: 2 }) + F.text(b + "reason", t("rev.reason"), null, { rows: 2 }) +
          F.check(b + "part", t("rev.part")) + del("revisions", i) + "</div>";
      }).join("") + add("revisions") + "</div>");

    var s2 = F.stage("s2", t("s2.title"), t("s2.intro"),
      c.sources.map(function (s, i) {
        var b = "sources." + i + ".";
        return '<div class="j-dim rqg-item" id="src-' + esc(s.id) + '"><p class="j-dim-name">' + esc(srcLabel(s.id)) + "</p>" +
          '<div class="rqg-grid">' +
          ["author", "title", "date", "edition", "discipline", "identifier", "locator"].map(function (k) { return "<div>" + F.text(b + k, t("src." + k), null, { line: true }) + "</div>"; }).join("") +
          "</div>" + F.check(b + "dateUncertain", t("src.dateUncertain")) +
          F.choice(b + "access", t("src.access"), null, opts(Q.ACCESS, "access.")) +
          F.text(b + "terminology", t("src.terminology"), t("src.terminologyHint"), { line: true }) +
          F.text(b + "paraphrase", t("src.paraphrase"), null, { rows: 2 }) +
          F.text(b + "readings", t("src.readings"), null, { rows: 2 }) + del("sources", i) + "</div>";
      }).join("") + add("sources") +
      '<h3 class="rqg-sub">' + esc(t("s2.links")) + '</h3><p class="j-hint">' + esc(t("s2.linksIntro")) + "</p>" +
      c.links.map(function (l, i) {
        var b = "links." + i + ".";
        var st = res.links[i].result;
        return '<div class="j-dim rqg-item"><p class="j-dim-name">' + esc(t("link.heading", { n: i + 1 })) + " " +
          chip(st.status === "supported" ? "fact" : "none", t("linkStatus." + st.status)) + "</p>" +
          select(b + "from", t("link.from"), srcOptions()) + select(b + "to", t("link.to"), srcOptions()) +
          F.choice(b + "type", t("link.type"), null, opts(Q.LINK_TYPES, "ltype.")) +
          '<p class="j-hint" id="lhint-' + i + '">' + esc(l.type ? t("ltypeHint." + l.type) : "") + "</p>" +
          F.text(b + "passage", t("link.passage"), t("link.passageHint"), { rows: 2 }) +
          F.showIf(b + "type", "influence", F.text(b + "trace", t("link.trace"), null, { rows: 2 })) +
          F.showIf(b + "type", "revision", F.text(b + "challenged", t("link.challenged"), null, { rows: 2 })) +
          F.showIf(b + "type", "terminology",
            '<div class="rqg-grid"><div>' + F.text(b + "oldTerm", t("link.oldTerm"), null, { line: true }) + "</div><div>" + F.text(b + "newTerm", t("link.newTerm"), null, { line: true }) + "</div></div>" +
            F.choice(b + "continuity", t("link.continuity"), null, opts(Q.CONTINUITY, "cont."))) +
          F.text(b + "reason", t("link.reason"), null, { rows: 2 }) +
          (Wk.stale(l, Q.linkInputs(l)) ? '<p class="rqg-stale">' + esc(t("stale.text")) + ' <button type="button" class="j-btn j-btn-small" data-act="confirm" data-kind="links" data-i="' + i + '">' + esc(t("stale.confirm")) + "</button></p>" : "") +
          del("links", i) + "</div>";
      }).join("") + add("links") +
      '<h3 class="rqg-sub">' + esc(t("s2.views")) + '</h3><div id="rqg-views">' + viewsHTML(res) + "</div>");

    var s3 = F.stage("s3", t("s3.title"), t("s3.intro"),
      '<p class="j-notice">' + esc(t("s3.limit")) + "</p>" +
      c.searches.map(function (s, i) {
        var b = "searches." + i + ".";
        return '<div class="j-dim rqg-item"><p class="j-dim-name">' + esc(t("search.heading", { n: i + 1 })) + '</p><div class="rqg-grid">' +
          ["where", "date", "query", "synonyms", "languages", "coverage"].map(function (k) { return "<div>" + F.text(b + k, t("search." + k), null, { line: true }) + "</div>"; }).join("") +
          "</div>" + F.text(b + "inclusion", t("search.inclusion"), null, { rows: 2 }) + F.text(b + "blindSpots", t("search.blindSpots"), null, { rows: 2 }) +
          F.check(b + "intendedJournal", t("search.intendedJournal")) + del("searches", i) + "</div>";
      }).join("") + add("searches") +
      F.text("journalRecent", t("s3.journalRecent"), t("s3.journalRecentHint"), { rows: 3 }) +
      '<h3 class="rqg-sub">' + esc(t("s3.positions")) + "</h3>" +
      c.positions.map(function (p, i) {
        var b = "positions." + i + ".";
        return '<div class="j-dim rqg-item"><p class="j-dim-name">' + esc(t("pos.heading", { n: i + 1 })) + "</p>" +
          F.text(b + "label", t("pos.label"), null, { line: true }) +
          ["claim", "plausible", "answered", "disputed"].map(function (k) { return F.text(b + k, t("pos." + k), null, { rows: 2 }); }).join("") +
          F.choice(b + "kind", t("pos.kind"), null, opts(Q.DISAGREEMENT, "dis.")) + del("positions", i) + "</div>";
      }).join("") + add("positions"));

    var cmp = c.comparison;
    var s4 = F.stage("s4", t("s4.title"), t("s4.intro"),
      select("comparison.closest", t("s4.closest"), srcOptions(), t("s4.closestHint")) +
      '<div class="rqg-side"><div>' + F.text("comparison.ownTranslated", t("s4.own"), null, { rows: 3 }) + "</div><div>" +
      F.text("comparison.priorTranslated", t("s4.prior"), null, { rows: 3 }) + "</div></div>" +
      Q.SAME.map(function (k) { return F.yesNo("comparison.same." + k, t("same." + k)); }).join("") +
      F.text("comparison.difference", t("s4.difference"), t("s4.differenceHint"), { rows: 3 }) +
      (Wk.stale(cmp, Q.comparisonInputs(c)) ? '<p class="rqg-stale">' + esc(t("stale.text")) + ' <button type="button" class="j-btn j-btn-small" data-act="confirm" data-kind="comparison">' + esc(t("stale.confirm")) + "</button></p>" : "") +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s4.levels")) + '</p><p class="j-hint">' + esc(t("s4.levelsHint")) + "</p>" +
      Q.LEVELS.map(function (k) { return F.text("comparison.levels." + k, t("levelQ." + k), null, { rows: 2 }); }).join("") + "</div>" +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s4.findings")) + '</p><p class="j-hint">' + esc(t("s4.findingsHint")) + "</p>" +
      Q.FINDINGS.map(function (k) {
        return '<div class="j-cap">' + F.check("findings." + k + ".on", t("finding." + k), t("findingNext." + k)) +
          F.showIf("findings." + k + ".on", "true", F.text("findings." + k + ".reason", t("finding.reason"), null, { rows: 2 })) + "</div>";
      }).join("") + "</div>");

    var d = c.decision;
    var s5 = F.stage("s5", t("s5.title"), t("s5.intro"),
      F.choice("decision.choice", t("s5.choice"), t("s5.choiceHint"), opts(Q.DECISIONS, "dec.")) +
      F.text("decision.rationale", t("s5.rationale"), null, { rows: 3 }) +
      F.text("decision.strongestPrior", t("s5.strongestPrior"), null, { rows: 2 }) +
      F.text("decision.unresolved", t("s5.unresolved"), null, { rows: 2 }) +
      F.text("decision.contribution", t("s5.contribution"), t("s5.contributionHint"), { rows: 3 }) +
      F.text("decision.caseAgainst", t("s5.caseAgainst"), t("s5.caseAgainstHint"), { rows: 4 }) +
      F.check("decision.approved", t("s5.approved"), t("s5.approvedHint")) +
      (d.approved && Wk.stale(d, Q.decisionInputs(c)) ? '<p class="rqg-stale">' + esc(t("stale.decision")) + ' <button type="button" class="j-btn j-btn-small" data-act="confirm" data-kind="decision">' + esc(t("stale.confirm")) + "</button></p>" : "") +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s5.transfer")) + '</p><p class="j-hint">' + esc(t("s5.transferHint")) + "</p>" +
      '<div class="j-row"><button type="button" class="j-btn" data-act="preview" data-target="academic-claim-builder">' + esc(t("transfer.to01")) + "</button>" +
      '<button type="button" class="j-btn" data-act="preview" data-target="warrant-continuity">' + esc(t("transfer.to04")) + '</button></div><div id="rqg-preview"></div></div>');

    return '<section class="j-card"><h2>' + esc(t("case.heading")) + "</h2>" + F.text("caseId", t("case.id"), t("case.idHint"), { line: true }) + "</section>" +
      s1 + s2 + s3 + s4 + s5;
  }

  /* ---------- views: timeline and relationships ---------- */

  function viewsHTML(res) {
    var c = data();
    var tl = Q.timeline(c);
    var timeline = tl.dated.length || tl.undated.length
      ? '<ol class="rqg-timeline">' + tl.dated.map(function (s) {
          return '<li><span class="rqg-date">' + esc(s.date) + (s.dateUncertain ? " ?" : "") + "</span>" +
            '<span class="rqg-node">' + esc(srcLabel(s.id)) + ' <span class="j-provenance">' + esc(s.access ? t("access." + s.access) : t("access.unset")) + "</span>" +
            (s.id === tl.earliest ? ' <strong class="rqg-earliest">' + esc(t("tl.earliest")) + "</strong>" : "") + "</span></li>";
        }).join("") + "</ol>" +
        (tl.undated.length ? '<p class="j-hint">' + esc(t("tl.undated")) + ": " + esc(tl.undated.map(function (s) { return srcLabel(s.id); }).join("; ")) + "</p>" : "")
      : '<p class="j-hint">' + esc(t("tl.empty")) + "</p>";
    var rel = c.links.length
      ? '<ul class="rqg-rel">' + c.links.map(function (l, i) {
          var st = res.links[i].result;
          return '<li><details><summary>' + esc(l.from ? srcLabel(l.from) : "?") + ' <span class="rqg-arrow">— ' + esc(l.type ? t("ltype." + l.type) : t("ltype.unset")) + " →</span> " +
            esc(l.to ? srcLabel(l.to) : "?") + " " + chip(st.status === "supported" ? "fact" : "none", t("linkStatus." + st.status)) + "</summary>" +
            '<dl class="rqg-dl"><dt>' + esc(t("link.passage")) + "</dt><dd>" + esc(l.passage || t("report.empty")) + "</dd><dt>" + esc(t("link.reason")) + "</dt><dd>" + esc(l.reason || t("report.empty")) + "</dd>" +
            (l.type === "influence" ? "<dt>" + esc(t("link.trace")) + "</dt><dd>" + esc(l.trace || t("report.empty")) + "</dd>" : "") +
            (l.type === "terminology" ? "<dt>" + esc(t("link.continuity")) + "</dt><dd>" + esc((l.oldTerm || "?") + " / " + (l.newTerm || "?") + " · " + (l.continuity ? t("cont." + l.continuity) : t("report.empty"))) + "</dd>" : "") +
            "</dl>" + (st.reasons.length ? "<ul>" + st.reasons.map(function (r) { return "<li>" + esc(t("chk." + r.id)) + "</li>"; }).join("") + "</ul>" : "") + "</details></li>";
        }).join("") + "</ul>"
      : '<p class="j-hint">' + esc(t("rel.empty")) + "</p>";
    return '<figure class="rqg-view"><figcaption><strong>' + esc(t("tl.heading")) + '</strong> <span class="j-hint">' + esc(t("tl.caption")) + "</span></figcaption>" + timeline + "</figure>" +
      '<figure class="rqg-view"><figcaption><strong>' + esc(t("rel.heading")) + '</strong> <span class="j-hint">' + esc(t("rel.caption")) + "</span></figcaption>" + rel + "</figure>";
  }

  /* ---------- live panel and side ---------- */

  function panelHTML(res) {
    var nov = res.novelty;
    return '<h2 id="live-h">' + esc(t("panel.heading")) + "</h2>" +
      '<p class="j-label">' + esc(t("panel.coverage")) + "</p><p>" + chip(nov === "coverage" ? "warn" : "fact", t("novelty." + nov)) + "</p>" +
      '<p class="j-hint">' + esc(t("panel.coverageCounts", { sources: res.coverage.sources, inspected: res.coverage.inspected, searches: res.coverage.searches })) + "</p>" +
      '<p class="j-label">' + esc(t("panel.decision")) + "</p><p>" + (data().decision.choice ? esc(t("dec." + data().decision.choice)) + " " + prov(data().decision.approved ? "approved" : "notApproved") : esc(t("panel.noDecision"))) + "</p>" +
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
      '<button type="button" class="j-btn rqg-danger" data-act="clear">' + esc(t("rec.clear")) + '</button></div><p class="j-hint">' + esc(t("rec.clearHint")) + "</p></section>" +
      '<details class="j-card"><summary><h2 class="j-inline">' + esc(t("rec.examples")) + '</h2></summary><p class="j-hint">' + esc(t("rec.examplesHint")) + '</p><ul class="j-examples">' +
      Q.EXAMPLES.map(function (e) { return "<li><span>" + esc(e.title[J.i18n.getLang()] || e.title.en) + '</span> <button type="button" class="j-btn j-btn-small" data-act="example" data-id="' + e.id + '">' + esc(t("rec.loadExample")) + "</button></li>"; }).join("") +
      "</ul></details>";
  }

  /* ---------- report ---------- */

  function reportHTML(res) {
    var c = data();
    var lang = J.i18n.getLang() === "nb" ? "nb-NO" : "en-GB";
    function row(label, v) {
      return '<tr><th scope="row">' + esc(label) + "</th><td>" + (v && String(v).trim() ? esc(v) : '<span class="j-hint">' + esc(t("report.empty")) + "</span>") + "</td></tr>";
    }
    function ans(v) {
      return v ? t("ans." + v) : t("ans.unanswered");
    }
    var q = c.question;
    var qrows = row(t("s1.original"), q.original) + row(t("s1.prompted"), q.prompted) + row(t("s1.whose"), q.whose) + row(t("s1.premise"), q.premise) + row(t("s1.answer"), q.answer) +
      row(t("s1.components"), names(Q.COMPONENTS.filter(function (k) { return q.components[k]; }), "comp.")) + row(t("s1.preferred"), q.preferred) + row(t("s1.abandon"), q.abandon) + row(t("s1.every"), ans(q.everyOutcomeConfirms));
    var revs = c.revisions.map(function (r, i) { return row(t("rev.heading", { n: i + 1 }) + (r.part ? " · " + t("rev.partShort") : ""), r.text + (r.reason ? " — " + t("rev.reason") + ": " + r.reason : "")); }).join("");
    var srcs = c.sources.map(function (s) {
      return "<tr><td>" + esc(srcLabel(s.id)) + "</td><td>" + esc([s.edition, s.discipline, s.identifier, s.locator].filter(Boolean).join(" · ")) + "</td><td>" + esc(s.access ? t("access." + s.access) : t("access.unset")) + "</td><td>" + esc(s.terminology) + "</td><td>" + esc(s.paraphrase) + (s.readings ? " — " + esc(t("src.readings")) + ": " + esc(s.readings) : "") + "</td></tr>";
    }).join("");
    var links = c.links.map(function (l, i) {
      var st = res.links[i].result;
      return "<tr><td>" + esc(linkLabel(l.id)) + "</td><td>" + esc((l.from ? srcLabel(l.from) : "?") + " → " + (l.to ? srcLabel(l.to) : "?")) + "</td><td>" + esc(l.type ? t("ltype." + l.type) : "–") + "</td><td>" + esc(l.passage) + "</td><td>" + esc(l.reason) + "</td><td>" + chip(st.status === "supported" ? "fact" : "none", t("linkStatus." + st.status)) + "</td></tr>";
    }).join("");
    var searches = c.searches.map(function (s, i) {
      return row(t("search.heading", { n: i + 1 }), [s.where, s.date, s.query, s.synonyms && t("search.synonyms") + ": " + s.synonyms, s.languages, s.coverage, s.inclusion, s.blindSpots && t("search.blindSpots") + ": " + s.blindSpots, s.intendedJournal ? t("search.intendedJournal") : ""].filter(Boolean).join(" · "));
    }).join("");
    var positions = c.positions.map(function (p, i) {
      return row(t("pos.heading", { n: i + 1 }) + (p.label ? ": " + p.label : ""), [p.claim, p.plausible && t("pos.plausible") + ": " + p.plausible, p.answered && t("pos.answered") + ": " + p.answered, p.disputed && t("pos.disputed") + ": " + p.disputed, p.kind && t("pos.kind") + ": " + t("dis." + p.kind)].filter(Boolean).join(" — "));
    }).join("");
    var cmp = c.comparison;
    var crows = row(t("s4.closest"), cmp.closest ? srcLabel(cmp.closest) : "") + row(t("s4.own"), cmp.ownTranslated) + row(t("s4.prior"), cmp.priorTranslated) +
      Q.SAME.map(function (k) { return row(t("same." + k), ans(cmp.same[k])); }).join("") + row(t("s4.difference"), cmp.difference) +
      Q.LEVELS.map(function (k) { return row(t("levelQ." + k), cmp.levels[k]); }).join("");
    var frows = Q.FINDINGS.filter(function (k) { return c.findings[k].on; }).map(function (k) { return row(t("finding." + k), c.findings[k].reason); }).join("");
    var d = c.decision;
    var drows = row(t("s5.choice"), d.choice ? t("dec." + d.choice) : "") + row(t("s5.rationale"), d.rationale) + row(t("s5.strongestPrior"), d.strongestPrior) + row(t("s5.unresolved"), d.unresolved) + row(t("s5.contribution"), d.contribution) + row(t("s5.approved"), d.approved ? t("ans.yes") : t("ans.no"));
    function table(body, head) {
      return '<div class="j-scroll"><table class="j-table' + (head ? "" : " j-supplied") + '">' + (head ? "<thead><tr>" + head.map(function (h) { return '<th scope="col">' + esc(h) + "</th>"; }).join("") + "</tr></thead>" : "") + "<tbody>" + body + "</tbody></table></div>";
    }
    return '<article class="j-card j-report" aria-labelledby="rep-h"><p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p>" +
      '<h2 id="rep-h">' + esc(t("report.heading")) + (state.rec.title ? ": " + esc(state.rec.title) : "") + "</h2>" +
      '<p class="j-hint">' + esc(t("report.meta", { caseId: c.caseId, date: new Date(state.rec.modified).toLocaleString(lang), version: VERSION, schema: Q.SCHEMA })) + " · " + esc(t("status.label")) + "</p>" +
      '<p class="j-notice">' + esc(t("notice")) + '</p><p class="j-notice">' + esc(t("disclaimer")) + "</p>" +
      "<h3>" + esc(t("report.legend")) + '</h3><ul class="j-legend">' + ["source", "judgement", "check", "open"].map(function (k) { return "<li>" + prov(k) + " " + esc(t("legend." + k)) + "</li>"; }).join("") + "</ul>" +
      "<h3>" + esc(t("report.question")) + prov("judgement") + "</h3>" + table(qrows + revs) +
      "<h3>" + esc(t("report.sources")) + prov("source") + "</h3>" + (srcs ? table(srcs, [t("report.col.source"), t("report.col.details"), t("src.access"), t("src.terminology"), t("src.paraphrase")]) : "<p>" + esc(t("report.none")) + "</p>") +
      "<h3>" + esc(t("tl.heading")) + " · " + esc(t("rel.heading")) + prov("judgement") + "</h3>" + viewsHTML(res).replace(/<details>/g, "<details open>") +
      (links ? table(links, [t("report.col.link"), t("report.col.between"), t("link.type"), t("link.passage"), t("link.reason"), t("report.col.status")]) : "") +
      "<h3>" + esc(t("report.search")) + prov("source") + "</h3>" + (searches ? table(searches) : "<p>" + esc(t("report.none")) + "</p>") + (c.journalRecent ? "<p>" + esc(t("s3.journalRecent")) + ": " + esc(c.journalRecent) + "</p>" : "") +
      '<p class="j-hint">' + esc(t("s3.limit")) + "</p>" +
      "<h3>" + esc(t("s3.positions")) + prov("judgement") + "</h3>" + (positions ? table(positions) : "<p>" + esc(t("report.none")) + "</p>") +
      "<h3>" + esc(t("s4.title")) + prov("judgement") + "</h3>" + table(crows) +
      "<h3>" + esc(t("s4.findings")) + prov("judgement") + "</h3>" + (frows ? table(frows) : "<p>" + esc(t("report.noFindings")) + "</p>") +
      "<p>" + esc(t("panel.coverage")) + ": " + chip(res.novelty === "coverage" ? "warn" : "fact", t("novelty." + res.novelty)) + " " + prov("check") + "</p>" +
      "<h3>" + esc(t("s5.title")) + prov("judgement") + "</h3>" + table(drows) +
      "<h4>" + esc(t("s5.caseAgainst")) + "</h4><p>" + esc(d.caseAgainst || t("report.empty")) + "</p>" +
      "<h3>" + esc(t("panel.checks")) + prov("check") + "</h3>" + (res.checks.length ? "<ul>" + res.checks.map(function (x) { return "<li>" + esc(checkText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
      "<h3>" + esc(t("panel.open")) + prov("open") + "</h3>" + (res.open.length ? "<ul>" + res.open.map(function (x) { return "<li>" + esc(checkText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
      '<p class="j-notice">' + esc(t("notice")) + "</p></article>";
  }

  function aboutHTML() {
    return '<article class="j-card j-about"><h2>' + esc(t("about.heading")) + "</h2>" +
      ["source", "formulation", "checks", "notdo", "memory", "status"].map(function (k) { return "<h3>" + esc(t("about." + k)) + "</h3><p>" + esc(t("about." + k + "Text")) + "</p>"; }).join("") +
      "<h3>" + esc(t("about.findings")) + '</h3><dl class="j-classlist">' + Q.FINDINGS.map(function (k) { return "<dt>" + esc(t("finding." + k)) + "</dt><dd>" + esc(t("findingNext." + k)) + "</dd>"; }).join("") + "</dl>" +
      "<p>" + esc(t("about.docs")) + "</p></article>";
  }

  /* ---------- rendering and events ---------- */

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
  /* While the form is being replaced, a focused field can fire a late "change" event carrying its old value.
     Such events must not write into the record now being shown. */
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
    var res = Q.check(data());
    renderChrome();
    if (state.tab === "assess") {
      document.getElementById("j-side").innerHTML = sideHTML();
      document.getElementById("j-form").innerHTML = formHTML(res);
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
    var res = Q.check(data());
    document.getElementById("j-live").innerHTML = panelHTML(res);
    var v = document.getElementById("rqg-views");
    if (v) v.innerHTML = viewsHTML(res);
    F.refreshVisibility(document.getElementById("j-form"));
  }

  /* Editing a judgement field records the inputs it was made on. */
  function stampFor(path) {
    var c = data();
    var m = path.match(/^links\.(\d+)\.(type|reason|continuity)$/);
    if (m) Wk.stamp(c.links[Number(m[1])], Q.linkInputs(c.links[Number(m[1])]));
    if (/^comparison\.(same|difference|levels)/.test(path)) Wk.stamp(c.comparison, Q.comparisonInputs(c));
    if (/^decision\.approved$/.test(path) && c.decision.approved) Wk.stamp(c.decision, Q.decisionInputs(c));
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
    stampFor(path);
    markDirty();
    /* Fields that change labels, link status or stale notices need a full re-render; plain text does not. */
    var structural = el.tagName === "SELECT" || el.type === "radio" || el.type === "checkbox" || /^sources\.\d+\.(author|title|date)$/.test(path) || /^links\.\d+\.(passage|trace|oldTerm|newTerm|challenged)$/.test(path);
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
    var makers = { sources: Q.newSource, links: Q.newLink, searches: Q.newSearch, positions: Q.newPosition, revisions: Q.newRevision };
    switch (b.getAttribute("data-act")) {
      case "add":
        c[kind].push(makers[kind](J.record.uid(kind.slice(0, 3))));
        markDirty();
        render();
        break;
      case "del":
        if (root.confirm(t("item.confirmDelete"))) {
          var removed = c[kind].splice(i, 1)[0];
          if (kind === "sources") {
            c.links.forEach(function (l) {
              if (l.from === removed.id) l.from = "";
              if (l.to === removed.id) l.to = "";
            });
            if (c.comparison.closest === removed.id) c.comparison.closest = "";
          }
          markDirty();
          render();
        }
        break;
      case "confirm":
        if (kind === "links") Wk.stamp(c.links[i], Q.linkInputs(c.links[i]));
        if (kind === "comparison") Wk.stamp(c.comparison, Q.comparisonInputs(c));
        if (kind === "decision") Wk.stamp(c.decision, Q.decisionInputs(c));
        markDirty();
        render();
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
        var res = Q.check(c);
        var derived = { note: "Automatic consistency checks. Recomputed on import; not read back.", checks: res.checks.map(function (x) { return x.id; }), coverage: res.novelty };
        J.ui.download("judicium-rqg-" + J.ui.slug(c.caseId || state.rec.title) + ".json", Wk.exportText(state.rec, Q.SCHEMA, derived));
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
        var ex = Q.EXAMPLES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
        var rec = newRecord();
        rec.title = ex.title[J.i18n.getLang()] || ex.title.en;
        rec.data = J.record.clone(ex.data);
        replaceRecord(rec);
        break;
      }
      case "preview": {
        var target = b.getAttribute("data-target");
        var payload = Q.transfer(c, target);
        var txt = JSON.stringify(payload, null, 2);
        document.getElementById("rqg-preview").innerHTML = '<p class="j-label">' + esc(t("transfer.preview")) + '</p><pre class="rqg-pre">' + esc(txt) + "</pre>" +
          (target === "academic-claim-builder" && !c.decision.approved ? '<p class="j-hint">' + esc(t("transfer.notApproved")) + "</p>" : "") +
          (target === "warrant-continuity" ? '<p class="j-hint">' + esc(t("transfer.notReadable04")) + "</p>" : "") +
          '<button type="button" class="j-btn" data-act="send" data-target="' + target + '">' + esc(t("transfer.download")) + "</button>";
        break;
      }
      case "send": {
        var tg = b.getAttribute("data-target");
        J.ui.download("judicium-transfer-08-to-" + tg + ".json", JSON.stringify(Q.transfer(c, tg), null, 2));
        break;
      }
    }
  }

  function onChange(e) {
    if (e.target.id === "j-file") {
      readFile(e.target, function (text) {
        var res = Wk.parse(text, MODULE, Q.validate);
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

  Q.app = { init: init, VERSION: VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
