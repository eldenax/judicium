/*
 * JUDICIUM core · workspace helpers for modules whose briefs require in-memory work by default
 * (Modules 08 and 09): explicit save, clear session, export metadata, validated import,
 * and marking of judgements whose inputs have changed.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});

  /* Small deterministic string hash (FNV-1a, 32 bit). Used only to notice that inputs changed. */
  function hash(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ("0000000" + h.toString(16)).slice(-8);
  }
  function sig(value) {
    return hash(JSON.stringify(value === undefined ? null : value));
  }

  /* Coerce every leaf of an imported value to plain data. Strings stay strings; anything that is not
     a string, number, boolean, array or plain object is dropped. Imported text is always rendered escaped. */
  function plain(x, depth) {
    depth = depth || 0;
    if (depth > 12) return null;
    if (x === null) return null;
    if (typeof x === "string") return x;
    if (typeof x === "number") return isFinite(x) ? x : null;
    if (typeof x === "boolean") return x;
    if (Array.isArray(x)) return x.map(function (v) { return plain(v, depth + 1); });
    if (typeof x === "object") {
      var o = {};
      Object.keys(x).forEach(function (k) {
        if (k === "__proto__" || k === "constructor" || k === "prototype") return;
        o[k] = plain(x[k], depth + 1);
      });
      return o;
    }
    return null;
  }

  /* Fill missing keys of target from a template, recursively, and coerce types to the template's. */
  function conform(target, template) {
    if (!target || typeof target !== "object" || Array.isArray(target)) target = {};
    Object.keys(template).forEach(function (k) {
      var t = template[k];
      var v = target[k];
      if (Array.isArray(t)) target[k] = Array.isArray(v) ? v : [];
      else if (t && typeof t === "object") target[k] = conform(v, t);
      else if (typeof t === "string") target[k] = v == null ? t : typeof v === "string" ? v : String(v);
      else if (typeof t === "boolean") target[k] = typeof v === "boolean" ? v : t;
      else if (v === undefined) target[k] = t;
    });
    return target;
  }

  J.workspace = {
    sig: sig,
    plain: plain,
    conform: conform,

    /* Export: the record plus the identifying metadata the briefs require. */
    exportText: function (rec, schemaVersion, derived) {
      var out = J.record.clone(rec);
      out.schemaVersion = schemaVersion;
      out.language = (J.i18n && J.i18n.getLang()) || "en";
      out.caseId = (rec.data && rec.data.caseId) || rec.id;
      out.revisionDate = rec.modified;
      if (derived) out.derived = derived;
      return JSON.stringify(out, null, 2);
    },

    /* Parse and validate an import. Returns { ok, record } or { ok:false, error }. */
    parse: function (text, module, validate) {
      var res = J.record.parse(text, module);
      if (!res.ok) return res;
      var rec = plain(res.record);
      delete rec.derived;
      var err = validate ? validate(rec.data) : null;
      if (err) return { ok: false, error: err };
      return { ok: true, record: rec };
    },

    /* Explicit browser storage. Nothing is written unless the user asks. */
    save: function (key, rec) {
      return J.record.store.save(key, rec);
    },
    load: function (key) {
      return J.record.store.load(key);
    },
    clear: function (key) {
      J.record.store.clear(key);
    },

    /* A judgement records the signature of the inputs it was made on. If the inputs change, it needs review. */
    stamp: function (judgement, inputs) {
      judgement.basis = sig(inputs);
      return judgement;
    },
    stale: function (judgement, inputs) {
      return !!(judgement && judgement.basis && judgement.basis !== sig(inputs));
    },
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
