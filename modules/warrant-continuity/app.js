/*
 * JUDICIUM · Module 04 · Warrant Continuity Checker · user interface.
 * Plain browser JavaScript. No network requests, no external libraries.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var W = J.wcc;
  var t = J.i18n.t;
  var esc = J.ui.esc;

  var MODULE = "warrant-continuity";
  var VERSION = "0.1.0";
  var STORE_KEY = "judicium.wcc.current";
  var LANG_KEY = "judicium.lang";

  var state = { rec: null, cur: 0, tab: "assess", gapKey: "" };

  /* ---------- helpers ---------- */

  function wtes() {
    return state.rec.data.wtes;
  }
  function current() {
    return wtes()[state.cur];
  }
  function nameOf(w, i) {
    return w.title && w.title.trim() ? w.title : t("wte.untitled", { n: i + 1 });
  }
  function gapLabel(g) {
    return J.i18n.has("gap." + g) ? t("gap." + g) : t("dim." + g);
  }
  function tone(c) {
    return { maintained: "ok", extended: "ok", narrowed: "ok", uncertainty: "warn", required: "warn", unsupported: "bad", indeterminate: "none" }[c];
  }
  function chip(c) {
    return '<span class="j-class" data-tone="' + tone(c) + '">' + esc(t("class." + c)) + "</span>";
  }
  function prov(kind) {
    return '<span class="j-provenance">' + esc(t("report.prov." + kind)) + "</span>";
  }
  function list(arr, fn) {
    return arr.map(fn).join(", ");
  }

  function ruleText(r) {
    var p = r.params || {};
    var q = {};
    if (p.fields) q.fields = list(p.fields, function (f) { return t("field." + f); });
    if (p.items) q.items = list(p.items, gapLabel);
    if (p.gaps) q.gaps = list(p.gaps, gapLabel);
    if (p.predecessor) q.predecessor = p.predecessor;
    if (p.predClass) q.predClass = "“" + t("class." + p.predClass) + "”";
    return t("rule." + r.id, q);
  }
  function itemText(o) {
    var p = o.params || {};
    var q = {};
    if (p.field) q.field = t("field." + p.field);
    if (p.item) q.item = gapLabel(p.item);
    if (p.gap) q.gap = gapLabel(p.gap);
    if (p.capacity) q.capacity = t("cap." + p.capacity);
    if (p.pathway) q.pathway = t("path." + p.pathway);
    return t(o.key, q);
  }
  function respText(r) {
    if (r.status === "limited") return t("resp.limited", { list: list(r.missing, function (k) { return t("cap." + k); }) });
    return t("resp." + r.status);
  }

  function classifyAll() {
    return W.classifyAll(wtes());
  }

  function save() {
    J.record.touch(state.rec);
    J.record.store.save(STORE_KEY, state.rec);
  }

  function newRecord(title) {
    return J.record.create(MODULE, VERSION, { wtes: [W.newWTE(J.record.uid("wte"))] }, title || "");
  }

  /* Bring an imported or stored WTE up to the current shape without losing fields. */
  function normalise(w) {
    var blank = W.newWTE(w.id || J.record.uid("wte"));
    (function fill(target, src) {
      Object.keys(src).forEach(function (k) {
        if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k])) {
          if (!target[k] || typeof target[k] !== "object") target[k] = {};
          fill(target[k], src[k]);
        } else if (target[k] === undefined) {
          target[k] = src[k];
        }
      });
    })(w, blank);
    return w;
  }
  function normaliseRecord(rec) {
    if (!rec.data || !Array.isArray(rec.data.wtes) || !rec.data.wtes.length) rec.data = { wtes: [W.newWTE(J.record.uid("wte"))] };
    rec.data.wtes.forEach(normalise);
    return rec;
  }

  /* ---------- form fields ---------- */

  function text(path, labelKey, hintKey, opts) {
    opts = opts || {};
    var id = "f-" + path.replace(/\./g, "-");
    var v = J.ui.get(current(), path) || "";
    var hint = hintKey ? '<p class="j-hint" id="' + id + '-h">' + esc(t(hintKey)) + "</p>" : "";
    var described = hintKey ? ' aria-describedby="' + id + '-h"' : "";
    var input = opts.line
      ? '<input type="text" id="' + id + '" data-path="' + path + '" value="' + esc(v) + '"' + described + (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : "") + ">"
      : '<textarea id="' + id + '" data-path="' + path + '"' + described + ' rows="' + (opts.rows || 3) + '">' + esc(v) + "</textarea>";
    return '<label for="' + id + '">' + esc(t(labelKey)) + "</label>" + hint + input;
  }

  function choice(path, labelKey, hintKey, values, labelText) {
    values = values || ["yes", "no", "unknown"];
    var name = "r-" + path.replace(/\./g, "-");
    var v = J.ui.get(current(), path) || "";
    var hint = hintKey ? '<p class="j-hint">' + esc(t(hintKey)) + "</p>" : "";
    return (
      '<fieldset class="j-q"><legend class="j-label">' + esc(labelText || t(labelKey)) + "</legend>" + hint + '<div class="j-choice">' +
      values
        .map(function (x) {
          return '<label><input type="radio" name="' + name + '" data-path="' + path + '" value="' + x + '"' + (v === x ? " checked" : "") + "> " + esc(t("ans." + x)) + "</label>";
        })
        .join("") +
      "</div></fieldset>"
    );
  }

  function showIf(path, val, inner) {
    var on = J.ui.get(current(), path) === val;
    return '<div data-show-path="' + path + '" data-show-val="' + val + '"' + (on ? "" : " hidden") + ">" + inner + "</div>";
  }

  function stage(id, titleKey, introKey, body) {
    return (
      '<section class="j-card j-stage" id="' + id + '" aria-labelledby="' + id + '-h">' +
      '<h2 id="' + id + '-h">' + esc(t(titleKey)) + "</h2>" +
      (introKey ? '<p class="j-intro">' + esc(t(introKey)) + "</p>" : "") +
      body +
      "</section>"
    );
  }

  function coverageHTML() {
    var w = current();
    var gaps = W.gaps(w);
    if (!gaps.length) return '<p class="j-hint">' + esc(t("s4.noGaps")) + "</p>";
    return (
      '<p class="j-label">' + esc(t("s4.coverage")) + '</p><p class="j-hint">' + esc(t("s4.coverageHint")) + "</p>" +
      gaps
        .map(function (g) {
          return '<div class="j-cov">' + choice("bridge.coverage." + g, null, null, null, gapLabel(g)) + "</div>";
        })
        .join("")
    );
  }

  function formHTML() {
    var w = current();
    var i = state.cur;
    var others = wtes()
      .map(function (x, k) {
        return k === i ? "" : '<option value="' + esc(x.id) + '"' + (w.from === x.id ? " selected" : "") + ">" + esc((k + 1) + ". " + nameOf(x, k)) + "</option>";
      })
      .join("");

    var head =
      '<section class="j-card" aria-labelledby="wte-head">' +
      '<h2 id="wte-head" tabindex="-1">' + esc(nameOf(w, i)) + "</h2>" +
      text("title", "wte.titleLabel", null, { line: true }) +
      '<label for="f-from">' + esc(t("wte.from")) + '</label><p class="j-hint" id="f-from-h">' + esc(t("wte.fromHint")) + "</p>" +
      '<select id="f-from" data-path="from" aria-describedby="f-from-h"><option value="">' + esc(t("wte.fromNone")) + "</option>" + others + "</select>" +
      "</section>";

    var s1 = stage("s1", "s1.title", "s1.intro",
      text("original.claim", "s1.claim", "s1.claimHint") +
      text("original.evidence", "s1.evidence", "s1.evidenceHint") +
      text("original.conditions", "s1.conditions", "s1.conditionsHint") +
      text("original.limitations", "s1.limitations", null, { rows: 2 }));

    var s2 = stage("s2", "s2.title", "s2.intro",
      text("subsequent.claim", "s2.claim", "s2.claimHint") +
      text("subsequent.decision", "s2.decision", null, { rows: 2 }) +
      text("subsequent.owner", "s2.owner", null, { line: true }) +
      text("subsequent.consequences", "s2.consequences", null, { rows: 2 }) +
      choice("subsequent.recordAsEvidence", "s2.record", "s2.recordHint") +
      text("subsequent.recordNote", "note.label", null, { rows: 2 }));

    var s3 = stage("s3", "s3.title", "s3.intro",
      W.DIMENSIONS.map(function (d) {
        return (
          '<fieldset class="j-dim"><legend><span class="j-dim-name">' + esc(t("dim." + d)) + '</span><span class="j-hint j-dim-hint">' + esc(t("dim." + d + "Hint")) + "</span></legend>" +
          choice("materiality." + d + ".changed", "s3.changed") +
          showIf("materiality." + d + ".changed", "yes", choice("materiality." + d + ".material", "s3.material")) +
          text("materiality." + d + ".note", "note.label", null, { line: true }) +
          "</fieldset>"
        );
      }).join(""));

    var s5 = stage("s5", "s5.title", "s5.intro",
      text("criterion.original", "s5.original", null, { rows: 2 }) +
      choice("criterion.adequate", "s5.adequate", "s5.adequateHint") +
      text("criterion.note", "note.label", null, { rows: 2 }));

    var s4 = stage("s4", "s4.title", "s4.intro",
      '<fieldset><legend class="j-label">' + esc(t("s4.forms")) + "</legend>" +
      W.BRIDGE_FORMS.map(function (f) {
        var checked = w.bridge.forms[f] ? " checked" : "";
        var hint = f === "reapproval" ? ' <span class="j-hint">' + esc(t("form.reapprovalHint")) + "</span>" : "";
        return '<label class="j-check"><input type="checkbox" data-path="bridge.forms.' + f + '"' + checked + "> <span>" + esc(t("form." + f)) + hint + "</span></label>";
      }).join("") + "</fieldset>" +
      text("bridge.description", "s4.description", null) +
      text("bridge.support", "s4.support", "s4.supportHint") +
      '<div id="j-coverage" aria-live="polite">' + coverageHTML() + "</div>");

    var s6 = stage("s6", "s6.title", "s6.intro",
      choice("responsibility.ownerIdentified", "s6.ownerIdentified") +
      text("responsibility.ownerName", "s6.ownerName", null, { line: true }) +
      '<p class="j-label">' + esc(t("s6.capacities")) + "</p>" +
      W.CAPACITIES.map(function (c) {
        return '<div class="j-cap">' + choice("responsibility.capacities." + c, "cap." + c) + "</div>";
      }).join("") +
      choice("responsibility.existingProcess", "s6.existing", "s6.existingHint") +
      text("responsibility.existingNote", "note.label", null, { rows: 2 }));

    var pathways = W.PATHWAYS.concat([""]);
    var s7 = stage("s7", "s7.title", "s7.intro",
      '<fieldset><legend class="j-label">' + esc(t("s7.pathway")) + '</legend><div class="j-pathways">' +
      pathways.map(function (p) {
        return '<label class="j-check"><input type="radio" name="r-pathway" data-path="decision.pathway" value="' + p + '"' + (w.decision.pathway === p ? " checked" : "") + "> <span>" + esc(t(p ? "path." + p : "path.none")) + "</span></label>";
      }).join("") + "</div></fieldset>" +
      showIf("decision.pathway", "narrow",
        text("decision.narrowedClaim", "s7.narrowedClaim", null) +
        choice("decision.narrowedWithin", "s7.narrowedWithin") +
        text("decision.narrowedNote", "note.label", null, { rows: 2 })) +
      showIf("decision.pathway", "uncertainty",
        '<p class="j-intro">' + esc(t("s7.uncertaintyIntro")) + "</p>" +
        text("decision.uncertainty.gap", "s7.u.gap", null, { rows: 2 }) +
        text("decision.uncertainty.justification", "s7.u.justification", null, { rows: 2 }) +
        text("decision.uncertainty.safeguards", "s7.u.safeguards", "s7.u.safeguardsHint", { rows: 2 }) +
        text("decision.uncertainty.reassessment", "s7.u.reassessment", null, { rows: 2 }) +
        text("decision.uncertainty.accountable", "s7.u.accountable", null, { line: true })) +
      '<hr class="j-rule">' +
      choice("decision.authorised", "s7.authorised", "s7.authorisedHint") +
      text("decision.authorisedBy", "s7.authorisedBy", null, { line: true }));

    var actions =
      '<div class="j-row j-no-print">' +
      '<button type="button" class="j-btn" data-act="add-next">' + esc(t("wte.addNext")) + "</button>" +
      (wtes().length > 1 ? '<button type="button" class="j-btn" data-act="delete">' + esc(t("wte.delete")) + "</button>" : "") +
      "</div>";

    return head + s1 + s2 + s3 + s5 + s4 + s6 + s7 + actions;
  }

  /* ---------- live panel and side ---------- */

  function panelHTML(all) {
    var w = current();
    var r = all[w.id];
    var rules = r.rules.map(function (x) { return "<li>" + esc(ruleText(x)) + "</li>"; }).join("");
    var notes = r.notes.map(function (x) { return "<li>" + esc(itemText(x)) + "</li>"; }).join("");
    var out = r.outstanding.map(function (x) { return "<li>" + esc(itemText(x)) + "</li>"; }).join("");
    return (
      '<h2 id="live-h">' + esc(t("panel.heading")) + ' <span class="j-hint">' + esc(t("panel.for", { name: nameOf(w, state.cur) })) + "</span></h2>" +
      '<p class="j-big">' + chip(r.classification) + "</p>" +
      '<p class="j-hint">' + esc(t("classDesc." + r.classification)) + "</p>" +
      '<dl class="j-dims">' +
      "<dt>" + esc(t("dim.evidential")) + "</dt><dd>" + esc(t("ev." + r.evidential)) + "</dd>" +
      "<dt>" + esc(t("dim.authorisation")) + "</dt><dd>" + esc(t("auth." + r.authorisation)) + "</dd>" +
      "<dt>" + esc(t("dim.responsibilityLabel")) + "</dt><dd>" + esc(respText(r.responsibility)) + "</dd>" +
      "</dl>" +
      "<h3>" + esc(t("panel.why")) + "</h3><ul>" + rules + notes + "</ul>" +
      "<details><summary>" + esc(t("panel.open")) + " (" + r.outstanding.length + ")</summary>" +
      (out ? "<ul>" + out + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
      "</details>"
    );
  }

  function wteListHTML(all) {
    return wtes()
      .map(function (w, i) {
        var r = all[w.id];
        var link = w.from ? ' <span class="j-hint">← ' + (wtes().findIndex(function (x) { return x.id === w.from; }) + 1) + "</span>" : "";
        return (
          '<li><button type="button" class="j-wte-btn" data-act="select" data-i="' + i + '"' + (i === state.cur ? ' aria-current="true"' : "") + ">" +
          '<span class="j-wte-name">' + esc(i + 1 + ". " + nameOf(w, i)) + link + "</span>" + chip(r.classification) + "</button></li>"
        );
      })
      .join("");
  }

  function versionsHTML() {
    var v = state.rec.versions;
    if (!v.length) return '<p class="j-hint">' + esc(t("rec.noVersions")) + "</p>";
    return (
      '<ol class="j-versions">' +
      v
        .map(function (x, i) {
          var d = new Date(x.at);
          return (
            "<li><span>" + esc(d.toLocaleString(J.i18n.getLang() === "nb" ? "nb-NO" : "en-GB")) + (x.note ? " · " + esc(x.note) : "") + "</span> " +
            '<button type="button" class="j-btn j-btn-small" data-act="restore" data-i="' + i + '">' + esc(t("rec.restore")) + "</button></li>"
          );
        })
        .reverse()
        .join("") +
      "</ol>"
    );
  }

  function examplesHTML() {
    return (
      '<p class="j-hint">' + esc(t("rec.examplesHint")) + "</p><ul class=\"j-examples\">" +
      W.EXAMPLES.map(function (e) {
        return "<li><span>" + esc(e.record.title) + '</span> <button type="button" class="j-btn j-btn-small" data-act="example" data-id="' + e.id + '">' + esc(t("rec.loadExample")) + "</button></li>";
      }).join("") +
      "</ul>"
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
      "</div><p class=\"j-hint\">" + esc(t("rec.autosave")) + "</p></section>" +
      '<section class="j-card" aria-labelledby="wte-h"><h2 id="wte-h">' + esc(t("wte.heading")) + "</h2>" +
      '<p class="j-hint">' + esc(t("wte.explain")) + "</p>" +
      '<ol class="j-wtes" id="j-wtes">' + wteListHTML(all) + "</ol>" +
      '<button type="button" class="j-btn" data-act="add">' + esc(t("wte.add")) + "</button></section>" +
      '<section class="j-card" aria-labelledby="ver-h"><h2 id="ver-h">' + esc(t("rec.versions")) + "</h2>" +
      '<button type="button" class="j-btn" data-act="version">' + esc(t("rec.saveVersion")) + "</button>" +
      '<div id="j-versions">' + versionsHTML() + "</div></section>" +
      '<details class="j-card"><summary><h2 class="j-inline">' + esc(t("rec.examples")) + "</h2></summary>" + examplesHTML() + "</details>"
    );
  }

  /* ---------- report ---------- */

  function suppliedRows(w) {
    var rows = [];
    function row(label, val) {
      rows.push("<tr><th scope=\"row\">" + esc(label) + "</th><td>" + (val && String(val).trim() ? esc(val) : '<span class="j-hint">' + esc(t("report.empty")) + "</span>") + "</td></tr>");
    }
    function ans(v) {
      return v ? t("ans." + v) : t("ans.unanswered");
    }
    row(t("s1.claim"), w.original.claim);
    row(t("s1.evidence"), w.original.evidence);
    row(t("s1.conditions"), w.original.conditions);
    row(t("s1.limitations"), w.original.limitations);
    row(t("s2.claim"), w.subsequent.claim);
    row(t("s2.decision"), w.subsequent.decision);
    row(t("s2.owner"), w.subsequent.owner);
    row(t("s2.consequences"), w.subsequent.consequences);
    row(t("s2.record"), ans(w.subsequent.recordAsEvidence) + (w.subsequent.recordNote ? " — " + w.subsequent.recordNote : ""));
    W.DIMENSIONS.forEach(function (d) {
      var m = w.materiality[d];
      var v = ans(m.changed) + (m.changed === "yes" ? " · " + t("s3.material") + " " + ans(m.material) : "") + (m.note ? " — " + m.note : "");
      row(t("s3.title").split("·").pop().trim() + ": " + t("dim." + d), v);
    });
    row(t("s5.original"), w.criterion.original);
    row(t("s5.adequate"), ans(w.criterion.adequate) + (w.criterion.note ? " — " + w.criterion.note : ""));
    var forms = W.BRIDGE_FORMS.filter(function (f) { return w.bridge.forms[f]; }).map(function (f) { return t("form." + f); }).join("; ");
    row(t("s4.forms"), forms);
    row(t("s4.description"), w.bridge.description);
    row(t("s4.support"), w.bridge.support);
    Object.keys(w.bridge.coverage).forEach(function (g) {
      if (W.gaps(w).indexOf(g) >= 0) row(t("s4.coverage") + " " + gapLabel(g), ans(w.bridge.coverage[g]));
    });
    row(t("s6.ownerIdentified"), ans(w.responsibility.ownerIdentified) + (w.responsibility.ownerName ? " — " + w.responsibility.ownerName : ""));
    W.CAPACITIES.forEach(function (c) {
      row(t("s6.capacities") + " " + t("cap." + c), ans(w.responsibility.capacities[c]));
    });
    row(t("s6.existing"), ans(w.responsibility.existingProcess) + (w.responsibility.existingNote ? " — " + w.responsibility.existingNote : ""));
    row(t("s7.pathway"), t(w.decision.pathway ? "path." + w.decision.pathway : "path.none"));
    if (w.decision.pathway === "narrow") {
      row(t("s7.narrowedClaim"), w.decision.narrowedClaim);
      row(t("s7.narrowedWithin"), ans(w.decision.narrowedWithin) + (w.decision.narrowedNote ? " — " + w.decision.narrowedNote : ""));
    }
    if (w.decision.pathway === "uncertainty") {
      var u = w.decision.uncertainty;
      row(t("s7.u.gap"), u.gap);
      row(t("s7.u.justification"), u.justification);
      row(t("s7.u.safeguards"), u.safeguards);
      row(t("s7.u.reassessment"), u.reassessment);
      row(t("s7.u.accountable"), u.accountable);
    }
    row(t("s7.authorised"), ans(w.decision.authorised) + (w.decision.authorisedBy ? " — " + w.decision.authorisedBy : ""));
    return rows.join("");
  }

  function reportHTML(all) {
    var lang = J.i18n.getLang() === "nb" ? "nb-NO" : "en-GB";
    var summary = wtes()
      .map(function (w, i) {
        var r = all[w.id];
        return (
          "<tr><td>" + (i + 1) + "</td><td>" + esc(nameOf(w, i)) + "</td><td>" + chip(r.classification) + "</td><td>" + esc(t("ev." + r.evidential)) +
          "</td><td>" + esc(t("auth." + r.authorisation)) + "</td><td>" + esc(respText(r.responsibility)) + "</td></tr>"
        );
      })
      .join("");
    var details = wtes()
      .map(function (w, i) {
        var r = all[w.id];
        var from = w.from ? '<p class="j-hint">' + esc(t("report.linkedFrom", { n: wtes().findIndex(function (x) { return x.id === w.from; }) + 1 })) + "</p>" : "";
        var gaps = r.gaps.length ? list(r.gaps, gapLabel) : t("report.noGaps");
        return (
          '<section class="j-report-wte"><h3>' + esc(t("report.transition", { n: i + 1, name: nameOf(w, i) })) + "</h3>" + from +
          "<h4>" + esc(t("report.classification")) + prov("software") + "</h4>" +
          "<p>" + chip(r.classification) + " " + esc(t("classDesc." + r.classification)) + "</p>" +
          '<dl class="j-dims">' +
          "<dt>" + esc(t("dim.evidential")) + "</dt><dd>" + esc(t("ev." + r.evidential)) + "</dd>" +
          "<dt>" + esc(t("dim.authorisation")) + "</dt><dd>" + esc(t("auth." + r.authorisation)) + "</dd>" +
          "<dt>" + esc(t("dim.responsibilityLabel")) + "</dt><dd>" + esc(respText(r.responsibility)) + "</dd>" +
          "<dt>" + esc(t("report.gaps")) + "</dt><dd>" + esc(gaps) + "</dd></dl>" +
          "<h4>" + esc(t("report.reasons")) + prov("software") + "</h4><ul>" +
          r.rules.map(function (x) { return "<li>" + esc(ruleText(x)) + "</li>"; }).join("") +
          r.notes.map(function (x) { return "<li>" + esc(itemText(x)) + "</li>"; }).join("") +
          "</ul>" +
          "<h4>" + esc(t("report.outstanding")) + prov("open") + "</h4>" +
          (r.outstanding.length ? "<ul>" + r.outstanding.map(function (x) { return "<li>" + esc(itemText(x)) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
          "<h4>" + esc(t("report.supplied")) + prov("user") + '</h4><table class="j-table j-supplied"><tbody>' + suppliedRows(w) + "</tbody></table></section>"
        );
      })
      .join("");
    var versions = state.rec.versions.length
      ? "<ol>" + state.rec.versions.map(function (v) { return "<li>" + esc(new Date(v.at).toLocaleString(lang)) + (v.note ? " · " + esc(v.note) : "") + "</li>"; }).join("") + "</ol>"
      : "<p>" + esc(t("rec.noVersions")) + "</p>";

    return (
      '<article class="j-card j-report" aria-labelledby="rep-h">' +
      '<p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p>" +
      '<h2 id="rep-h">' + esc(t("report.heading")) + (state.rec.title ? ": " + esc(state.rec.title) : "") + "</h2>" +
      '<p class="j-hint">' + esc(t("report.generated", { date: new Date().toLocaleString(lang), app: t("app.title"), version: VERSION })) + " · " + esc(t("status.prototype")) + "</p>" +
      '<p class="j-notice">' + esc(t("disclaimer")) + "</p>" +
      '<blockquote class="j-principle"><p>' + esc(t("principle.text")) + "</p><footer>" + esc(t("principle.label")) + (t("principle.translationNote") ? " · " + esc(t("principle.translationNote")) : "") + "</footer></blockquote>" +
      "<h3>" + esc(t("report.legend")) + "</h3><ul class=\"j-legend\">" +
      "<li>" + prov("user") + " " + esc(t("report.legendUser")) + "</li><li>" + prov("software") + " " + esc(t("report.legendSoftware")) + "</li><li>" + prov("open") + " " + esc(t("report.legendOpen")) + "</li></ul>" +
      "<h3>" + esc(t("report.summary")) + prov("software") + '</h3><div class="j-scroll"><table class="j-table"><thead><tr><th scope="col">' + esc(t("report.col.n")) + '</th><th scope="col">' + esc(t("report.col.transition")) +
      '</th><th scope="col">' + esc(t("report.col.classification")) + '</th><th scope="col">' + esc(t("report.col.evidential")) + '</th><th scope="col">' + esc(t("report.col.authorisation")) + '</th><th scope="col">' + esc(t("report.col.responsibility")) + "</th></tr></thead><tbody>" +
      summary + "</tbody></table></div>" +
      details +
      "<h3>" + esc(t("report.versions")) + "</h3>" + versions +
      "<h3>" + esc(t("report.source")) + "</h3><p>" + esc(t("report.citation")) + "</p>" +
      "</article>"
    );
  }

  function aboutHTML() {
    return (
      '<article class="j-card j-about" aria-labelledby="about-h"><h2 id="about-h">' + esc(t("about.heading")) + "</h2>" +
      "<h3>" + esc(t("about.source")) + "</h3><p>" + esc(t("report.citation")) + "</p>" +
      '<blockquote class="j-principle"><p>' + esc(t("principle.text")) + "</p><footer>" + esc(t("principle.label")) + (t("principle.translationNote") ? " · " + esc(t("principle.translationNote")) : "") + "</footer></blockquote>" +
      "<h3>" + esc(t("about.unit")) + "</h3><p>" + esc(t("about.unitText")) + "</p>" +
      "<h3>" + esc(t("report.col.classification")) + "</h3><dl class=\"j-classlist\">" +
      W.CLASSIFICATIONS.map(function (c) { return "<dt>" + chip(c) + "</dt><dd>" + esc(t("classDesc." + c)) + "</dd>"; }).join("") +
      "</dl>" +
      "<h3>" + esc(t("about.not")) + "</h3><p>" + esc(t("about.notText")) + "</p>" +
      "<h3>" + esc(t("about.examples")) + "</h3><p>" + esc(t("about.examplesText")) + "</p>" +
      "<h3>" + esc(t("about.status")) + "</h3><p>" + esc(t("about.statusText")) + "</p><p>" + esc(t("about.docs")) + "</p>" +
      "</article>"
    );
  }

  /* ---------- rendering ---------- */

  function renderChrome() {
    document.documentElement.lang = J.i18n.getLang() === "nb" ? "nb" : "en";
    document.title = t("app.title") + " · " + t("app.suite");
    document.querySelectorAll("[data-t]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-t"));
    });
    var note = document.getElementById("j-principle-note");
    if (note) note.textContent = t("principle.translationNote");
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === J.i18n.getLang()));
    });
    document.querySelectorAll("[role=tab]").forEach(function (b) {
      var on = b.getAttribute("data-tab") === state.tab;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    ["assess", "report", "about"].forEach(function (k) {
      document.getElementById("panel-" + k).hidden = state.tab !== k;
    });
  }

  function render() {
    var all = classifyAll();
    renderChrome();
    if (state.tab === "assess") {
      document.getElementById("j-side").innerHTML = sideHTML(all);
      document.getElementById("j-form").innerHTML = formHTML();
      document.getElementById("j-live").innerHTML = panelHTML(all);
      state.gapKey = W.gaps(current()).join(",");
    } else if (state.tab === "report") {
      document.getElementById("panel-report").innerHTML = reportHTML(all);
    } else {
      document.getElementById("panel-about").innerHTML = aboutHTML();
    }
  }

  /* Cheap update after a field change: keeps focus in the form. */
  function refresh() {
    var all = classifyAll();
    document.getElementById("j-live").innerHTML = panelHTML(all);
    document.getElementById("j-wtes").innerHTML = wteListHTML(all);
    var h = document.getElementById("wte-head");
    if (h) h.textContent = nameOf(current(), state.cur);
    var key = W.gaps(current()).join(",");
    if (key !== state.gapKey) {
      state.gapKey = key;
      document.getElementById("j-coverage").innerHTML = coverageHTML();
    }
    document.querySelectorAll("[data-show-path]").forEach(function (el) {
      el.hidden = J.ui.get(current(), el.getAttribute("data-show-path")) !== el.getAttribute("data-show-val");
    });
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
    var v = el.type === "checkbox" ? el.checked : el.value;
    if (path === "from") v = v || null;
    J.ui.set(current(), path, v);
    save();
    refresh();
  }

  function replaceRecord(rec) {
    state.rec = normaliseRecord(rec);
    state.cur = 0;
    save();
    render();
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
    var act = b.getAttribute("data-act");
    var i = Number(b.getAttribute("data-i"));
    switch (act) {
      case "select":
        state.cur = i;
        render();
        document.getElementById("wte-head").focus();
        break;
      case "add":
      case "add-next": {
        var w = W.newWTE(J.record.uid("wte"));
        if (act === "add-next") {
          w.from = current().id;
          w.original.claim = current().subsequent.claim;
        }
        wtes().push(w);
        state.cur = wtes().length - 1;
        save();
        render();
        document.getElementById("wte-head").focus();
        break;
      }
      case "delete":
        if (wtes().length > 1 && root.confirm(t("wte.confirmDelete"))) {
          var gone = current().id;
          wtes().splice(state.cur, 1);
          wtes().forEach(function (x) { if (x.from === gone) x.from = null; });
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
        var ex = W.EXAMPLES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
        var rec = newRecord(ex.record.title);
        rec.data.wtes = J.record.clone(ex.record.wtes);
        replaceRecord(rec);
        break;
      }
      case "export": {
        var all = classifyAll();
        var derived = { note: "Generated by the software. Recomputed on import; not read back.", classifications: {} };
        wtes().forEach(function (x) {
          var r = all[x.id];
          derived.classifications[x.id] = { classification: r.classification, evidential: r.evidential, authorisation: r.authorisation, responsibility: r.responsibility.status, rules: r.rules.map(function (q) { return q.id; }), gaps: r.gaps };
        });
        J.ui.download("judicium-wcc-" + J.ui.slug(state.rec.title) + ".json", J.record.serialise(state.rec, derived));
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

  function onFile(e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      var res = J.record.parse(String(reader.result), MODULE);
      if (!res.ok) {
        root.alert(t(res.error));
        return;
      }
      if (!root.confirm(t("rec.confirmReplace"))) return;
      replaceRecord(res.record);
      J.ui.announce(t("rec.imported"));
    };
    reader.readAsText(f);
    e.target.value = "";
  }

  function onKey(e) {
    // Arrow-key navigation between tabs (WAI-ARIA tabs pattern).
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
    document.addEventListener("change", function (e) {
      if (e.target.id === "j-file") onFile(e);
      else if (e.target.type === "radio" || e.target.type === "checkbox" || e.target.tagName === "SELECT") onInput(e);
    });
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

  W.app = { init: init, VERSION: VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
