/*
 * JUDICIUM · Module 05 · Institutional Answerability Audit · user interface.
 * Plain browser JavaScript. No network requests, no external libraries.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var A = J.iaa;
  var t = J.i18n.t;
  var esc = J.ui.esc;

  var MODULE = "answerability-audit";
  var VERSION = "0.1.0";
  var STORE_KEY = "judicium.iaa.current";
  var LANG_KEY = "judicium.lang";

  var state = { rec: null, cur: 0, tab: "assess" };
  var F = J.form.create(function () {
    return current();
  }, t);

  /* ---------- helpers ---------- */

  function items() {
    return state.rec.data.audits;
  }
  function current() {
    return items()[state.cur];
  }
  function nameOf(a, i) {
    return a.title && a.title.trim() ? a.title : t("item.untitled", { n: i + 1 });
  }
  var TONE_A = { supported: "ok", noBearer: "warn", partial: "warn", nonConstitution: "bad", insufficient: "none" };
  var TONE_B = { notAssessed: "none", deferred: "none", noConcern: "ok", possible: "warn", insufficient: "none" };
  function chipA(c) {
    return '<span class="j-class" data-tone="' + TONE_A[c] + '">' + esc(t("classA." + c)) + "</span>";
  }
  function chipB(c) {
    return '<span class="j-class" data-tone="' + TONE_B[c] + '">' + esc(t("classB." + c)) + "</span>";
  }
  function prov(kind) {
    return '<span class="j-provenance">' + esc(t("report.prov." + kind)) + "</span>";
  }
  function names(arr, prefix) {
    return arr.length
      ? arr
          .map(function (k) {
            return t(prefix + k);
          })
          .join(", ")
      : "–";
  }
  function ruleText(r) {
    var p = r.params || {};
    var q = {};
    if (p.items) {
      var prefix = r.id === "PX" ? "proxy." : r.id === "B4" ? "route." : "cond.";
      q.items = names(p.items, prefix);
    }
    if (p.displaced) q.displaced = names(p.displaced, "cond.");
    if (p.impaired) q.impaired = names(p.impaired, "cond.");
    return t("rule." + r.id, q);
  }
  function itemText(o) {
    var p = o.params || {};
    var q = {};
    if (p.condition) q.condition = t("cond." + p.condition);
    if (p.route) q.route = t("route." + p.route);
    return t(o.key, q);
  }
  function classifyAll() {
    return A.classifyAll(items());
  }
  function save() {
    J.record.touch(state.rec);
    J.record.store.save(STORE_KEY, state.rec);
  }
  function newRecord(title) {
    return J.record.create(MODULE, VERSION, { audits: [A.newAudit(J.record.uid("aud"))] }, title || "");
  }
  function normalise(a) {
    var blank = A.newAudit(a.id || J.record.uid("aud"));
    (function fill(target, src) {
      Object.keys(src).forEach(function (k) {
        if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k])) {
          if (!target[k] || typeof target[k] !== "object") target[k] = {};
          fill(target[k], src[k]);
        } else if (target[k] === undefined) {
          target[k] = src[k];
        }
      });
    })(a, blank);
    return a;
  }
  function normaliseRecord(rec) {
    if (!rec.data || !Array.isArray(rec.data.audits) || !rec.data.audits.length) rec.data = { audits: [A.newAudit(J.record.uid("aud"))] };
    rec.data.audits.forEach(normalise);
    return rec;
  }

  /* ---------- form ---------- */

  function formHTML() {
    var a = current();
    var i = state.cur;
    var source = a.source
      ? '<p class="j-linked"><strong>' + esc(t("item.source")) + ":</strong> " +
        esc(t("item.sourceText", {
          wte: a.source.wteTitle,
          record: a.source.recordTitle || "–",
          classification: a.source.classification && J.i18n.has("wccClass." + a.source.classification) ? "“" + t("wccClass." + a.source.classification) + "”" : a.source.classification ? "“" + a.source.classification + "”" : t("item.sourceNone"),
        })) + "</p>"
      : "";

    var head =
      '<section class="j-card" aria-labelledby="item-head">' +
      '<h2 id="item-head" tabindex="-1">' + esc(nameOf(a, i)) + "</h2>" +
      F.text("title", t("item.titleLabel"), null, { line: true }) + source + "</section>";

    var s1 = F.stage("s1", t("s1.title"), t("s1.intro"),
      F.text("domain.decisionClass", t("s1.decisionClass"), t("s1.decisionClassHint"), { rows: 2 }) +
      F.text("domain.institution", t("s1.institution"), null, { rows: 2 }) +
      F.text("domain.systemRole", t("s1.systemRole"), t("s1.systemRoleHint"), { rows: 2 }) +
      F.text("domain.affected", t("s1.affected"), null, { rows: 2 }) +
      F.text("domain.bearer", t("s1.bearer"), t("s1.bearerHint"), { line: true }));

    var statuses = A.STATUSES.map(function (s) { return [s, t("status." + s)]; });
    var s2 = F.stage("s2", t("s2.title"), t("s2.intro"),
      '<p class="j-hint">' + esc(t("s2.statusHint")) + "</p>" +
      A.CONDITIONS.map(function (k) {
        return (
          '<div class="j-dim"><p class="j-dim-name">' + esc(t("cond." + k)) + "</p>" +
          '<p class="j-dim-q">' + esc(t("cond." + k + "Q")) + "</p>" +
          '<p class="j-hint"><span class="j-sign">' + esc(t("s2.signLabel")) + "</span> " + esc(t("cond." + k + "Sign")) + "</p>" +
          F.choice("conditions." + k + ".status", t("s2.status"), null, statuses) +
          F.text("conditions." + k + ".note", t("note.label"), null, { line: true }) +
          "</div>"
        );
      }).join(""));

    var s3 = F.stage("s3", t("s3.title"), t("s3.intro"),
      F.yesNo("threshold.site", t("s3.site")) +
      F.text("threshold.siteName", t("s3.siteName"), null, { line: true }) +
      F.yesNo("threshold.reconstruct", t("s3.reconstruct"), t("s3.reconstructHint")) +
      F.text("threshold.note", t("note.label"), null, { rows: 2 }));

    var s4 = F.stage("s4", t("s4.title"), t("s4.intro"),
      "<fieldset><legend class=\"j-visually-hidden\">" + esc(t("s4.title")) + "</legend>" +
      A.PROXIES.map(function (k) { return F.check("proxies." + k, t("proxy." + k)); }).join("") + "</fieldset>" +
      F.text("proxyNote", t("note.label"), null, { rows: 2 }));

    var s5 = F.stage("s5", t("s5.title"), t("s5.intro"),
      F.yesNo("reach.assess", t("s5.assess")) +
      F.showIf("reach.assess", "yes",
        F.text("reach.determination", t("s5.determination"), null) +
        F.yesNo("reach.decomposable", t("s5.decomposable"), t("s5.decomposableHint")) +
        '<p class="j-label">' + esc(t("s5.routes")) + '</p><p class="j-hint">' + esc(t("s5.routesHint")) + "</p>" +
        A.REACH_ROUTES.map(function (k) { return '<div class="j-cap">' + F.yesNo("reach.routes." + k, t("route." + k)) + "</div>"; }).join("") +
        F.text("reach.note", t("note.label"), null, { rows: 2 }) +
        '<p class="j-intro">' + esc(t("s5.trackRecordNote")) + "</p>" +
        F.yesNo("reach.reliance", t("s5.reliance"), t("s5.relianceHint")) +
        F.text("reach.relianceNote", t("note.label"), null, { rows: 2 })));

    var actions = items().length > 1 ? '<div class="j-row j-no-print"><button type="button" class="j-btn" data-act="delete">' + esc(t("item.delete")) + "</button></div>" : "";
    return head + s1 + s2 + s3 + s4 + s5 + actions;
  }

  /* ---------- live panel, side ---------- */

  function routeBlock(r, which) {
    var rules = r.rules.map(function (x) { return "<li>" + esc(ruleText(x)) + "</li>"; }).join("");
    var notes = r.notes.map(function (x) { return "<li>" + esc(itemText(x)) + "</li>"; }).join("");
    var chip = which === "A" ? chipA(r.result) : chipB(r.result);
    var desc = t((which === "A" ? "classADesc." : "classBDesc.") + r.result);
    return (
      '<div class="j-route"><h3>' + esc(t("dim.route" + which)) + '</h3><p class="j-hint">' + esc(t("dim.route" + which + "Short")) + " · " + esc(t("dim.modal" + which)) + "</p>" +
      '<p class="j-big">' + chip + '</p><p class="j-hint">' + esc(desc) + "</p>" +
      "<details" + (which === "A" ? " open" : "") + "><summary>" + esc(t("panel.why")) + "</summary><ul>" + rules + notes + "</ul></details></div>"
    );
  }

  function responseKey(r) {
    if (r.routeA.result === "nonConstitution") return "resp.nonConstitution";
    if (r.routeA.result === "partial") return "resp.partial";
    if (r.routeB.result === "possible") return "resp.possible";
    if (r.routeA.result === "supported") return "resp.supported";
    return null;
  }

  function panelHTML(all) {
    var a = current();
    var r = all[a.id];
    var out = r.routeA.outstanding.concat(r.routeB.outstanding).map(function (x) { return "<li>" + esc(itemText(x)) + "</li>"; }).join("");
    var count = r.routeA.outstanding.length + r.routeB.outstanding.length;
    var resp = responseKey(r);
    return (
      '<h2 id="live-h">' + esc(t("panel.heading")) + ' <span class="j-hint">' + esc(t("panel.for", { name: nameOf(a, state.cur) })) + "</span></h2>" +
      routeBlock(r.routeA, "A") + routeBlock(r.routeB, "B") +
      (resp ? "<details><summary>" + esc(t("resp.heading")) + "</summary><p>" + esc(t(resp)) + "</p></details>" : "") +
      "<details><summary>" + esc(t("panel.open")) + " (" + count + ")</summary>" + (out ? "<ul>" + out + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") + "</details>"
    );
  }

  function listHTML(all) {
    return items()
      .map(function (a, i) {
        var r = all[a.id];
        return (
          '<li><button type="button" class="j-wte-btn" data-act="select" data-i="' + i + '"' + (i === state.cur ? ' aria-current="true"' : "") + ">" +
          '<span class="j-wte-name">' + esc(i + 1 + ". " + nameOf(a, i)) + "</span>" + chipA(r.routeA.result) + (r.routeB.result !== "notAssessed" ? chipB(r.routeB.result) : "") + "</button></li>"
        );
      })
      .join("");
  }

  function versionsHTML() {
    var v = state.rec.versions;
    if (!v.length) return '<p class="j-hint">' + esc(t("rec.noVersions")) + "</p>";
    var lang = J.i18n.getLang() === "nb" ? "nb-NO" : "en-GB";
    return (
      '<ol class="j-versions">' +
      v.map(function (x, i) {
        return "<li><span>" + esc(new Date(x.at).toLocaleString(lang)) + (x.note ? " · " + esc(x.note) : "") + '</span> <button type="button" class="j-btn j-btn-small" data-act="restore" data-i="' + i + '">' + esc(t("rec.restore")) + "</button></li>";
      }).reverse().join("") +
      "</ol>"
    );
  }

  function sideHTML(all) {
    return (
      '<section class="j-card" aria-labelledby="rec-h"><h2 id="rec-h">' + esc(t("rec.heading")) + "</h2>" +
      '<label for="f-rec-title">' + esc(t("rec.title")) + "</label>" +
      '<input type="text" id="f-rec-title" data-rec="title" value="' + esc(state.rec.title) + '" placeholder="' + esc(t("rec.titlePlaceholder")) + '">' +
      '<div class="j-row">' +
      '<button type="button" class="j-btn" data-act="new">' + esc(t("rec.new")) + "</button>" +
      '<button type="button" class="j-btn" data-act="import">' + esc(t("rec.import")) + "</button>" +
      '<button type="button" class="j-btn" data-act="export">' + esc(t("rec.export")) + "</button>" +
      '<button type="button" class="j-btn" data-act="print">' + esc(t("rec.print")) + "</button>" +
      "</div>" +
      '<button type="button" class="j-btn" data-act="import-wcc">' + esc(t("rec.importWcc")) + '</button><p class="j-hint">' + esc(t("rec.importWccHint")) + "</p>" +
      '<p class="j-hint">' + esc(t("rec.autosave")) + "</p></section>" +
      '<section class="j-card" aria-labelledby="items-h"><h2 id="items-h">' + esc(t("item.heading")) + "</h2>" +
      '<p class="j-hint">' + esc(t("item.explain")) + "</p>" +
      '<ol class="j-wtes" id="j-items">' + listHTML(all) + "</ol>" +
      '<button type="button" class="j-btn" data-act="add">' + esc(t("item.add")) + "</button></section>" +
      '<section class="j-card" aria-labelledby="ver-h"><h2 id="ver-h">' + esc(t("rec.versions")) + "</h2>" +
      '<button type="button" class="j-btn" data-act="version">' + esc(t("rec.saveVersion")) + "</button>" +
      '<div id="j-versions">' + versionsHTML() + "</div></section>" +
      '<details class="j-card"><summary><h2 class="j-inline">' + esc(t("rec.examples")) + '</h2></summary><p class="j-hint">' + esc(t("rec.examplesHint")) + '</p><ul class="j-examples">' +
      A.EXAMPLES.map(function (e) {
        return "<li><span>" + esc(e.record.title) + '</span> <button type="button" class="j-btn j-btn-small" data-act="example" data-id="' + e.id + '">' + esc(t("rec.loadExample")) + "</button></li>";
      }).join("") +
      "</ul></details>"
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
    row(t("s1.decisionClass"), a.domain.decisionClass);
    row(t("s1.institution"), a.domain.institution);
    row(t("s1.systemRole"), a.domain.systemRole);
    row(t("s1.affected"), a.domain.affected);
    row(t("s1.bearer"), a.domain.bearer);
    A.CONDITIONS.forEach(function (k) {
      var c = a.conditions[k];
      row(t("cond." + k), (c.status ? t("status." + c.status) : t("ans.unanswered")) + (c.note ? " — " + c.note : ""));
    });
    row(t("s3.site"), ans(a.threshold.site) + (a.threshold.siteName ? " — " + a.threshold.siteName : ""));
    row(t("s3.reconstruct"), ans(a.threshold.reconstruct));
    row(t("note.label"), a.threshold.note);
    row(t("s4.title"), A.PROXIES.filter(function (k) { return a.proxies[k]; }).map(function (k) { return t("proxy." + k); }).join("; ") + (a.proxyNote ? " — " + a.proxyNote : ""));
    row(t("s5.assess"), ans(a.reach.assess));
    if (a.reach.assess === "yes") {
      row(t("s5.determination"), a.reach.determination);
      row(t("s5.decomposable"), ans(a.reach.decomposable));
      A.REACH_ROUTES.forEach(function (k) { row(t("route." + k), ans(a.reach.routes[k])); });
      row(t("note.label"), a.reach.note);
      row(t("s5.reliance"), ans(a.reach.reliance) + (a.reach.relianceNote ? " — " + a.reach.relianceNote : ""));
    }
    return rows.join("");
  }

  function reportHTML(all) {
    var lang = J.i18n.getLang() === "nb" ? "nb-NO" : "en-GB";
    var summary = items().map(function (a, i) {
      var r = all[a.id];
      return "<tr><td>" + (i + 1) + "</td><td>" + esc(nameOf(a, i)) + "</td><td>" + chipA(r.routeA.result) + "</td><td>" + chipB(r.routeB.result) + "</td></tr>";
    }).join("");
    var details = items().map(function (a, i) {
      var r = all[a.id];
      var resp = responseKey(r);
      var out = r.routeA.outstanding.concat(r.routeB.outstanding);
      function reasons(route) {
        return route.rules.map(function (x) { return "<li>" + esc(ruleText(x)) + "</li>"; }).join("") + route.notes.map(function (x) { return "<li>" + esc(itemText(x)) + "</li>"; }).join("");
      }
      var source = a.source ? '<p class="j-hint">' + esc(t("item.source")) + ": " + esc(a.source.wteTitle) + (a.source.recordTitle ? " (" + esc(a.source.recordTitle) + ")" : "") + "</p>" : "";
      return (
        '<section class="j-report-wte"><h3>' + esc(t("report.item", { n: i + 1, name: nameOf(a, i) })) + "</h3>" + source +
        "<h4>" + esc(t("dim.routeA")) + prov("software") + '</h4><p class="j-hint">' + esc(t("dim.modalA")) + "</p><p>" + chipA(r.routeA.result) + " " + esc(t("classADesc." + r.routeA.result)) + "</p><ul>" + reasons(r.routeA) + "</ul>" +
        "<h4>" + esc(t("dim.routeB")) + prov("software") + '</h4><p class="j-hint">' + esc(t("dim.modalB")) + "</p><p>" + chipB(r.routeB.result) + " " + esc(t("classBDesc." + r.routeB.result)) + "</p><ul>" + reasons(r.routeB) + "</ul>" +
        (resp ? "<h4>" + esc(t("resp.heading")) + prov("software") + "</h4><p>" + esc(t(resp)) + "</p>" : "") +
        "<h4>" + esc(t("report.outstanding")) + prov("open") + "</h4>" +
        (out.length ? "<ul>" + out.map(function (x) { return "<li>" + esc(itemText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
        "<h4>" + esc(t("report.supplied")) + prov("user") + '</h4><table class="j-table j-supplied"><tbody>' + suppliedRows(a) + "</tbody></table></section>"
      );
    }).join("");
    var versions = state.rec.versions.length
      ? "<ol>" + state.rec.versions.map(function (v) { return "<li>" + esc(new Date(v.at).toLocaleString(lang)) + (v.note ? " · " + esc(v.note) : "") + "</li>"; }).join("") + "</ol>"
      : "<p>" + esc(t("rec.noVersions")) + "</p>";
    return (
      '<article class="j-card j-report" aria-labelledby="rep-h">' +
      '<p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p>" +
      '<h2 id="rep-h">' + esc(t("report.heading")) + (state.rec.title ? ": " + esc(state.rec.title) : "") + "</h2>" +
      '<p class="j-hint">' + esc(t("report.generated", { date: new Date().toLocaleString(lang), app: t("app.title"), version: VERSION })) + " · " + esc(t("status.prototype")) + "</p>" +
      '<p class="j-notice">' + esc(t("disclaimer")) + "</p>" +
      '<blockquote class="j-principle"><p>' + esc(t("question.text")) + "</p><footer>" + esc(t("question.label")) + "</footer></blockquote>" +
      "<p>" + esc(t("routes.intro")) + "</p>" +
      "<h3>" + esc(t("report.legend")) + '</h3><ul class="j-legend"><li>' + prov("user") + " " + esc(t("report.legendUser")) + "</li><li>" + prov("software") + " " + esc(t("report.legendSoftware")) + "</li><li>" + prov("open") + " " + esc(t("report.legendOpen")) + "</li></ul>" +
      "<h3>" + esc(t("report.summary")) + prov("software") + '</h3><div class="j-scroll"><table class="j-table"><thead><tr><th scope="col">' + esc(t("report.col.n")) + '</th><th scope="col">' + esc(t("report.col.item")) + '</th><th scope="col">' + esc(t("report.col.routeA")) + '</th><th scope="col">' + esc(t("report.col.routeB")) + "</th></tr></thead><tbody>" + summary + "</tbody></table></div>" +
      details +
      "<h3>" + esc(t("report.versions")) + "</h3>" + versions +
      "<h3>" + esc(t("report.source")) + "</h3><p>" + esc(t("report.citation")) + "</p><p>" + esc(t("report.catNote")) + "</p>" +
      "</article>"
    );
  }

  function aboutHTML() {
    return (
      '<article class="j-card j-about" aria-labelledby="about-h"><h2 id="about-h">' + esc(t("about.heading")) + "</h2>" +
      "<h3>" + esc(t("about.source")) + "</h3><p>" + esc(t("report.citation")) + "</p><p>" + esc(t("report.catNote")) + "</p>" +
      '<blockquote class="j-principle"><p>' + esc(t("question.text")) + "</p><footer>" + esc(t("question.label")) + "</footer></blockquote>" +
      "<h3>" + esc(t("about.unit")) + "</h3><p>" + esc(t("about.unitText")) + "</p>" +
      "<h3>" + esc(t("about.routes")) + "</h3><p>" + esc(t("about.routesTable")) + "</p>" +
      "<h3>" + esc(t("about.classes")) + '</h3><h4>' + esc(t("dim.routeA")) + '</h4><dl class="j-classlist">' +
      A.ROUTE_A.map(function (c) { return "<dt>" + chipA(c) + "</dt><dd>" + esc(t("classADesc." + c)) + "</dd>"; }).join("") +
      "</dl><h4>" + esc(t("dim.routeB")) + '</h4><dl class="j-classlist">' +
      A.ROUTE_B.map(function (c) { return "<dt>" + chipB(c) + "</dt><dd>" + esc(t("classBDesc." + c)) + "</dd>"; }).join("") +
      "</dl>" +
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
      document.getElementById("j-form").innerHTML = formHTML();
      document.getElementById("j-live").innerHTML = panelHTML(all);
    } else if (state.tab === "report") {
      document.getElementById("panel-report").innerHTML = reportHTML(all);
    } else {
      document.getElementById("panel-about").innerHTML = aboutHTML();
    }
  }

  function refresh() {
    var all = classifyAll();
    document.getElementById("j-live").innerHTML = panelHTML(all);
    document.getElementById("j-items").innerHTML = listHTML(all);
    var h = document.getElementById("item-head");
    if (h) h.textContent = nameOf(current(), state.cur);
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
        items().push(A.newAudit(J.record.uid("aud")));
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
      case "new":
        if (root.confirm(t("rec.confirmReplace"))) replaceRecord(newRecord());
        break;
      case "example": {
        if (!root.confirm(t("rec.confirmReplace"))) break;
        var ex = A.EXAMPLES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
        var rec = newRecord(ex.record.title);
        rec.data.audits = J.record.clone(ex.record.audits);
        replaceRecord(rec);
        break;
      }
      case "export": {
        var all = classifyAll();
        var derived = { note: "Generated by the software. Recomputed on import; not read back.", classifications: {} };
        items().forEach(function (a) {
          var r = all[a.id];
          derived.classifications[a.id] = {
            routeA: r.routeA.result, routeB: r.routeB.result,
            rulesA: r.routeA.rules.map(function (q) { return q.id; }), rulesB: r.routeB.rules.map(function (q) { return q.id; }),
          };
        });
        J.ui.download("judicium-iaa-" + J.ui.slug(state.rec.title) + ".json", J.record.serialise(state.rec, derived));
        break;
      }
      case "import":
        document.getElementById("j-file").click();
        break;
      case "import-wcc":
        document.getElementById("j-file-wcc").click();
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
    if (e.target.id === "j-file") {
      readFile(e.target, function (text) {
        var res = J.record.parse(text, MODULE);
        if (!res.ok) return root.alert(t(res.error));
        if (!root.confirm(t("rec.confirmReplace"))) return;
        replaceRecord(res.record);
        J.ui.announce(t("rec.imported"));
      });
    } else if (e.target.id === "j-file-wcc") {
      readFile(e.target, function (text) {
        var res = J.record.parse(text, "warrant-continuity");
        if (!res.ok) return root.alert(t(res.error === "import.otherModule" ? "import.notWcc" : res.error));
        var made = A.fromWarrantRecord(res.record, function () { return J.record.uid("aud"); });
        if (!made.length) return root.alert(t("import.notWcc"));
        // Replace a single empty audit; otherwise append.
        var only = items().length === 1 && !current().domain.decisionClass && !current().title;
        state.rec.data.audits = only ? made : items().concat(made);
        state.cur = only ? 0 : items().length - made.length;
        save();
        render();
        J.ui.announce(t("rec.importedWcc", { n: made.length }));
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

  A.app = { init: init, VERSION: VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
