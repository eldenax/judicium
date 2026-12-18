/*
 * JUDICIUM · Module 09 · Peer Review Second Opinion · user interface.
 * One workspace per mode (author, reviewer, editor). Entries stay in memory until the user saves them.
 * No network requests, no analytics, no automatic saving, no external libraries.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var P = J.prs;
  var Wk = J.workspace;
  var t = J.i18n.t;
  var esc = J.ui.esc;

  var MODULE = "peer-review";
  var VERSION = "0.1.0";
  var LANG_KEY = "judicium.lang";
  function storeKey(mode) {
    return "judicium.prs.saved." + mode;
  }

  var state = { rec: null, tab: "assess", dirty: false, closed: {}, view: "" };
  var F = J.form.create(function () { return data(); }, t);
  var rendering = false;

  function data() {
    return state.rec.data;
  }
  function newRecord(mode) {
    return J.record.create(MODULE, VERSION, P.newCase(J.record.uid("case"), mode || ""), "");
  }
  function normalise(rec) {
    var tpl = P.newCase(rec.data && rec.data.caseId ? String(rec.data.caseId) : J.record.uid("case"), "");
    rec.data = Wk.conform(rec.data, tpl);
    if (P.MODES.indexOf(rec.data.mode) < 0) rec.data.mode = "";
    var makers = { claims: P.newClaim, objections: P.newObjection, recommendations: P.newRecommendation };
    Object.keys(makers).forEach(function (k) {
      rec.data[k] = rec.data[k].filter(function (x) { return x && typeof x === "object"; }).map(function (x) {
        var y = Wk.conform(x, makers[k](x.id ? String(x.id) : J.record.uid(k.slice(0, 3))));
        if (k === "recommendations" && (!x.objections || typeof x.objections !== "object" || Array.isArray(x.objections))) y.objections = {};
        return y;
      });
    });
    if (!Array.isArray(rec.versions)) rec.versions = [];
    return rec;
  }
  function objNo(id) {
    var i = data().objections.map(function (o) { return o.id; }).indexOf(id);
    return i < 0 ? "?" : String(i + 1);
  }
  function objLabel(id) {
    return t("obj.heading", { n: objNo(id) });
  }
  function claimLabel(id) {
    var c = data();
    var i = c.claims.map(function (x) { return x.id; }).indexOf(id);
    if (i < 0) return t("claim.missing");
    return t("claim.heading", { n: i + 1 }) + (c.claims[i].text ? ": " + c.claims[i].text : "");
  }
  function recLabel(id) {
    var i = data().recommendations.map(function (x) { return x.id; }).indexOf(id);
    return t("recm.heading", { n: i + 1 });
  }
  function names(arr, prefix) {
    return arr.map(function (k) { return t(prefix + k); }).join(", ");
  }
  function checkText(x) {
    var p = x.params || {};
    var q = {};
    if (p.dim) q.dim = t("dim." + p.dim);
    if (p.items) q.items = p.items.map(function (k) { return P.LOCATIONS.indexOf(k) >= 0 ? t("loc." + k) : objLabel(k); }).join(", ");
    if (p.a) q.a = objLabel(p.a);
    if (p.b) q.b = objLabel(p.b);
    if (p.section) q.section = p.section;
    if (p.n !== undefined) q.n = p.n;
    if (p.rec) q.rec = recLabel(p.rec);
    return t(x.id ? "chk." + x.id : x.key, q);
  }
  function prov(kind) {
    return '<span class="j-provenance">' + esc(t("prov." + kind)) + "</span>";
  }
  function chip(tone, text) {
    return '<span class="j-class" data-tone="' + tone + '">' + esc(text) + "</span>";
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
  function btn(act, label, extra, cls) {
    return '<button type="button" class="j-btn' + (cls ? " " + cls : "") + '" data-act="' + act + '"' + (extra || "") + ">" + esc(label) + "</button>";
  }
  function markDirty() {
    state.dirty = true;
    J.record.touch(state.rec);
    var s = document.getElementById("j-savestate");
    if (s) s.textContent = t("rec.unsaved");
  }
  function mode() {
    return data().mode;
  }

  /* ---------- form ---------- */

  function startHTML() {
    return '<section class="j-card prs-start" aria-labelledby="start-h"><h2 id="start-h">' + esc(t("start.heading")) + "</h2>" +
      '<p class="j-notice">' + esc(t("reminder.text")) + "</p>" +
      '<p class="j-hint">' + esc(t("start.intro")) + '</p><div class="prs-modes">' +
      P.MODES.map(function (m) {
        return '<div class="prs-mode"><h3>' + esc(t("mode." + m)) + "</h3><p>" + esc(t("modeHint." + m)) + "</p>" + btn("mode", t("start.choose", { mode: t("mode." + m) }), ' data-mode="' + m + '"') + "</div>";
      }).join("") + "</div>" +
      '<p class="j-hint">' + esc(t("start.template")) + "</p>" + btn("template", t("start.templateBtn")) + "</section>";
  }

  function findingHTML(i, o, d, res) {
    var b = "objections." + i + ".findings." + d + ".";
    var stale = Wk.stale(o.findings[d], P.findingInputs(data(), o, d));
    return '<div class="prs-finding"><p class="j-label">' + esc(t("dim." + d)) + "</p>" +
      select(b + "value", t("finding.value"), opts(P.DIMENSIONS[d], "val." + d + ".")) +
      F.text(b + "reason", t("finding.reason"), null, { rows: 2 }) +
      F.text(b + "ref", t("finding.ref"), t("finding.refHint"), { line: true }) +
      (stale ? '<p class="prs-stale">' + esc(t("stale.text")) + " " + btn("confirm", t("stale.confirm"), ' data-i="' + i + '" data-dim="' + d + '"', "j-btn-small") + "</p>" : "") + "</div>";
  }

  function objectionHTML(o, i, res) {
    var b = "objections." + i + ".";
    var c = data();
    var r = res.objections[i].result;
    var parent = o.parentId ? c.objections.filter(function (x) { return x.id === o.parentId; })[0] : null;
    var others = c.objections.filter(function (x) { return x.id !== o.id; }).map(function (x) { return [x.id, objLabel(x.id) + (x.wording ? ": " + x.wording.slice(0, 60) : "")]; });
    var claimKind = (P.claimOf(c, o) || {}).kind;
    var head = objLabel(o.id) + (o.report && mode() !== "author" ? " · " + o.report : "") + (parent ? " · " + t("obj.splitFrom", { n: objNo(parent.id) }) : "");
    var flags = r.checks.length ? " " + chip("warn", t("obj.flags", { n: r.checks.length })) : "";
    return '<details class="j-card prs-obj" id="obj-' + esc(o.id) + '"' + (state.closed[o.id] ? "" : " open") + ' data-obj="' + esc(o.id) + '"><summary><h3 class="j-inline">' + esc(head) + "</h3>" + flags + "</summary>" +
      (parent ? '<blockquote class="prs-original"><span class="j-label">' + esc(t("obj.originalText")) + "</span><br>" + esc(parent.wording || "–") + "</blockquote>" : "") +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("obj.reconstruct")) + '</p><div class="prs-grid">' +
      "<div>" + F.text(b + "report", t("obj.report"), t("obj.reportHint"), { line: true }) + "</div>" +
      "<div>" + F.text(b + "version", t("obj.version"), null, { line: true }) + "</div>" +
      "<div>" + F.text(b + "location", t("obj.location"), null, { line: true }) + "</div>" +
      "<div>" + F.text(b + "criterion", t("obj.criterion"), null, { line: true }) + "</div></div>" +
      select(b + "claimId", t("obj.claim"), c.claims.map(function (x) { return [x.id, claimLabel(x.id)]; }), t("obj.claimHint")) +
      F.text(b + "passage", t("obj.passage"), t("obj.passageHint"), { rows: 2 }) +
      F.text(b + "wording", t("obj.wording"), t("obj.wordingHint"), { rows: 3 }) +
      F.yesNo(b + "compound", t("obj.compound"), t("obj.compoundHint")) +
      F.showIf(b + "compound", "yes", btn("split", t("obj.split"), ' data-i="' + i + '"', "j-btn-small")) +
      F.text(b + "remedy", t("obj.remedy"), null, { rows: 2 }) +
      F.choice(b + "remedyKind", t("obj.remedyKind"), null, opts(P.REMEDY_KINDS, "rkind.")) +
      (claimKind === "conceptual" && o.remedyKind === "empirical" ? F.text(b + "premise", t("obj.premise"), t("obj.premiseHint"), { rows: 2 }) : "") +
      '<div class="prs-grid"><div>' + F.yesNo(b + "universal", t("obj.universal")) + "</div><div>" + F.yesNo(b + "limited", t("obj.limited")) + "</div></div>" +
      '<div class="prs-grid"><div>' + F.text(b + "section", t("obj.section"), null, { line: true }) + "</div><div>" +
      F.choice(b + "direction", t("obj.direction"), null, opts(P.DIRECTIONS, "dir.")) + "</div></div>" +
      select(b + "sameAs", t("obj.sameAs"), others, t("obj.sameAsHint")) + "</div>" +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("obj.strongest")) + '</p><p class="j-hint">' + esc(t("obj.strongestHint")) + "</p>" +
      P.STRONGEST.map(function (k) { return F.text(b + "strongest." + k, t("strong." + k), null, { rows: 2 }); }).join("") + "</div>" +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("obj.checks")) + "</p>" +
      P.CHECKS.map(function (k) { return F.text(b + "checks." + k, t("check." + k), t("checkQ." + k), { rows: 2 }); }).join("") + "</div>" +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("obj.findings")) + '</p><p class="j-hint">' + esc(t("obj.findingsHint")) + '</p><div class="prs-findings">' +
      P.DIM_KEYS.map(function (d) { return findingHTML(i, o, d, res); }).join("") + "</div></div>" +
      '<div class="j-dim"><p class="j-dim-name">' + esc(t("obj.response")) + "</p>" +
      F.choice(b + "response.type", t("resp.type"), null, opts(P.RESPONSE_TYPES, "rtype.")) +
      F.text(b + "response.text", t("resp.text"), null, { rows: 3 }) +
      F.text(b + "revision.wording", t("rev.wording"), t("rev.wordingHint"), { rows: 2 }) +
      '<fieldset class="j-q"><legend class="j-label">' + esc(t("rev.where")) + '</legend><p class="j-hint">' + esc(t("rev.whereHint")) + '</p><table class="prs-loc"><thead><tr><th scope="col">' + esc(t("rev.loc")) + '</th><th scope="col">' + esc(t("rev.appears")) + '</th><th scope="col">' + esc(t("rev.status")) + "</th></tr></thead><tbody>" +
      P.LOCATIONS.map(function (k) {
        var sp = b + "revision.status." + k;
        var sid = "f-" + sp.replace(/\./g, "-");
        return "<tr><th scope=\"row\">" + esc(t("loc." + k)) + '</th><td><input type="checkbox" aria-label="' + esc(t("rev.appears") + ": " + t("loc." + k)) + '" data-path="' + b + "revision.appears." + k + '"' + (o.revision.appears[k] ? " checked" : "") + "></td><td>" +
          '<select id="' + sid + '" aria-label="' + esc(t("rev.status") + ": " + t("loc." + k)) + '" data-path="' + sp + '"><option value="">' + esc(t("opt.none")) + "</option>" +
          P.LOC_STATUS.map(function (s) { return '<option value="' + s + '"' + (o.revision.status[k] === s ? " selected" : "") + ">" + esc(t("lstat." + s)) + "</option>"; }).join("") + "</select></td></tr>";
      }).join("") + "</tbody></table></fieldset>" +
      F.check(b + "revision.verified", t("rev.verified"), t("rev.verifiedHint")) +
      F.text(b + "revision.verifyLocation", t("rev.verifyLocation"), null, { line: true }) +
      F.text(b + "uncertainty", t("obj.uncertainty"), null, { rows: 2 }) + "</div>" +
      (mode() === "reviewer" ? F.text(b + "smallestRemedy", t("obj.smallest"), t("obj.smallestHint"), { rows: 2 }) : "") +
      F.choice(b + "transfer", t("obj.transfer"), t("obj.transferHint"), opts(P.TRANSFERS, "tr.")) +
      '<div class="prs-confidential">' + F.text(b + "confidential", t("conf." + mode()), t("conf.hint"), { rows: 2 }) + "</div>" +
      (r.checks.length ? '<ul class="prs-flags">' + r.checks.map(function (x) { return "<li>" + esc(checkText(x)) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="j-row">' + btn("del", t("item.delete"), ' data-kind="objections" data-i="' + i + '"', "j-btn-small") + "</div></details>";
  }

  function formHTML(res) {
    var c = data();
    if (!c.mode) return startHTML();
    var head = '<section class="j-card"><h2>' + esc(t("ws.heading", { mode: t("mode." + c.mode) })) + '</h2><p class="j-hint">' + esc(t("modeHint." + c.mode)) + "</p>" +
      '<p class="j-notice">' + esc(t("reminder.text")) + "</p>" + F.check("reminderAck", t("reminder.ack")) +
      F.text("caseId", t("case.id"), t("case.idHint"), { line: true }) +
      '<div class="prs-grid"><div>' + F.text("manuscript.label", t("ms.label"), t("ms.labelHint"), { line: true }) + "</div><div>" +
      F.text("manuscript.version", t("ms.version"), null, { line: true }) + "</div></div>" +
      F.text("manuscript.criteria", t("ms.criteria"), null, { rows: 2 }) + "</section>";
    var claims = '<section class="j-card"><h2>' + esc(t("claims.heading")) + '</h2><p class="j-hint">' + esc(t("claims.intro")) + "</p>" +
      c.claims.map(function (x, i) {
        var b = "claims." + i + ".";
        return '<div class="j-cap"><p class="j-label">' + esc(t("claim.heading", { n: i + 1 })) + "</p>" + F.text(b + "text", t("claim.text"), null, { rows: 2 }) +
          '<div class="prs-grid"><div>' + F.text(b + "location", t("claim.location"), null, { line: true }) + "</div><div>" + F.choice(b + "kind", t("claim.kind"), null, opts(P.CLAIM_KINDS, "ckind.")) + "</div></div>" +
          btn("del", t("item.delete"), ' data-kind="claims" data-i="' + i + '"', "j-btn-small") + "</div>";
      }).join("") + btn("add", t("add.claims"), ' data-kind="claims"') + "</section>";
    var objs = '<section aria-labelledby="objs-h"><h2 id="objs-h" class="prs-h">' + esc(t("objs.heading")) + '</h2><p class="j-hint">' + esc(t("objs.intro")) + "</p>" +
      c.objections.map(function (o, i) { return objectionHTML(o, i, res); }).join("") + btn("add", t("add.objections"), ' data-kind="objections"') + "</section>";
    var recs = c.mode === "editor" ? '<section class="j-card"><h2>' + esc(t("recs.heading")) + '</h2><p class="j-hint">' + esc(t("recs.intro")) + "</p>" +
      c.recommendations.map(function (r, i) {
        var b = "recommendations." + i + ".";
        return '<div class="j-cap"><p class="j-label">' + esc(t("recm.heading", { n: i + 1 })) + '</p><div class="prs-grid"><div>' + F.text(b + "report", t("recm.report"), null, { line: true }) + "</div><div>" +
          select(b + "recommendation", t("recm.value"), opts(P.RECOMMENDATIONS, "recv.")) + "</div></div>" +
          F.text(b + "rationale", t("recm.rationale"), null, { rows: 2 }) +
          '<fieldset class="j-q"><legend class="j-label">' + esc(t("recm.objections")) + '</legend><div class="prs-checks">' +
          c.objections.map(function (o) { return F.check(b + "objections." + o.id, objLabel(o.id) + (o.wording ? ": " + o.wording.slice(0, 50) : "")); }).join("") + "</div></fieldset>" +
          btn("del", t("item.delete"), ' data-kind="recommendations" data-i="' + i + '"', "j-btn-small") + "</div>";
      }).join("") + btn("add", t("add.recommendations"), ' data-kind="recommendations"') + "</section>" : "";
    var out = '<section class="j-card"><h2>' + esc(t("out.heading")) + '</h2><p class="j-hint">' + esc(t("out.intro")) + '</p><div class="j-row">' +
      btn("authorExport", t("out.authorFacing")) +
      btn("preview", t("transfer.to04"), ' data-target="warrant-continuity"') + btn("preview", t("transfer.to03"), ' data-target="authorship-answerability"') + btn("preview", t("transfer.to08"), ' data-target="question-genealogy"') +
      '</div><div id="prs-preview"></div></section>';
    return head + claims + objs + recs + out;
  }

  /* ---------- live panel and side ---------- */

  function panelHTML(res) {
    var c = data();
    if (!c.mode) return '<h2 id="live-h">' + esc(t("panel.heading")) + '</h2><p class="j-hint">' + esc(t("panel.noMode")) + "</p>";
    var remaining = P.remaining(c);
    var all = res.checks.slice();
    res.objections.forEach(function (x) {
      x.result.checks.forEach(function (k) { all.push({ id: k.id, params: k.params, obj: x.id }); });
    });
    var open = res.open.slice();
    res.objections.forEach(function (x) {
      x.result.open.forEach(function (k) { open.push({ key: k.key, params: k.params, obj: x.id }); });
    });
    function li(x) {
      return "<li>" + (x.obj ? "<strong>" + esc(objLabel(x.obj)) + ":</strong> " : "") + esc(checkText(x)) + "</li>";
    }
    var shared = res.issues.filter(function (g) { return g.length > 1; });
    return '<h2 id="live-h">' + esc(t("panel.heading")) + "</h2>" +
      "<p>" + esc(t("panel.mode")) + ": <strong>" + esc(t("mode." + c.mode)) + "</strong></p>" +
      "<p>" + esc(t("panel.counts", { objections: c.objections.length, issues: res.issues.length, remaining: remaining.length })) + "</p>" +
      (shared.length ? '<p class="j-hint">' + esc(t("panel.shared")) + ": " + esc(shared.map(function (g) { return g.map(objLabel).join(" + "); }).join("; ")) + "</p>" : "") +
      "<details open><summary>" + esc(t("panel.checks")) + " (" + all.length + ")</summary>" + (all.length ? "<ul>" + all.map(li).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") + "</details>" +
      "<details><summary>" + esc(t("panel.open")) + " (" + open.length + ")</summary>" + (open.length ? "<ul>" + open.map(li).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") + "</details>";
  }

  function sideHTML() {
    var c = data();
    var saved = c.mode ? Wk.load(storeKey(c.mode)) : null;
    var any = P.MODES.filter(function (m) { return !!Wk.load(storeKey(m)); });
    return '<section class="j-card" aria-labelledby="rec-h"><h2 id="rec-h">' + esc(t("rec.heading")) + "</h2>" +
      '<p class="j-notice">' + esc(t("rec.memory")) + '</p><p id="j-savestate" class="j-hint" aria-live="polite">' + esc(state.dirty ? t("rec.unsaved") : t("rec.clean")) + "</p>" +
      (c.mode ? '<label for="f-rec-title">' + esc(t("rec.title")) + '</label><input type="text" id="f-rec-title" data-rec="title" value="' + esc(state.rec.title) + '">' +
        '<div class="j-row">' + (c.mode ? btn("save", t("rec.save")) : "") + btn("export", t("rec.export")) + btn("print", t("rec.print")) + "</div>" : "") +
      '<div class="j-row">' + btn("import", t("rec.import")) + (saved ? btn("load", t("rec.load")) : "") +
      (!c.mode && any.length ? any.map(function (m) { return btn("loadMode", t("rec.loadMode", { mode: t("mode." + m) }), ' data-mode="' + m + '"'); }).join("") : "") + "</div>" +
      '<div class="j-row">' + (c.mode ? btn("newws", t("rec.newWorkspace")) : "") + btn("clear", t("rec.clear"), "", "prs-danger") + '</div><p class="j-hint">' + esc(t("rec.clearHint")) + "</p></section>" +
      '<details class="j-card"><summary><h2 class="j-inline">' + esc(t("rec.examples")) + '</h2></summary><p class="j-hint">' + esc(t("rec.examplesHint")) + '</p><ul class="j-examples">' +
      P.EXAMPLES.map(function (e) { return "<li><span>" + esc(e.title[J.i18n.getLang()] || e.title.en) + '</span> <button type="button" class="j-btn j-btn-small" data-act="example" data-id="' + e.id + '">' + esc(t("rec.loadExample")) + "</button></li>"; }).join("") +
      "</ul></details>";
  }

  /* ---------- report ---------- */

  function findingCell(o, d) {
    var f = o.findings[d];
    if (!f.value) return '<span class="j-hint">' + esc(t("report.notSet")) + "</span>";
    return "<strong>" + esc(t("val." + d + "." + f.value)) + "</strong>" + (f.reason ? "<br>" + esc(f.reason) : "") + (f.ref ? '<br><span class="j-hint">' + esc(t("finding.ref")) + ": " + esc(f.ref) + "</span>" : "");
  }

  function matrixHTML(objs, template) {
    var cols = ["obj", "location", "strongest", "grounds", "finding", "action", "revised", "verify", "uncertainty"];
    var rows = template
      ? [1, 2, 3, 4, 5].map(function (n) { return "<tr><td>" + n + "</td>" + cols.slice(1).map(function () { return '<td class="prs-blank"></td>'; }).join("") + "</tr>"; }).join("")
      : objs.map(function (o) {
          var claim = P.claimOf(data(), o);
          var verify = o.revision.verified ? t("report.verifiedAt", { where: o.revision.verifyLocation || t("report.empty") }) : P.revisionClaimed(o) ? t("report.notVerified") : "";
          var still = P.openLocations(o);
          return "<tr><td>" + esc(objLabel(o.id)) + (mode() !== "author" && o.report ? '<br><span class="j-hint">' + esc(o.report) + "</span>" : "") + "</td>" +
            "<td>" + esc(o.location) + (claim ? '<br><span class="j-hint">' + esc(claim.text) + "</span>" : "") + "</td>" +
            "<td>" + esc(o.strongest.authorClaim) + (o.strongest.reviewerReading ? "<br>— " + esc(o.strongest.reviewerReading) : "") + "</td>" +
            "<td>" + esc(o.strongest.grounds) + "</td>" +
            "<td>" + P.DIM_KEYS.map(function (d) { return '<div class="prs-cell"><span class="j-hint">' + esc(t("dim." + d)) + ":</span> " + findingCell(o, d) + "</div>"; }).join("") + "</td>" +
            "<td>" + esc(o.remedy) + (o.smallestRemedy ? "<br>" + esc(t("obj.smallest")) + ": " + esc(o.smallestRemedy) : "") + (o.response.type ? "<br>" + esc(t("rtype." + o.response.type)) : "") + "</td>" +
            "<td>" + esc(o.revision.wording) + "</td>" +
            "<td>" + esc(verify) + (still.length ? '<br><strong>' + esc(t("report.stillOpen", { items: still.map(function (k) { return t("loc." + k); }).join(", ") })) + "</strong>" : "") + "</td>" +
            "<td>" + esc(o.uncertainty) + "</td></tr>";
        }).join("");
    return '<div class="j-scroll"><table class="j-table prs-matrix"><thead><tr>' + cols.map(function (k) { return '<th scope="col">' + esc(t("mx." + k)) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows + "</tbody></table></div>";
  }

  function reportHTML(res) {
    var c = data();
    if (state.view === "template") {
      return '<article class="j-card j-report"><p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p><h2>" + esc(t("template.heading")) + "</h2>" +
        '<p class="j-notice">' + esc(t("notice")) + '</p><p class="j-hint">' + esc(t("template.intro")) + "</p>" + matrixHTML([], true) +
        "<h3>" + esc(t("obj.checks")) + "</h3><dl class=\"j-classlist\">" + P.CHECKS.map(function (k) { return "<dt>" + esc(t("check." + k)) + "</dt><dd>" + esc(t("checkQ." + k)) + "</dd>"; }).join("") + "</dl>" +
        "<h3>" + esc(t("obj.findings")) + "</h3><dl class=\"j-classlist\">" + P.DIM_KEYS.map(function (d) { return "<dt>" + esc(t("dim." + d)) + "</dt><dd>" + esc(names(P.DIMENSIONS[d], "val." + d + ".")) + "</dd>"; }).join("") + "</dl>" +
        '<div class="j-row j-no-print">' + btn("closeTemplate", t("template.close")) + "</div></article>";
    }
    if (!c.mode) return '<article class="j-card"><p>' + esc(t("panel.noMode")) + "</p></article>";
    var lang = J.i18n.getLang() === "nb" ? "nb-NO" : "en-GB";
    var remaining = P.remaining(c);
    var modeSection = "";
    if (c.mode === "author") {
      modeSection = "<h3>" + esc(t("report.responses")) + prov("judgement") + "</h3>" + (c.objections.length ? "<ol>" + c.objections.map(function (o) {
        return "<li><p><strong>" + esc(t("report.comment")) + ":</strong> " + esc(o.wording || t("report.empty")) + "</p><p><strong>" + esc(o.response.type ? t("rtype." + o.response.type) : t("report.noResponse")) + ":</strong> " + esc(o.response.text) + "</p>" +
          (o.revision.wording ? "<p>" + esc(t("rev.wording")) + ": " + esc(o.revision.wording) + " " + chip(o.revision.verified ? "fact" : "warn", o.revision.verified ? t("report.verified") : t("report.notVerified")) + "</p>" : "") + "</li>";
      }).join("") + "</ol>" : "<p>" + esc(t("report.none")) + "</p>");
    } else if (c.mode === "reviewer") {
      var unsupported = c.objections.filter(function (o) { return o.findings.objection.value === "unsupported" || o.findings.remedy.value === "disproportionate" || o.findings.remedy.value === "unrelated"; });
      modeSection = "<h3>" + esc(t("report.unsupported")) + prov("judgement") + "</h3>" + (unsupported.length ? "<ul>" + unsupported.map(function (o) {
        return "<li><strong>" + esc(objLabel(o.id)) + ":</strong> " + esc(o.wording) + "<br>" + esc(t("obj.smallest")) + ": " + esc(o.smallestRemedy || t("report.empty")) + "</li>";
      }).join("") + "</ul>" : "<p>" + esc(t("report.none")) + "</p>");
    } else {
      modeSection = "<h3>" + esc(t("report.remaining")) + prov("judgement") + "</h3>" + (remaining.length ? "<ul>" + remaining.map(function (o) {
        return "<li><strong>" + esc(objLabel(o.id)) + ":</strong> " + esc(o.wording) + (o.strongest.resolve ? "<br>" + esc(t("strong.resolve")) + ": " + esc(o.strongest.resolve) : "") + "</li>";
      }).join("") + "</ul>" : "<p>" + esc(t("report.none")) + "</p>") +
        "<h3>" + esc(t("recs.heading")) + prov("judgement") + '</h3><p class="j-hint">' + esc(t("recs.never")) + "</p>" + (c.recommendations.length ? '<div class="j-scroll"><table class="j-table"><thead><tr><th scope="col">' + esc(t("recm.report")) + '</th><th scope="col">' + esc(t("recm.value")) + '</th><th scope="col">' + esc(t("recm.rationale")) + '</th><th scope="col">' + esc(t("recm.objections")) + "</th></tr></thead><tbody>" +
          c.recommendations.map(function (r) {
            return "<tr><td>" + esc(r.report) + "</td><td>" + esc(r.recommendation ? t("recv." + r.recommendation) : "–") + "</td><td>" + esc(r.rationale || t("report.empty")) + "</td><td>" + esc(Object.keys(r.objections).filter(function (k) { return r.objections[k]; }).map(objLabel).join(", ")) + "</td></tr>";
          }).join("") + "</tbody></table></div>" : "<p>" + esc(t("report.none")) + "</p>");
    }
    var all = res.checks.slice();
    var open = res.open.slice();
    res.objections.forEach(function (x) {
      x.result.checks.forEach(function (k) { all.push({ id: k.id, params: k.params, obj: x.id }); });
      x.result.open.forEach(function (k) { open.push({ key: k.key, params: k.params, obj: x.id }); });
    });
    function li(x) {
      return "<li>" + (x.obj ? "<strong>" + esc(objLabel(x.obj)) + ":</strong> " : "") + esc(checkText(x)) + "</li>";
    }
    var sources = c.objections.map(function (o) {
      var claim = P.claimOf(c, o);
      return "<tr><td>" + esc(objLabel(o.id)) + "</td><td>" + esc(o.version) + "</td><td>" + esc(claim ? claim.text : "") + "</td><td>" + esc(o.passage) + "</td><td>" + esc(o.wording) + "</td><td>" + esc(o.remedy) + "</td></tr>";
    }).join("");
    return '<article class="j-card j-report" aria-labelledby="rep-h"><p class="j-suite">' + esc(t("app.suite")) + " · " + esc(t("app.module")) + "</p>" +
      '<h2 id="rep-h">' + esc(t("report.heading", { mode: t("mode." + c.mode) })) + (state.rec.title ? ": " + esc(state.rec.title) : "") + "</h2>" +
      '<p class="j-hint">' + esc(t("report.meta", { caseId: c.caseId, date: new Date(state.rec.modified).toLocaleString(lang), version: VERSION, schema: P.SCHEMA, ms: c.manuscript.version || "–" })) + " · " + esc(t("status.label")) + "</p>" +
      '<p class="j-notice">' + esc(t("notice")) + '</p><p class="j-notice">' + esc(t("disclaimer")) + "</p>" +
      "<h3>" + esc(t("report.legend")) + '</h3><ul class="j-legend">' + ["source", "judgement", "check", "open"].map(function (k) { return "<li>" + prov(k) + " " + esc(t("legend." + k)) + "</li>"; }).join("") + "</ul>" +
      "<h3>" + esc(t("report.material")) + prov("source") + "</h3>" + (sources ? '<div class="j-scroll"><table class="j-table"><thead><tr>' + ["obj", "version", "claim", "passage", "wording", "remedy"].map(function (k) { return '<th scope="col">' + esc(t("src." + k)) + "</th>"; }).join("") + "</tr></thead><tbody>" + sources + "</tbody></table></div>" : "<p>" + esc(t("report.none")) + "</p>") +
      "<h3>" + esc(t("report.matrix")) + prov("judgement") + "</h3>" + (c.objections.length ? matrixHTML(c.objections) : "<p>" + esc(t("report.none")) + "</p>") +
      modeSection +
      "<h3>" + esc(t("panel.checks")) + prov("check") + "</h3>" + (all.length ? "<ul>" + all.map(li).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
      "<h3>" + esc(t("panel.open")) + prov("open") + "</h3>" + (open.length ? "<ul>" + open.map(li).join("") + "</ul>" : "<p>" + esc(t("panel.none")) + "</p>") +
      '<p class="j-hint">' + esc(t("report.confidentialNote")) + '</p><p class="j-notice">' + esc(t("notice")) + "</p></article>";
  }

  function aboutHTML() {
    return '<article class="j-card j-about"><h2>' + esc(t("about.heading")) + "</h2>" +
      ["source", "unit", "modes", "checks", "notdo", "memory", "status"].map(function (k) { return "<h3>" + esc(t("about." + k)) + "</h3><p>" + esc(t("about." + k + "Text")) + "</p>" + (k === "source" ? "<p>" + esc(t("about.reference")) + "</p>" : ""); }).join("") +
      "<h3>" + esc(t("obj.findings")) + '</h3><dl class="j-classlist">' + P.DIM_KEYS.map(function (d) { return "<dt>" + esc(t("dim." + d)) + "</dt><dd>" + esc(names(P.DIMENSIONS[d], "val." + d + ".")) + "</dd>"; }).join("") + "</dl>" +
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
  function draw() {
    var res = P.check(data());
    renderChrome();
    if (state.tab === "assess") {
      document.getElementById("j-side").innerHTML = sideHTML();
      document.getElementById("j-form").innerHTML = formHTML(res);
      document.getElementById("j-live").innerHTML = panelHTML(res);
    } else if (state.tab === "report") document.getElementById("panel-report").innerHTML = reportHTML(res);
    else document.getElementById("panel-about").innerHTML = aboutHTML();
  }
  /* While the form is being replaced, a focused field can fire a late "change" event carrying its old value.
     Such events must not write into the record now being shown. */
  function render() {
    rendering = true;
    try {
      draw();
    } finally {
      rendering = false;
    }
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
    document.getElementById("j-live").innerHTML = panelHTML(P.check(data()));
    F.refreshVisibility(document.getElementById("j-form"));
  }

  /* Setting a finding records the inputs it was made on. */
  function stampFor(path) {
    var m = path.match(/^objections\.(\d+)\.findings\.(\w+)\.(value|reason)$/);
    if (!m) return;
    var o = data().objections[Number(m[1])];
    Wk.stamp(o.findings[m[2]], P.findingInputs(data(), o, m[2]));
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
    var structural = el.tagName === "SELECT" || el.type === "radio" || el.type === "checkbox" || /^objections\.\d+\.(passage|wording|version|report|remedy|location|strongest\.grounds)$/.test(path) || /^claims\.\d+\.text$/.test(path);
    refresh(structural && e.type === "change");
  }

  function replaceRecord(rec) {
    state.rec = normalise(rec);
    state.dirty = false;
    state.closed = {};
    state.view = "";
    render();
  }
  function confirmLoss() {
    return !state.dirty || root.confirm(t("rec.confirmReplace"));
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
    var c = data();
    var kind = b.getAttribute("data-kind");
    var i = Number(b.getAttribute("data-i"));
    var makers = { claims: P.newClaim, objections: P.newObjection, recommendations: P.newRecommendation };
    switch (b.getAttribute("data-act")) {
      case "mode":
        c.mode = b.getAttribute("data-mode");
        markDirty();
        render();
        break;
      case "template":
        state.view = "template";
        state.tab = "report";
        render();
        break;
      case "closeTemplate":
        state.view = "";
        state.tab = "assess";
        render();
        break;
      case "add":
        c[kind].push(makers[kind](J.record.uid(kind.slice(0, 3))));
        markDirty();
        render();
        break;
      case "split": {
        var parent = c.objections[i];
        var child = P.newObjection(J.record.uid("obj"));
        ["report", "version", "claimId", "passage", "location", "criterion"].forEach(function (k) { child[k] = parent[k]; });
        child.parentId = parent.id;
        c.objections.splice(i + 1 + c.objections.filter(function (x) { return x.parentId === parent.id; }).length, 0, child);
        markDirty();
        render();
        break;
      }
      case "del":
        if (root.confirm(t("item.confirmDelete"))) {
          var removed = c[kind].splice(i, 1)[0];
          if (kind === "claims") c.objections.forEach(function (o) { if (o.claimId === removed.id) o.claimId = ""; });
          if (kind === "objections") {
            c.objections.forEach(function (o) {
              if (o.sameAs === removed.id) o.sameAs = "";
              if (o.parentId === removed.id) o.parentId = "";
            });
            c.recommendations.forEach(function (r) { delete r.objections[removed.id]; });
          }
          markDirty();
          render();
        }
        break;
      case "confirm": {
        var o = c.objections[i];
        var d = b.getAttribute("data-dim");
        Wk.stamp(o.findings[d], P.findingInputs(c, o, d));
        markDirty();
        render();
        break;
      }
      case "save":
        Wk.save(storeKey(c.mode), state.rec);
        state.dirty = false;
        render();
        J.ui.announce(t("rec.saved"));
        break;
      case "load":
      case "loadMode":
        if (confirmLoss()) {
          var s = Wk.load(storeKey(b.getAttribute("data-mode") || c.mode));
          if (s && s.module === MODULE) replaceRecord(s);
          J.ui.announce(t("rec.loaded"));
        }
        break;
      case "newws":
        if (confirmLoss()) replaceRecord(newRecord(""));
        break;
      case "clear":
        if (root.confirm(t("rec.confirmClear"))) {
          P.MODES.forEach(function (m) { Wk.clear(storeKey(m)); });
          replaceRecord(newRecord(""));
          J.ui.announce(t("rec.cleared"));
        }
        break;
      case "export": {
        var res = P.check(c);
        var derived = { note: "Automatic consistency checks. Recomputed on import; not read back.", checks: res.checks.map(function (x) { return x.id; }) };
        J.ui.download("judicium-prs-" + c.mode + "-" + J.ui.slug(c.caseId || state.rec.title) + ".json", Wk.exportText(state.rec, P.SCHEMA, derived));
        break;
      }
      case "authorExport": {
        var txt = JSON.stringify(P.authorFacing(c, J.i18n.getLang(), state.rec.modified), null, 2);
        document.getElementById("prs-preview").innerHTML = '<p class="j-label">' + esc(t("out.authorPreview")) + '</p><p class="j-hint">' + esc(t("out.authorExcludes")) + '</p><pre class="prs-pre">' + esc(txt) + "</pre>" +
          btn("sendAuthor", t("transfer.download"));
        break;
      }
      case "sendAuthor":
        J.ui.download("judicium-prs-author-facing-" + J.ui.slug(c.caseId) + ".json", JSON.stringify(P.authorFacing(c, J.i18n.getLang(), state.rec.modified), null, 2));
        break;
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
        var ex = P.EXAMPLES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
        var rec = newRecord(ex.data.mode);
        rec.title = ex.title[J.i18n.getLang()] || ex.title.en;
        rec.data = J.record.clone(ex.data);
        replaceRecord(rec);
        break;
      }
      case "preview": {
        var target = b.getAttribute("data-target");
        var withConf = !!(document.getElementById("prs-withconf") && document.getElementById("prs-withconf").checked);
        var payload = JSON.stringify(P.transfer(c, target, withConf), null, 2);
        document.getElementById("prs-preview").innerHTML = '<p class="j-label">' + esc(t("transfer.preview")) + "</p>" +
          '<label class="j-check"><input type="checkbox" id="prs-withconf" data-act="preview" data-target="' + target + '"' + (withConf ? " checked" : "") + "> <span>" + esc(t("transfer.withConf")) + "</span></label>" +
          '<pre class="prs-pre">' + esc(payload) + "</pre>" +
          (target === "warrant-continuity" ? '<p class="j-hint">' + esc(t("transfer.notReadable04")) + "</p>" : target === "question-genealogy" ? '<p class="j-hint">' + esc(t("transfer.notReadable08")) + "</p>" : "") +
          btn("send", t("transfer.download"), ' data-target="' + target + '"');
        break;
      }
      case "send": {
        var tg = b.getAttribute("data-target");
        var wc = !!(document.getElementById("prs-withconf") && document.getElementById("prs-withconf").checked);
        J.ui.download("judicium-transfer-09-to-" + tg + ".json", JSON.stringify(P.transfer(c, tg, wc), null, 2));
        break;
      }
    }
  }

  function onChange(e) {
    if (e.target.id === "j-file") {
      readFile(e.target, function (text) {
        var res = Wk.parse(text, MODULE, P.validate);
        if (!res.ok) return root.alert(t(res.error));
        if (!confirmLoss()) return;
        replaceRecord(res.record);
        J.ui.announce(t("rec.imported"));
      });
      return;
    }
    if (e.target.id === "prs-withconf") return;
    onInput(e);
  }
  function onToggle(e) {
    var d = e.target;
    if (d.hasAttribute && d.hasAttribute("data-obj")) {
      if (d.open) delete state.closed[d.getAttribute("data-obj")];
      else state.closed[d.getAttribute("data-obj")] = true;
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
    state.rec = newRecord("");
    document.addEventListener("input", onInput);
    document.addEventListener("change", onChange);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    document.addEventListener("toggle", onToggle, true);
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

  P.app = { init: init, VERSION: VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
