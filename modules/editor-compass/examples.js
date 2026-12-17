/*
 * JUDICIUM · Module 03 · example record.
 * Built from the manuscript's own invented committee study (M9, §3–5): the "second exchange", in which a
 * model-drafted reply clarifies the methods but leaves "suppressed" in the abstract. Quoted wording is the
 * manuscript's; the rest is invented for this example. No real journal, manuscript or person is described.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var E = J.edc;

  function use(id, o) { return Object.assign(E.newUse(id), o); }
  var c = E.newCase("example-committee");
  c.manuscript = { title: "Invented example: a study of committee minutes before and after a procedural reform", version: "First revision" };
  c.sentence = {
    text: "The reform suppressed dissent.",
    location: "Abstract, final sentence",
    claim: "That the reform changed what members said in meetings, not only what the minutes record.",
  };
  Object.assign(c.objection, {
    wording: "After the reform, members had to ask for an objection to be entered in the minutes. The decline in recorded objections may reflect the new recording rule rather than a decline in objections voiced.",
    grounds: "The dated instructions for the secretary differ between the two periods.",
    by: "Reviewer 2",
    status: "condition",
    undertakes: "establishes",
  });
  c.warrant = {
    inference: "From fewer recorded objections per meeting to fewer objections voiced by members.",
    difficulty: "Ten voiced objections with four entered on request, and four voiced objections all entered, produce the same later count. The minutes cannot tell these histories apart.",
    difference: "The abstract, the discussion and the recommendation describe members' conduct, not only the record.",
  };
  c.stopping = {
    evidence: "An independent and comparable record of speech across the reform.",
    narrowing: "Limiting the conclusion to objections recorded in approved minutes.",
    furtherIssue: "",
  };
  c.capacities = {
    reconstruction: { shown: "evident", where: "Reply letter, point 1", note: "The reply identifies the recording rule as the step in dispute." },
    discrimination: { shown: "evident", where: "Reply letter, point 1; methods, revised", note: "\u201cWe agree that registration and speech can vary independently.\u201d" },
    defense: { shown: "notEvident", where: "", note: "No evidence that the reform changed what members said." },
    revision: { shown: "notEvident", where: "", note: "The abstract retains \u201csuppressed\u201d." },
  };
  c.uses = [
    use("use-1", { location: "Abstract, final sentence", wording: "The reform suppressed dissent.", depends: "yes", state: "inconsistent" }),
    use("use-2", { location: "Discussion", wording: "Cites the episode as an example of procedural reforms making members reluctant to speak.", depends: "yes", state: "inconsistent" }),
    use("use-3", { location: "Recommendation", wording: "Advises other committees to abolish formal requests for entry because doing so would encourage participation.", depends: "yes", state: "unverified" }),
    use("use-4", { location: "Methods", wording: "Explains the recording rule for each period.", depends: "no", state: "" }),
  ];
  Object.assign(c.closure, {
    decision: "open",
    fact: "Evidence that the reform changed what members said, or an amended abstract, discussion and recommendation.",
    relyOnProduction: "no",
    letter: "Your reply accepts that the rule for recording objections changed, but the abstract still attributes a decline in speech to the reform. Could the same counts have arisen with unchanged speech? Please supply evidence for the causal claim or confine the finding to the rule and the recorded counts. I will close this objection once the abstract, discussion and recommendation consistently reflect the evidence you supply.",
  });
  Object.assign(c.attribution, { discrepancy: "no" });
  c.editorial = { preparedBy: "Handling editor (invented)", aiUse: "None recorded in this invented example." };

  E.EXAMPLES = [
    {
      id: "committee",
      title: { en: "Invented example: \u201csuppressed dissent\u201d, after a reply that clarified only the methods", nb: "Oppdiktet eksempel: \u00absuppressed dissent\u00bb, etter et svar som bare presiserte metodedelen" },
      data: c,
    },
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
