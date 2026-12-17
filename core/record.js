/*
 * JUDICIUM core · assessment records
 * One JSON format shared by every module, so records can be exported, re-imported,
 * versioned and (later) passed between modules.
 *
 * {
 *   "format": "judicium-record", "formatVersion": 1,
 *   "module": "<module id>", "moduleVersion": "<semver>",
 *   "id", "title", "created", "modified", "lang",
 *   "data": { ...module-specific, supplied by the user... },
 *   "derived": { ...software-generated, recomputed on import, never trusted from file... },
 *   "versions": [ { "at", "note", "data" } ]
 * }
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});

  var FORMAT = "judicium-record";
  var FORMAT_VERSION = 1;

  function now() {
    return new Date().toISOString();
  }
  function uid(prefix) {
    return (prefix || "r") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }
  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  J.record = {
    FORMAT: FORMAT,
    FORMAT_VERSION: FORMAT_VERSION,
    uid: uid,
    clone: clone,

    create: function (module, moduleVersion, data, title) {
      var t = now();
      return {
        format: FORMAT,
        formatVersion: FORMAT_VERSION,
        module: module,
        moduleVersion: moduleVersion,
        id: uid("rec"),
        title: title || "",
        created: t,
        modified: t,
        lang: (J.i18n && J.i18n.getLang()) || "en",
        data: data,
        versions: [],
      };
    },

    touch: function (rec) {
      rec.modified = now();
    },

    /* Save the current data as a named version. Versions are immutable snapshots. */
    snapshot: function (rec, note) {
      rec.versions.push({ at: now(), note: note || "", data: clone(rec.data) });
      rec.modified = now();
    },

    /* Restore a version. The current state is snapshotted first, so nothing is lost. */
    restore: function (rec, index, autoNote) {
      var v = rec.versions[index];
      if (!v) return false;
      J.record.snapshot(rec, autoNote || "");
      rec.data = clone(v.data);
      return true;
    },

    serialise: function (rec, derived) {
      var out = clone(rec);
      if (derived) out.derived = derived;
      return JSON.stringify(out, null, 2);
    },

    /*
     * Parse and check an imported file. Returns { ok, record } or { ok:false, error }.
     * error is an i18n key. "derived" is always discarded: classifications are recomputed.
     */
    parse: function (text, expectedModule) {
      var obj;
      try {
        obj = JSON.parse(text);
      } catch (e) {
        return { ok: false, error: "import.notJson" };
      }
      if (!obj || obj.format !== FORMAT) return { ok: false, error: "import.notJudicium" };
      if (typeof obj.formatVersion !== "number" || obj.formatVersion > FORMAT_VERSION)
        return { ok: false, error: "import.newerFormat" };
      if (expectedModule && obj.module !== expectedModule) return { ok: false, error: "import.otherModule" };
      if (!obj.data || typeof obj.data !== "object") return { ok: false, error: "import.noData" };
      delete obj.derived;
      if (!Array.isArray(obj.versions)) obj.versions = [];
      return { ok: true, record: obj };
    },

    /* Browser-local persistence. Nothing leaves the device. */
    store: {
      save: function (key, rec) {
        try {
          root.localStorage.setItem(key, JSON.stringify(rec));
          return true;
        } catch (e) {
          return false;
        }
      },
      load: function (key) {
        try {
          var s = root.localStorage.getItem(key);
          return s ? JSON.parse(s) : null;
        } catch (e) {
          return null;
        }
      },
      clear: function (key) {
        try {
          root.localStorage.removeItem(key);
        } catch (e) {
          /* ignore */
        }
      },
    },
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
