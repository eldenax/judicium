/*
 * JUDICIUM · Module 02 · example records.
 * Both examples are invented to show how the compass works. They describe no real person, work or institution.
 * "University of Example" and "Example Assistant" are placeholders, not real names.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var A = J.auc;

  function build(caseId, spec) {
    var c = A.newCase(caseId);
    Object.keys(spec).forEach(function (k) {
      if (k === "uses") Object.keys(spec.uses).forEach(function (id) { Object.assign(c.uses[id], { on: true }, spec.uses[id]); });
      else Object.assign(c[k], spec[k]);
    });
    return c;
  }

  A.EXAMPLES = [
    {
      id: "article",
      title: { en: "Invented example: an article with editing and a literature search", nb: "Oppdiktet eksempel: en artikkel med språkvask og litteratursøk" },
      data: build("example-article", {
        work: { kind: "article", title: "" },
        tools: { Claude: true },
        uses: {
          lang: { own: "main", trans: "partly" },
          lit: { own: "substantial", trans: "partly" },
          ref: { own: "main", trans: "mostly" },
        },
        declaration: { format: "standard" },
      }),
    },
    {
      id: "thesis",
      title: { en: "Invented example: a thesis with delegated drafting and sensitive data", nb: "Oppdiktet eksempel: en avhandling med delegert tekstutkast og sensitive opplysninger" },
      data: build("example-thesis", {
        institution: { name: "University of Example", pref1: "Example Assistant", pref2: "", norms: true },
        work: { kind: "thesis", title: "" },
        tools: { ChatGPT: true },
        uses: {
          draft: { own: "material", trans: "mostly" },
          code: { own: "much", trans: "none", sens: true },
          resp: { own: "substantial", trans: "full" },
        },
        declaration: { format: "detailed" },
      }),
    },
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
