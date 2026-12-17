/*
 * JUDICIUM · Module 01 · Academic Claim Builder
 * Pure logic for a structured worksheet. The user writes every thesis, premise, objection, statement
 * and claim; the software only checks the worksheet for consistency and lays out what the user wrote.
 * It never drafts content, never supplies a source and never judges whether an argument is sound.
 *
 * Source: the author's three Claude skills in eldenax/claim-builder (commit 0ee4c2c):
 *   skills/build-argument/SKILL.md (BA), skills/state-contribution/SKILL.md (SC),
 *   skills/map-claims-to-sources/SKILL.md (MC). Mapping in METHODOLOGY-01.md.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var C = (J.acb = J.acb || {});

  C.SCHEMA = "acb-1";
  C.MODULE = "academic-claim-builder";
  /* BA §2: kinds of claim. */
  C.KINDS = ["conceptual", "normative", "empirical", "metaphysical", "interpretive"];
  /* BA §3: what supports a premise. */
  C.SUPPORT = ["definition", "intuition", "empirical", "argument"];
  /* BA §3: the inference. */
  C.INFERENCE = ["deductive", "abductive", "inductive", "analogical"];
  /* SC §1: kinds of contribution. */
  C.CONTRIB = ["thesis", "argument", "objection", "distinction", "application", "reinterpretation", "evidence"];
  /* MC §1: claim types, and §2: statuses. */
  C.TYPES = ["E", "A", "Q", "D", "N", "C"];
  C.STATUS = ["covered", "check", "missing", "notneeded"];
  C.MARK_SOURCE = "[SOURCE NEEDED]";
  C.MARK_ADDED = "[added premise]";
  C.MARK_CHECK = "[CHECK]";
  C.MARK_NOVELTY = "[CHECK: novelty against the wider literature]";

  function uid(p) {
    return J.record && J.record.uid ? J.record.uid(p) : p + "-" + Math.random().toString(36).slice(2, 9);
  }
  function blank(v) {
    return v == null || String(v).trim() === "";
  }

  C.newTerm = function (id) { return { id: id || uid("term"), term: "", definition: "" }; };
  C.newPremise = function (id) { return { id: id || uid("p"), text: "", support: "", supportNote: "", needsSource: "", sourceId: "", citation: "", added: false }; };
  C.newObjection = function (id) { return { id: id || uid("obj"), target: "", text: "", reply1: "", reply2: "", concedes: "", concession: "", attribution: "", attributionChecked: false }; };
  C.newCandidate = function (id) { return { id: id || uid("cand"), kind: "", text: "", passage: "", argued: "", noveltyCited: "", beyondCited: false, matters: "" }; };
  C.newRow = function (id) { return { id: id || uid("row"), claim: "", type: "", citation: "", sourceId: "", locator: "", status: "", seen: false, reason: "", note: "", lookup: "", depends: false }; };
  C.newSource = function (id) { return { id: id || uid("src"), author: "", title: "", date: "", identifier: "", locator: "", from08: false }; };

  C.newCase = function (caseId) {
    return {
      caseId: caseId,
      origin: { caseId: "", approved: false, question: "" },
      claim: { stated: "", ambiguous: "", readings: "", chosen: "", thesis: "", kind: "", scope: "" },
      terms: [],
      premises: [C.newPremise("p-1"), C.newPremise("p-2")],
      conclusion: "",
      inference: { kind: "", form: "" },
      objections: [],
      verdict: { weightiest: "", weakest: "", strengthen: "" },
      candidates: [],
      contribution: { main: "", framing: "", mismatch: "", oneSentence: "", paragraph: "", abstract: "", notClaimed: "" },
      sources: [],
      rows: [],
    };
  };

  /* Sentence count used only to compare with the lengths the skill asks for (IC1-5). A full stop, question
     or exclamation mark followed by a space or the end ends a sentence; common abbreviations do not. */
  C.sentences = function (text) {
    var s = String(text || "").trim();
    if (!s) return 0;
    s = s.replace(/\b(e\.g|i\.e|cf|etc|vs|al|pp?|ch|sec|no|vol|ed|eds|f\.eks|bl\.a|jf|ca|s)\./gi, "$1");
    s = s.replace(/\b[A-Z]\./g, "X"); /* initials */
    var m = s.match(/[.!?]+(?=\s|$)/g);
    return m ? m.length : 1;
  };

  function premiseNo(c, id) {
    var i = c.premises.map(function (p) { return p.id; }).indexOf(id);
    return i < 0 ? null : "P" + (i + 1);
  }
  C.premiseNo = premiseNo;
  function hasSource(c, x) {
    return !blank(x.citation) || (!blank(x.sourceId) && c.sources.some(function (s) { return s.id === x.sourceId; }));
  }

  /* Claim–source map rules (MC §2). Returns the problems with one row, as check ids. */
  C.rowChecks = function (c, r) {
    var out = [];
    var cited = hasSource(c, r);
    if ((r.type === "A" || r.type === "Q") && !cited && r.status && r.status !== "missing") out.push("M1");
    if (r.type === "Q" && cited && blank(r.locator) && r.status === "covered") out.push("M2");
    if (r.status === "covered" && !r.seen) out.push("M3");
    if (r.status === "covered" && !cited) out.push("M4");
    if (r.status === "notneeded" && r.type !== "N" && r.type !== "C") out.push("M5");
    if (r.status === "notneeded" && blank(r.reason)) out.push("M6");
    if (r.status === "missing" && cited) out.push("M7");
    if (r.status === "check" && !cited) out.push("M8");
    return out;
  };

  C.counts = function (c) {
    var n = { covered: 0, check: 0, missing: 0, notneeded: 0, unset: 0 };
    c.rows.forEach(function (r) { n[C.STATUS.indexOf(r.status) >= 0 ? r.status : "unset"]++; });
    return n;
  };
  /* MC §3 "Highest priority": Missing and Check items, those the argument depends on first, in worksheet order. */
  C.priority = function (c) {
    var open = c.rows.filter(function (r) { return r.status === "missing" || r.status === "check"; });
    return open.filter(function (r) { return r.depends; }).concat(open.filter(function (r) { return !r.depends; }));
  };

  C.check = function (c) {
    var checks = [], open = [];
    var cl = c.claim;
    /* Stage 1 · claim and thesis (BA §1–2) */
    if (blank(cl.stated)) open.push({ key: "out.stated" });
    if (cl.ambiguous === "yes" && blank(cl.chosen)) checks.push({ id: "B1" });
    if (blank(cl.thesis)) open.push({ key: "out.thesis" });
    else if (C.sentences(cl.thesis) > 1) checks.push({ id: "B2" });
    if (!cl.kind) open.push({ key: "out.kind" });
    if (blank(cl.scope)) open.push({ key: "out.scope" });
    c.terms.forEach(function (t, i) { if (!blank(t.term) && blank(t.definition)) checks.push({ id: "B3", params: { term: t.term } }); });

    /* Stage 2 · argument (BA §3) */
    var filled = c.premises.filter(function (p) { return !blank(p.text); });
    if (!filled.length) open.push({ key: "out.premises" });
    if (blank(c.conclusion)) open.push({ key: "out.conclusion" });
    if (!c.inference.kind) open.push({ key: "out.inference" });
    c.premises.forEach(function (p, i) {
      var no = "P" + (i + 1);
      if (blank(p.text)) return;
      if (C.sentences(p.text) > 1) checks.push({ id: "A1", params: { p: no } });
      if (!p.support) open.push({ key: "out.support", params: { p: no } });
      if (p.needsSource === "yes" && !hasSource(c, p)) checks.push({ id: "A2", params: { p: no } });
    });
    if (c.inference.kind === "deductive" && blank(c.inference.form)) open.push({ key: "out.form" });

    /* Stage 3 · objections (BA §4) */
    var objs = c.objections.filter(function (o) { return !blank(o.text); });
    if (objs.length < 2) open.push({ key: "out.objections" });
    if (objs.length > 3) checks.push({ id: "O5", params: { n: objs.length } });
    c.objections.forEach(function (o, i) {
      var n = i + 1;
      if (blank(o.text)) return;
      if (!o.target) open.push({ key: "out.target", params: { n: n } });
      else if (o.target !== "inference" && !premiseNo(c, o.target)) checks.push({ id: "O1", params: { n: n } });
      if (blank(o.reply1) && blank(o.reply2)) checks.push({ id: "O2", params: { n: n } });
      if (o.concedes === "yes" && blank(o.concession)) checks.push({ id: "O3", params: { n: n } });
      if (!o.concedes && !(blank(o.reply1) && blank(o.reply2))) open.push({ key: "out.concedes", params: { n: n } });
      if (!blank(o.attribution) && !o.attributionChecked) checks.push({ id: "O4", params: { n: n } });
    });

    /* Stage 4 · verdict (BA §5) */
    var v = c.verdict;
    if (!v.weightiest) open.push({ key: "out.weightiest" });
    else if (!premiseNo(c, v.weightiest)) checks.push({ id: "V1" });
    if (blank(v.weakest)) open.push({ key: "out.weakest" });
    if (blank(v.strengthen)) open.push({ key: "out.strengthen" });

    /* Stage 5 · contribution (SC) */
    var cands = c.candidates.filter(function (x) { return !blank(x.text); });
    if (!cands.length) open.push({ key: "out.candidates" });
    c.candidates.forEach(function (x, i) {
      var n = i + 1;
      if (blank(x.text)) return;
      if (!x.kind) open.push({ key: "out.candKind", params: { n: n } });
      if (blank(x.passage)) checks.push({ id: "K1", params: { n: n } });
      if (x.argued === "no") checks.push({ id: "K2", params: { n: n } });
      if (!x.argued) open.push({ key: "out.argued", params: { n: n } });
    });
    var k = c.contribution;
    var main = c.candidates.filter(function (x) { return x.id === k.main; })[0];
    if (!k.main) open.push({ key: "out.main" });
    else if (!main) checks.push({ id: "K3" });
    else if (main.argued === "no") checks.push({ id: "K4" });
    if (k.mismatch === "yes") checks.push({ id: "K5" });
    if (blank(k.oneSentence)) open.push({ key: "out.oneSentence" });
    else if (C.sentences(k.oneSentence) > 1) checks.push({ id: "K6" });
    var np = C.sentences(k.paragraph);
    if (blank(k.paragraph)) open.push({ key: "out.paragraph" });
    else if (np < 3 || np > 5) checks.push({ id: "K7", params: { n: np } });
    var na = C.sentences(k.abstract);
    if (blank(k.abstract)) open.push({ key: "out.abstract" });
    else if (na > 3) checks.push({ id: "K8", params: { n: na } });
    if (blank(k.notClaimed)) open.push({ key: "out.notClaimed" });
    else if (C.sentences(k.notClaimed) > 2) checks.push({ id: "K9" });

    /* Stage 6 · claim–source map (MC) */
    if (!c.rows.length) open.push({ key: "out.rows" });
    c.rows.forEach(function (r, i) {
      var n = i + 1;
      if (blank(r.claim)) return;
      if (!r.type) open.push({ key: "out.rowType", params: { n: n } });
      if (!r.status) open.push({ key: "out.rowStatus", params: { n: n } });
      C.rowChecks(c, r).forEach(function (id) { checks.push({ id: id, params: { n: n } }); });
      if (r.status === "missing" && blank(r.lookup)) open.push({ key: "out.lookup", params: { n: n } });
    });

    if (c.origin.question && !c.origin.approved) checks.push({ id: "T1" });

    return { checks: checks, open: open, counts: C.counts(c), priority: C.priority(c) };
  };

  /* The argument laid out in the skill's output format (BA, "Output format"), using only the user's own words.
     Empty fields stay empty; the markers are the skill's. labels: translated field names. */
  C.layout = function (c, L) {
    var lines = [];
    lines.push(L.thesis + ": " + (c.claim.thesis || "").trim(), "");
    c.premises.forEach(function (p, i) {
      if (blank(p.text)) return;
      lines.push("P" + (i + 1) + ". " + p.text.trim() + (p.added ? " " + C.MARK_ADDED : ""));
    });
    lines.push("C.  " + (c.conclusion || "").trim());
    var form = c.inference.kind ? L.inference[c.inference.kind] + (blank(c.inference.form) ? "" : " (" + c.inference.form.trim() + ")") : "";
    lines.push(L.form + ": " + form, "", L.support);
    c.premises.forEach(function (p, i) {
      if (blank(p.text)) return;
      var src = srcText(c, p);
      var bits = [p.support ? L.supportKind[p.support] : "", (p.supportNote || "").trim(), src].filter(Boolean).join(" · ");
      lines.push("- P" + (i + 1) + ": " + bits + (p.needsSource === "yes" && !hasSource(c, p) ? " " + C.MARK_SOURCE : ""));
    });
    var objs = c.objections.filter(function (o) { return !blank(o.text); });
    if (objs.length) {
      lines.push("", L.objections);
      objs.forEach(function (o, i) {
        var tgt = o.target === "inference" ? L.inferenceTarget : premiseNo(c, o.target) || "?";
        var attr = blank(o.attribution) ? "" : " (" + o.attribution.trim() + (o.attributionChecked ? "" : " " + C.MARK_CHECK) + ")";
        lines.push(i + 1 + ". " + L.against + " " + tgt + ": " + o.text.trim() + attr);
        [o.reply1, o.reply2].filter(function (r) { return !blank(r); }).forEach(function (r) { lines.push("   " + L.reply + ": " + r.trim()); });
        if (o.concedes === "yes") lines.push("   " + L.concedes + ": " + (o.concession || "").trim());
      });
    }
    var v = c.verdict;
    var verdict = [v.weightiest && premiseNo(c, v.weightiest) ? L.weightiest + ": " + premiseNo(c, v.weightiest) + "." : "", (v.weakest || "").trim(), (v.strengthen || "").trim()].filter(Boolean).join(" ");
    lines.push("", L.verdict + ": " + verdict);
    return lines.join("\n");
  };
  function srcText(c, x) {
    var s = c.sources.filter(function (y) { return y.id === x.sourceId; })[0];
    var a = s ? C.sourceLabel(s) : "";
    var b = (x.citation || "").trim();
    return [a, b].filter(Boolean).join("; ");
  }
  C.sourceText = srcText;
  C.sourceLabel = function (s) {
    return [s.author, s.date ? "(" + s.date + ")" : "", s.title].filter(function (x) { return !blank(x); }).join(" ") + (blank(s.locator) ? "" : ", " + s.locator);
  };

  /* Transfer from Module 08 (judicium-transfer). Returns an error key or the data to merge. */
  C.readTransfer = function (obj) {
    if (!obj || obj.format !== "judicium-transfer") return { error: "transfer.notTransfer" };
    if (obj.to !== C.MODULE || obj.from !== "question-genealogy") return { error: "transfer.wrongTarget" };
    if (typeof obj.question !== "string" || !Array.isArray(obj.evidence)) return { error: "transfer.malformed" };
    return {
      origin: { caseId: String(obj.caseId || ""), approved: !!obj.approved, question: obj.question },
      sources: obj.evidence.filter(function (e) { return e && typeof e === "object"; }).map(function (e) {
        var s = C.newSource();
        ["author", "title", "date", "identifier", "locator"].forEach(function (k) { s[k] = typeof e[k] === "string" ? e[k] : ""; });
        s.from08 = true;
        return s;
      }),
    };
  };
  C.applyTransfer = function (c, t) {
    c.origin = t.origin;
    var key = function (s) { return [s.author, s.title, s.date, s.identifier, s.locator].join("|"); };
    var have = c.sources.map(key);
    t.sources.forEach(function (s) { if (have.indexOf(key(s)) < 0) c.sources.push(s); });
    return c;
  };

  C.validate = function (data) {
    if (!data || typeof data !== "object") return "import.noData";
    if (!data.claim || typeof data.claim !== "object") return "import.malformed";
    var arrays = ["terms", "premises", "objections", "candidates", "sources", "rows"];
    for (var i = 0; i < arrays.length; i++) if (data[arrays[i]] !== undefined && !Array.isArray(data[arrays[i]])) return "import.malformed";
    return null;
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
