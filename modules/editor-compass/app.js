/*
 * JUDICIUM · Module 03 · Editor Compass · user interface.
 * One material objection to one sentence. The editor writes every judgement; the software checks consistency.
 * Entries stay in memory until the user saves them. No network requests, no external libraries.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var E = J.edc;
  var Wk = J.workspace;
  var t = J.i18n.t;
  var esc = J.ui.esc;

  var MODULE = E.MODULE;
  var VERSION = "0.1.0";
  var STORE_KEY = "judicium.edc.saved";
  var LANG_KEY = "judicium.lang";

  var state = { rec: null, tab: "assess", dirty: false, pending: null };
  var F = J.form.create(function () { return data(); }, t);

  function data() {
    return state.rec.data;
  }
  function newRecord() {
    return J.record.create(MODULE, VERSION, E.newCase(J.record.uid("case")), "");
  }
  function normalise(rec) {
    var tpl = E.newCase(rec.data && rec.data.caseId ? rec.data.caseId : J.record.uid("case"));
    rec.data = Wk.conform(rec.data, tpl);
    rec.data.uses = rec.data.uses.filter(function (x) { return x && typeof x === "object"; }).map(function (x) {
      return Wk.conform(x, E.newUse(x.id ? String(x.id) : J.record.uid("use")));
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
  function checkText(x) {
    var p = x.params || {};
    var q = {};
    Object.keys(p).forEach(function (k) { q[k] = p[k]; });
    if (p.cap) q.cap = t("cap." + p.cap);
    return t(x.id ? "chk." + x.id : x.key, q);
  }
  function shownTone(v) {
    return v === "evident" ? "ok" : v === "notEvident" ? "warn" : v === "na" ? "none" : "none";
  }

  /* ---------- form ---------- */

  function formHTML() {
    var c = data();
    var pending = state.pending
      ? '<div class="j-dim"><p class="j-dim-name">' + esc(t("transfer.choose")) + '</p><ul class="edc-items">' +
        state.pending.items.map(function (x, i) {
          return "<li><span>" + esc((x.location ? x.location + ": " : "") + (x.passage || x.claim || "–")) + '</span> <button type="button" class="j-btn j-btn-small" data-act="useItem" data-i="' + i + '">' + esc(t("transfer.use")) + "</button></li>";
        }).join("") + "</ul></div>"
      : "";
    var origin = c.origin.from09 ? '<p class="j-hint">' + prov("from09") + " " + esc(t("origin.meta", { caseId: c.origin.caseId || "–" })) + "</p>" : "";

    var s1 = F.stage("s1", t("s1.title"), t("s1.intro"), pending + origin +
      '<div class="edc-grid"><div>' + F.text("manuscript.title", t("s1.manuscript"), null, { line: true }) + "</div><div>" + F.text("manuscript.version", t("s1.version"), null, { line: true }) + "</div></div>" +
      F.text("sentence.text", t("s1.sentence"), t("s1.sentenceHint"), { rows: 2 }) +
      F.text("sentence.location", t("s1.location"), t("s1.locationHint"), { line: true }) +
      F.text("sentence.claim", t("s1.claim"), t("s1.claimHint"), { rows: 2 }) +
      F.text("objection.wording", t("s1.objection"), null, { rows: 3 }) +
      F.text("objection.grounds", t("s1.grounds"), null, { rows: 2 }) +
      F.text("objection.by", t("s1.by"), t("s1.byHint"), { line: true }) +
      F.choice("objection.status", t("s1.status"), t("s1.statusHint"), opts(E.STATUS, "status.")) +
      F.choice("objection.undertakes", t("s1.undertakes"), t("s1.undertakesHint"), opts(E.UNDERTAKES, "und.")) +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s1.warrant")) + '</p><p class="j-hint">' + esc(t("s1.warrantHint")) + "</p>" +
      F.text("warrant.inference", t("w.inference"), null, { rows: 2 }) +
      F.text("warrant.difficulty", t("w.difficulty"), null, { rows: 2 }) +
      F.text("warrant.difference", t("w.difference"), null, { rows: 2 }) + "</div>" +
      F.text("objection.confidential", t("s1.confidential"), t("s1.confidentialHint"), { rows: 2 }));

    var s2 = F.stage("s2", t("s2.title"), t("s2.intro"),
      F.text("stopping.evidence", t("stop.evidence"), t("stop.evidenceHint"), { rows: 2 }) +
      F.text("stopping.narrowing", t("stop.narrowing"), t("stop.narrowingHint"), { rows: 2 }) +
      F.text("stopping.furtherIssue", t("stop.further"), t("stop.furtherHint"), { rows: 2 }));

    var s3 = F.stage("s3", t("s3.title"), t("s3.intro"),
      '<p class="j-notice">' + esc(t("s3.never")) + "</p>" +
      '<div class="edc-caps">' + E.CAPACITIES.map(function (name) {
        var b = "capacities." + name + ".";
        var values = opts(E.SHOWN, "shown.");
        if (name === "revision") values.push(["na", t("shown.na")]);
        return '<div class="j-dim edc-cap" data-cap="' + name + '"><p class="j-dim-name">' + esc(t("cap." + name)) + '</p><p class="j-hint">' + esc(t("capText." + name)) + "</p>" +
          F.choice(b + "shown", t("cap.shown"), null, values) +
          F.text(b + "where", t("cap.where"), t("cap.whereHint"), { line: true }) +
          F.text(b + "note", t("cap.note"), null, { rows: 2 }) +
          (E.CALLS_FOR[name] ? '<p class="j-hint">' + esc(t("calls." + E.CALLS_FOR[name])) + "</p>" : "") + "</div>";
      }).join("") + "</div>");

    var s4 = F.stage("s4", t("s4.title"), t("s4.intro"),
      c.uses.map(function (u, i) {
        var b = "uses." + i + ".";
        return '<div class="j-dim"><p class="j-dim-name">' + esc(t("use.heading", { n: i + 1 })) + "</p>" +
          F.text(b + "location", t("use.location"), t("use.locationHint"), { line: true }) +
          F.text(b + "wording", t("use.wording"), null, { rows: 2 }) +
          F.yesNo(b + "depends", t("use.depends")) +
          F.showIf(b + "depends", "yes", F.choice(b + "state", t("use.state"), null, opts(E.USE_STATE, "ustate."))) +
          '<button type="button" class="j-btn j-btn-small" data-act="del" data-i="' + i + '">' + esc(t("item.delete")) + "</button></div>";
      }).join("") + '<button type="button" class="j-btn" data-act="add">' + esc(t("add.use")) + "</button>");

    var s5 = F.stage("s5", t("s5.title"), t("s5.intro"),
      F.choice("closure.decision", t("s5.decision"), null, opts(E.CLOSURE, "dec.")) +
      F.showIf("closure.decision", "open", F.text("closure.fact", t("s5.fact"), t("s5.factHint"), { rows: 2 }) + F.yesNo("closure.relyOnProduction", t("s5.production"), t("s5.productionHint"))) +
      F.showIf("closure.decision", "reject", F.yesNo("closure.declined", t("s5.declined"))) +
      F.text("closure.letter", t("s5.letter"), t("s5.letterHint"), { rows: 5 }) +
      F.text("closure.reopened", t("s5.reopened"), t("s5.reopenedHint"), { rows: 2 }));

    var s6 = F.stage("s6", t("s6.title"), t("s6.intro"),
      F.yesNo("attribution.discrepancy", t("s6.discrepancy"), t("s6.discrepancyHint")) +
      F.showIf("attribution.discrepancy", "yes",
        F.text("attribution.personClaim", t("s6.personClaim"), t("s6.personClaimHint"), { rows: 2 }) +
        F.text("attribution.evidence", t("s6.evidence"), null, { rows: 2 }) +
        F.yesNo("attribution.invited", t("s6.invited"))) +
      F.text("attribution.note", t("s6.note"), null, { rows: 2 }) +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("s6.editorial")) + '</p><p class="j-hint">' + esc(t("s6.editorialHint")) + "</p>" +
      F.text("editorial.preparedBy", t("s6.preparedBy"), null, { line: true }) +
      F.text("editorial.aiUse", t("s6.aiUse"), null, { rows: 2 }) + "</div>");

    return '<section class="j-card"><h2>' + esc(t("case.heading")) + "</h2>" + F.text("caseId", t("case.id"), t("case.idHint"), { line: true }) +
      '<div class="j-row"><button type="button" class="j-btn" data-act="transfer">' + esc(t("transfer.import")) + '</button></div><p class="j-hint">' + esc(t("transfer.hint")) + "</p></section>" +
      s1 + s2 + s3 + s4 + s5 + s6;
  }

  /* ---------- live panel and side ---------- */

  function capsHTML() {
    var cap = data().capacities;
    return '<ul class="edc-capsum">' + E.CAPACITIES.map(function (name) {
      var v = cap[name].shown;
      return "<li>" + esc(t("cap." + name)) + " " + chip(shownTone(v), v ? t("shown." + v) : t("shown.unset")) + "</li>";
    }).join("") + "</ul>";
  }
  function panelHTML(res) {
    var c = data();
    return '<h2 id="live-h">' + esc(t("panel.heading")) + "</h2>" +
      '<p class="j-label">' + esc(t("panel.sentence")) + "</p><p>" + (c.sentence.text ? "<q>" + esc(c.sentence.text) + "</q>" : esc(t("report.empty"))) + "</p>" +
      '<p class="j-label">' + esc(t("panel.caps")) + '</p><p class="j-hint">' + esc(t("panel.capsHint")) + "</p>" + capsHTML() +
      '<p class="j-label">' + esc(t("panel.reach")) + "</p><p>" + esc(t("panel.reachText", { n: res.dependent, u: res.unresolved })) + "</p>" +
      '<p class="j-label">' + esc(t("s5.decision")) + "</p><p>" + esc(c.closure.decision ? t("dec." + c.closure.decision) : t("panel.noDecision")) + "</p>" +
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
      '<button type="button" class="j-btn edc-danger" data-act="clear">' + esc(t("rec.clear")) + '</button></div><p class="j-hint">' + esc(t("rec.clearHint")) + "</p></section>" +
      '<details class="j-card"><summary><h2 class="j-inline">' + esc(t("rec.examples")) + '</h2></summary><p class="j-hint">' + esc(t("rec.examplesHint")) + '</p><ul class="j-examples">' +
      E.EXAMPLES.map(function (e) { return "<li><span>" + esc(e.title[uiLang()] || e.title.en) + '</span> <button type="button" class="j-btn j-btn-small" data-act="example" data-id="' + e.id + '">' + esc(t("rec.loadExample")) + "</button></li>"; }).join("") +
      "</ul></details>";
  }

  /* ---------- report ---------- */

  function reportHTML(res) {
    var c = data();
    var lang = uiLang() === "nb" ? "nb-NO" : "en-GB";
    function row(label, v) {
      return '<tr><th scope="row">' + esc(label) + "</th><td>" + (v && String(v).trim() ? esc(v) : '<span class="j-hint">' + esc(t("report.empty")) + "</span>") + "</td></tr>";
    }
    function ans(v) {
      return v ? t("ans." + v) : t("ans.unanswered");
    }
    function table(body, head) {
      return '<div class="j-scroll"><table class="j-table' + (head ? "" : " j-supplied") + '">' + (head ? "<thead><tr>" + head.map(function (h) { return '<th scope="col">' + esc(h) + "</th>"; }).join("") + "</tr></thead>" : "") + "<tbody>" + body + "</tbody></table></div>";
    }
    function list(items) {
      return items.length ? "<ul>" + items.map(function (x) { return "<li>" + esc(checkText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>";
    }
    var o = c.objection;
    var s1 = row(t("s1.manuscript"), [c.manuscript.title, c.manuscript.version].filter(Boolean).join(" · ")) + row(t("s1.sentence"), c.sentence.text) + row(t("s1.location"), c.sentence.location) + row(t("s1.claim"), c.sentence.claim) +
      row(t("s1.objection"), o.wording) + row(t("s1.grounds"), o.grounds) + row(t("s1.by"), o.by) + row(t("s1.status"), o.status ? t("status." + o.status) : "") + row(t("s1.undertakes"), o.undertakes ? t("und." + o.undertakes) : "") +
      row(t("w.inference"), c.warrant.inference) + row(t("w.difficulty"), c.warrant.difficulty) + row(t("w.difference"), c.warrant.difference);
    var s2 = row(t("stop.evidence"), c.stopping.evidence) + row(t("stop.narrowing"), c.stopping.narrowing) + row(t("stop.further"), c.stopping.furtherIssue);
    var caps = E.CAPACITIES.map(function (name) {
      var x = c.capacities[name];
      return '<tr><th scope="row">' + esc(t("cap." + name)) + "</th><td>" + chip(shownTone(x.shown), x.shown ? t("shown." + x.shown) : t("shown.unset")) + "</td><td>" + esc(x.where) + "</td><td>" + esc(x.note) + "</td></tr>";
    }).join("");
    var uses = c.uses.filter(function (u) { return u.location.trim() || u.wording.trim(); }).map(function (u) {
      return "<tr><td>" + esc(u.location) + "</td><td>" + esc(u.wording) + "</td><td>" + esc(ans(u.depends)) + "</td><td>" + esc(u.depends === "yes" && u.state ? t("ustate." + u.state) : "–") + "</td></tr>";
    }).join("");
    var k = c.closure;
    var s5 = row(t("s5.decision"), k.decision ? t("dec." + k.decision) : "") + (k.decision === "open" ? row(t("s5.fact"), k.fact) + row(t("s5.production"), ans(k.relyOnProduction)) : "") +
      (k.decision === "reject" ? row(t("s5.declined"), ans(k.declined)) : "") + row(t("s5.letter"), k.letter) + row(t("s5.reopened"), k.reopened);
    var a = c.attribution;
    var s6 = row(t("s6.discrepancy"), ans(a.discrepancy)) + (a.discrepancy === "yes" ? row(t("s6.personClaim"), a.personClaim) + row(t("s6.evidence"), a.evidence) + row(t("s6.invited"), ans(a.invited)) : "") + row(t("s6.note"), a.note) +
      row(t("s6.preparedBy"), c.editorial.preparedBy) + row(t("s6.aiUse"), c.editorial.aiUse);
    return '<article class="j-card j-report" aria-labelledby="rep-h"><p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p>" +
      '<h2 id="rep-h">' + esc(t("report.heading")) + (state.rec.title ? ": " + esc(state.rec.title) : "") + "</h2>" +
      '<p class="j-hint">' + esc(t("report.meta", { caseId: c.caseId, date: new Date(state.rec.modified).toLocaleString(lang), version: VERSION, schema: E.SCHEMA })) + " · " + esc(t("status.label")) + "</p>" +
      '<p class="j-notice">' + esc(t("notice")) + '</p><p class="j-notice">' + esc(t("disclaimer")) + "</p>" +
      '<p class="j-notice">' + esc(t("report.confidential")) + "</p>" +
      "<h3>" + esc(t("report.legend")) + '</h3><ul class="j-legend">' + ["entry", "check", "open"].map(function (x) { return "<li>" + prov(x) + " " + esc(t("legend." + x)) + "</li>"; }).join("") + "</ul>" +
      "<h3>" + esc(t("s1.title")) + prov("entry") + "</h3>" + table(s1) +
      (o.confidential ? "<h4>" + esc(t("s1.confidential")) + "</h4><p>" + esc(o.confidential) + "</p>" : "") +
      "<h3>" + esc(t("s2.title")) + prov("entry") + "</h3>" + table(s2) +
      "<h3>" + esc(t("s3.title")) + prov("entry") + '</h3><p class="j-hint">' + esc(t("s3.never")) + "</p>" + table(caps, [t("report.col.cap"), t("cap.shown"), t("cap.where"), t("cap.note")]) +
      "<h3>" + esc(t("s4.title")) + prov("entry") + "</h3>" + (uses ? table(uses, [t("use.location"), t("use.wording"), t("use.depends"), t("use.state")]) : "<p>" + esc(t("report.none")) + "</p>") +
      "<p>" + esc(t("panel.reachText", { n: res.dependent, u: res.unresolved })) + " " + prov("check") + "</p>" +
      "<h3>" + esc(t("s5.title")) + prov("entry") + "</h3>" + table(s5) +
      "<h3>" + esc(t("s6.title")) + prov("entry") + '</h3><p class="j-hint">' + esc(t("s6.intro")) + "</p>" + table(s6) +
      "<h3>" + esc(t("panel.checks")) + prov("check") + "</h3>" + list(res.checks) +
      "<h3>" + esc(t("panel.open")) + prov("open") + "</h3>" + list(res.open) +
      '<p class="j-notice">' + esc(t("notice")) + "</p></article>";
  }

  function aboutHTML() {
    return '<article class="j-card j-about"><h2>' + esc(t("about.heading")) + "</h2>" +
      ["source", "capacities", "checks", "notdo", "memory", "status"].map(function (k) { return "<h3>" + esc(t("about." + k)) + "</h3><p>" + esc(t("about." + k + "Text")) + "</p>" + (k === "source" ? "<p>" + esc(t("about.reference")) + "</p>" : ""); }).join("") +
      "<h3>" + esc(t("about.letter")) + '</h3><p class="j-hint">' + esc(t("about.letterIntro")) + '</p><blockquote class="edc-quote">' + esc(t("about.letterText")) + "</blockquote>" +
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
    var res = E.check(data());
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
    document.getElementById("j-live").innerHTML = panelHTML(E.check(data()));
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
    var structural = el.type === "radio" || el.type === "checkbox";
    refresh(structural && e.type === "change");
  }

  function replaceRecord(rec) {
    state.rec = normalise(rec);
    state.dirty = false;
    state.pending = null;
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
    var i = Number(b.getAttribute("data-i"));
    switch (b.getAttribute("data-act")) {
      case "add":
        c.uses.push(E.newUse(J.record.uid("use")));
        markDirty();
        render();
        break;
      case "del":
        if (root.confirm(t("item.confirmDelete"))) {
          c.uses.splice(i, 1);
          markDirty();
          render();
        }
        break;
      case "transfer":
        fileMode = "transfer";
        document.getElementById("j-file").click();
        break;
      case "useItem": {
        var p = state.pending;
        if (!p) break;
        if ((c.sentence.text || c.objection.wording) && !root.confirm(t("transfer.confirmReplace"))) break;
        E.applyItem(c, p.caseId, p.items[i]);
        state.pending = null;
        markDirty();
        render();
        J.ui.announce(t("transfer.done"));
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
        var res = E.check(c);
        var derived = { note: "Automatic consistency checks. Recomputed on import; not read back.", checks: res.checks.map(function (x) { return x.id; }) };
        J.ui.download("judicium-edc-" + J.ui.slug(c.caseId || state.rec.title) + ".json", Wk.exportText(state.rec, E.SCHEMA, derived));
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
        var ex = E.EXAMPLES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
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
          var tr = E.readTransfer(obj);
          if (tr.error) return root.alert(t(tr.error));
          if (!tr.items.length) return root.alert(t("transfer.empty"));
          state.pending = tr;
          render();
          J.ui.announce(t("transfer.read", { n: tr.items.length }));
          return;
        }
        var res = Wk.parse(text, MODULE, E.validate);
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

  E.app = { init: init, VERSION: VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
