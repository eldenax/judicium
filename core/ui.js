/*
 * JUDICIUM core · small DOM helpers shared by modules.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  J.ui = {
    esc: esc,

    /* Read a dotted path ("decision.uncertainty.gap") from an object. */
    get: function (obj, path) {
      return path.split(".").reduce(function (o, k) {
        return o == null ? undefined : o[k];
      }, obj);
    },
    set: function (obj, path, value) {
      var keys = path.split(".");
      var last = keys.pop();
      var target = keys.reduce(function (o, k) {
        if (o[k] == null || typeof o[k] !== "object") o[k] = {};
        return o[k];
      }, obj);
      target[last] = value;
    },

    download: function (filename, text, type) {
      var blob = new Blob([text], { type: type || "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
        a.remove();
      }, 0);
    },

    /* Announce a short message to screen readers and sighted users. */
    announce: function (msg) {
      var el = document.getElementById("j-status");
      if (!el) return;
      el.textContent = "";
      setTimeout(function () {
        el.textContent = msg;
      }, 30);
    },

    slug: function (s) {
      return (
        String(s || "")
          .toLowerCase()
          .replace(/[^a-z0-9æøå]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 50) || "record"
      );
    },
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
