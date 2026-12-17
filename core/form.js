/*
 * JUDICIUM core · form builders.
 * Each field carries data-path, a dotted path into the item being edited, so one input handler
 * can update any module's data. Labels are passed already translated.
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var esc = function (s) {
    return J.ui.esc(s);
  };

  J.form = {
    /* getItem: function returning the object the paths are relative to. */
    create: function (getItem, t) {
      function val(path) {
        var v = J.ui.get(getItem(), path);
        return v == null ? "" : v;
      }
      function idOf(path) {
        return "f-" + path.replace(/\./g, "-");
      }
      return {
        text: function (path, label, hint, opts) {
          opts = opts || {};
          var id = idOf(path);
          var h = hint ? '<p class="j-hint" id="' + id + '-h">' + esc(hint) + "</p>" : "";
          var d = hint ? ' aria-describedby="' + id + '-h"' : "";
          var input = opts.line
            ? '<input type="text" id="' + id + '" data-path="' + path + '" value="' + esc(val(path)) + '"' + d + ">"
            : '<textarea id="' + id + '" data-path="' + path + '"' + d + ' rows="' + (opts.rows || 3) + '">' + esc(val(path)) + "</textarea>";
          return '<label for="' + id + '">' + esc(label) + "</label>" + h + input;
        },
        /* values: [[value, label], ...] */
        choice: function (path, label, hint, values, cls) {
          var name = "r-" + path.replace(/\./g, "-");
          var v = val(path);
          return (
            '<fieldset class="j-q' + (cls ? " " + cls : "") + '"><legend class="j-label">' + esc(label) + "</legend>" +
            (hint ? '<p class="j-hint">' + esc(hint) + "</p>" : "") +
            '<div class="j-choice">' +
            values
              .map(function (x) {
                return '<label><input type="radio" name="' + name + '" data-path="' + path + '" value="' + x[0] + '"' + (v === x[0] ? " checked" : "") + "> " + esc(x[1]) + "</label>";
              })
              .join("") +
            "</div></fieldset>"
          );
        },
        yesNo: function (path, label, hint, cls) {
          return this.choice(path, label, hint, [["yes", t("ans.yes")], ["no", t("ans.no")], ["unknown", t("ans.unknown")]], cls);
        },
        check: function (path, label, hint) {
          return (
            '<label class="j-check"><input type="checkbox" data-path="' + path + '"' + (val(path) ? " checked" : "") + "> <span>" + esc(label) +
            (hint ? ' <span class="j-hint">' + esc(hint) + "</span>" : "") + "</span></label>"
          );
        },
        showIf: function (path, value, inner) {
          var on = String(val(path)) === String(value);
          return '<div data-show-path="' + path + '" data-show-val="' + value + '"' + (on ? "" : " hidden") + ">" + inner + "</div>";
        },
        stage: function (id, title, intro, body) {
          return (
            '<section class="j-card j-stage" id="' + id + '" aria-labelledby="' + id + '-h">' +
            '<h2 id="' + id + '-h">' + esc(title) + "</h2>" +
            (intro ? '<p class="j-intro">' + esc(intro) + "</p>" : "") +
            body +
            "</section>"
          );
        },
        /* Re-evaluate every showIf block after a change. */
        refreshVisibility: function (rootEl) {
          (rootEl || document).querySelectorAll("[data-show-path]").forEach(function (el) {
            el.hidden = String(val(el.getAttribute("data-show-path"))) !== el.getAttribute("data-show-val");
          });
        },
      };
    },
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
