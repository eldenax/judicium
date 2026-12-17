/*
 * JUDICIUM core · i18n
 * Minimal string lookup shared by every module. Languages: "en" (English), "nb" (Norwegian Bokmål).
 * Modules register their strings with JUDICIUM.i18n.register(lang, table).
 * Missing Norwegian strings fall back to English, so a gap is visible rather than blank.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var tables = { en: {}, nb: {} };
  var lang = "en";

  function interpolate(s, params) {
    if (!params) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) {
      return params[k] !== undefined ? String(params[k]) : m;
    });
  }

  J.i18n = {
    LANGS: ["en", "nb"],
    register: function (l, table) {
      tables[l] = tables[l] || {};
      Object.keys(table).forEach(function (k) {
        tables[l][k] = table[k];
      });
    },
    setLang: function (l) {
      if (tables[l]) lang = l;
    },
    getLang: function () {
      return lang;
    },
    has: function (key) {
      return key in tables[lang] || key in tables.en;
    },
    t: function (key, params) {
      var s = key in tables[lang] ? tables[lang][key] : key in tables.en ? tables.en[key] : key;
      return interpolate(s, params);
    },
    /* For tests: keys present in English but missing in another language. */
    missing: function (l) {
      return Object.keys(tables.en).filter(function (k) {
        return !(k in (tables[l] || {}));
      });
    },
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
