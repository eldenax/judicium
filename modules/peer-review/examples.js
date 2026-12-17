/*
 * JUDICIUM · Module 09 · example records.
 *
 * "demo" and "narrowed" follow the demonstration case of the development brief (§5), which draws on the
 * committee-minutes example of Elden, "What Peer Review Can Establish About AI-Assisted Claims" (§1).
 * "methods" follows the model-drafted reply in §4 of the manuscript; "withdrawn" follows the passage on
 * the editor's edition (S2) in §5. Quoted wording is taken from those texts. Version labels, report
 * labels and locations are invented for practice and marked as such.
 *
 * The acceptance-test records reproduce the six tests of the brief with constructed material.
 * The findings in the demonstration records are the brief's own judgements, cited; they are examples of
 * user judgements, not outputs of the software.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var P = J.prs;

  function merge(target, src) {
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k]) && target[k] && typeof target[k] === "object") merge(target[k], src[k]);
      else target[k] = src[k];
    });
    return target;
  }
  function build(caseId, mode, spec) {
    var c = P.newCase(caseId, mode);
    c.reminderAck = true;
    var lists = { claims: P.newClaim, objections: P.newObjection, recommendations: P.newRecommendation };
    Object.keys(spec).forEach(function (k) {
      if (lists[k]) c[k] = spec[k].map(function (x) { return merge(lists[k](x.id), x); });
      else if (c[k] && typeof c[k] === "object") merge(c[k], spec[k]);
      else c[k] = spec[k];
    });
    return c;
  }
  function F(value, reason, ref) {
    return { value: value, reason: reason, ref: ref || "" };
  }

  var CLAIM = { id: "c1", text: "The reform suppressed dissent.", location: "Abstract", kind: "empirical" };
  var MS = { label: "Committee minutes study (practice case)", version: "Revised version [invented label]" };
  var STRONGEST = {
    authorClaim: "The reform suppressed dissent: members objected less after it.",
    grounds: "The evidence is a decline in objections recorded in committee minutes. A new recording rule could also account for that decline (brief §5).",
    reviewerReading: "A causal claim about what members did in meetings, not only about what the minutes recorded.",
    whyMatters: "A study of conduct during meetings and a study of how disagreement became visible in the public record make different historical claims (manuscript §1).",
    resolve: "Ask what the authors would report if members continued objecting at the same rate (brief §5).",
  };
  var REVIEW = "The causal claim is unsupported. Interview every committee member.";

  function demoObjections(extra) {
    var a = merge(
      {
        id: "o1a", parentId: "o1", report: "Report A [invented label]", version: "Submitted version [invented label]", claimId: "c1",
        passage: "The reform suppressed dissent.", location: "Abstract", wording: "The causal claim is unsupported.",
        strongest: J.record.clone(STRONGEST),
        findings: {
          reading: F("supported", "The sentence makes a causal claim about the reform's effect on dissent.", "Abstract"),
          objection: F("substantiated", "The first sentence identifies a rival explanation: a new recording rule could also account for the decline (brief §5).", "Abstract; methods"),
          consequence: F("central", "The verb carries the article's conclusion about what members did.", "Abstract"),
        },
        revision: { appears: { abstract: true } },
      },
      extra || {}
    );
    return [
      { id: "o1", report: "Report A [invented label]", version: "Submitted version [invented label]", claimId: "c1", passage: "The reform suppressed dissent.", location: "Abstract", wording: REVIEW, compound: "yes",
        strongest: J.record.clone(STRONGEST) },
      a,
      {
        id: "o1b", parentId: "o1", report: "Report A [invented label]", version: "Submitted version [invented label]", claimId: "c1",
        passage: "The reform suppressed dissent.", location: "Abstract", wording: "Interview every committee member.",
        remedy: "Interview every committee member.", remedyKind: "empirical",
        strongest: J.record.clone(STRONGEST),
        findings: {
          remedy: F("option", "The second sentence requires separate justification. The authors could instead establish consistency of recording, provide independent evidence or narrow the conclusion (brief §5).", "Abstract"),
        },
      },
    ];
  }

  var demo = build("demo-committee-minutes", "editor", {
    manuscript: MS,
    claims: [CLAIM],
    objections: demoObjections({
      response: { type: "agreement", text: "We now acknowledge the change in recording practice." },
      revision: { status: { abstract: "unchanged" } },
      findings: { response: F("open", "If the abstract still says “suppressed dissent”, the original objection remains open (brief §5).", "Abstract") },
    }),
  });

  var narrowed = build("demo-resolved-by-narrowing", "editor", {
    manuscript: MS,
    claims: [CLAIM],
    objections: demoObjections({
      response: { type: "agreement", text: "We now acknowledge the change in recording practice." },
      revision: {
        wording: "Fewer objections appeared in the minutes after the reform.",
        appears: { abstract: true, main: true, conclusion: true },
        status: { abstract: "changed", main: "changed", conclusion: "changed" },
        verified: true,
        verifyLocation: "Abstract, main text and conclusion of the revised version [practice case]",
      },
      findings: { response: F("resolved", "Resolved by narrowing: the record supports the statement and the causal language has been removed throughout (brief §5).", "Abstract; main text; conclusion") },
      uncertainty: "The causal question remains unanswered (brief §5).",
    }),
  });

  var methods = build("variant-methods-only", "editor", {
    manuscript: MS,
    claims: [CLAIM],
    objections: demoObjections({
      response: { type: "agreement", text: "We agree that registration and speech can vary independently. We have clarified the distinction in the methods." },
      revision: { appears: { abstract: true, main: true }, status: { abstract: "unchanged", main: "changed" }, verified: true, verifyLocation: "Methods [practice case]" },
      strongest: merge(J.record.clone(STRONGEST), {
        resolve: "“Please identify the evidence that the reform changed what members said, or amend the abstract and any recommendation that assumes it did” (manuscript §4).",
      }),
    }),
  });

  var withdrawn = build("variant-objection-withdrawn", "editor", {
    manuscript: MS,
    claims: [CLAIM],
    objections: demoObjections({
      response: { type: "rebuttal", text: "[Practice case: the authors supply adequate evidence that the reform suppressed dissent.]" },
      revision: { status: { abstract: "unchanged" } },
      findings: {
        response: F("rebutted", "If the authors supply adequate evidence that the reform suppressed dissent, the editor should withdraw the objection; revision is then inapplicable (manuscript §5).", "Abstract; [location of the new evidence]"),
      },
    }),
  });

  /* Acceptance tests (brief §6), constructed material. */
  var t1 = build("test-1-universal-limited", "reviewer", {
    claims: [{ id: "c", text: "Members objected less after the reform.", location: "Results", kind: "empirical" }],
    objections: [
      { id: "x", report: "Draft report", version: "v1", claimId: "c", location: "Results, para. 2", passage: "In the committee studied, members objected less after the reform.",
        wording: "The authors claim that procedural reforms reduce dissent everywhere.", universal: "yes", limited: "yes" },
    ],
  });
  var t2 = build("test-2-survey-for-concept", "reviewer", {
    claims: [{ id: "c", text: "Recording an objection and voicing one are distinct acts.", location: "Section 2", kind: "conceptual" }],
    objections: [
      { id: "x", report: "Draft report", version: "v1", claimId: "c", location: "Section 2", passage: "Recording an objection and voicing one are distinct acts.",
        wording: "This distinction needs empirical support. Survey committee members.", remedy: "Survey committee members.", remedyKind: "empirical" },
    ],
  });
  var t3 = build("test-3-expand-and-shorten", "editor", {
    claims: [{ id: "c", text: "[Constructed claim]", location: "Methods", kind: "empirical" }],
    objections: [
      { id: "x", report: "Report A", version: "v1", claimId: "c", location: "Methods", wording: "Expand the description of the recording rule.", section: "Methods", direction: "expand" },
      { id: "y", report: "Report B", version: "v1", claimId: "c", location: "Discussion", wording: "Shorten the discussion.", section: "Discussion", direction: "shorten" },
    ],
  });
  var t4 = build("test-4-repeated-assertion", "editor", {
    claims: [{ id: "c", text: "[Constructed claim]", location: "Results", kind: "empirical" }],
    objections: [
      { id: "x", report: "Report A", version: "v1", claimId: "c", location: "Results", wording: "The minutes are unreliable.", confidential: "[Constructed confidential note for the editor.]" },
      { id: "y", report: "Report B", version: "v1", claimId: "c", location: "Results", wording: "The minutes are unreliable.", sameAs: "x", confidential: "[Another constructed confidential note.]" },
    ],
  });
  var t5 = build("test-5-discussion-only", "author", {
    claims: [{ id: "c", text: "The reform suppressed dissent.", location: "Abstract", kind: "empirical" }],
    objections: [
      { id: "x", report: "Report A", version: "v1", claimId: "c", location: "Abstract", passage: "The reform suppressed dissent.", wording: "The causal claim is unsupported.",
        response: { type: "agreement", text: "We have corrected this." },
        revision: { wording: "The minutes record fewer objections after the reform.", appears: { abstract: true, main: true }, status: { abstract: "unchanged", main: "changed" }, verifyLocation: "Discussion" },
        confidential: "[Constructed private note.]" },
    ],
  });

  P.EXAMPLES = [
    { id: "demo", title: { en: "Demonstration: “The reform suppressed dissent” (editor)", nb: "Demonstrasjon: «The reform suppressed dissent» (redaktør)" }, data: demo },
    { id: "narrowed", title: { en: "Demonstration: resolved by narrowing (editor)", nb: "Demonstrasjon: løst ved innsnevring (redaktør)" }, data: narrowed },
    { id: "methods", title: { en: "Variant: clarified in the methods only (manuscript §4)", nb: "Variant: presisert bare i metodedelen (manuskriptet §4)" }, data: methods },
    { id: "withdrawn", title: { en: "Variant: objection withdrawn on evidence (manuscript §5)", nb: "Variant: innvending trukket på grunnlag av evidens (manuskriptet §5)" }, data: withdrawn },
    { id: "t1", title: { en: "Test 1: universal reading of a limited claim (reviewer)", nb: "Test 1: universell lesning av en avgrenset påstand (fagfelle)" }, data: t1 },
    { id: "t2", title: { en: "Test 2: survey requested for a conceptual distinction (reviewer)", nb: "Test 2: spørreundersøkelse for en begrepslig distinksjon (fagfelle)" }, data: t2 },
    { id: "t3", title: { en: "Test 3: expand and shorten, different sections (editor)", nb: "Test 3: utvide og forkorte, ulike avsnitt (redaktør)" }, data: t3 },
    { id: "t4", title: { en: "Test 4: two reports repeat one assertion (editor)", nb: "Test 4: to vurderinger gjentar én påstand (redaktør)" }, data: t4 },
    { id: "t5", title: { en: "Test 5: correction only in the discussion (author)", nb: "Test 5: korreksjon bare i diskusjonen (forfatter)" }, data: t5 },
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
