/*
 * JUDICIUM · Module 01 · example record.
 * Invented to show how the worksheet works. The argument continues the question of the Module 08 worked
 * example. No reference is invented: sources the argument would need are marked [SOURCE NEEDED].
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var C = J.acb;

  function fill(maker, id, o) { return Object.assign(maker(id), o); }
  var c = C.newCase("example-disclosure");
  Object.assign(c.claim, {
    stated: "Saying that you used AI does not show that you judged the evidence yourself.",
    ambiguous: "yes",
    readings: "(a) A disclosure is no evidence at all of the author's judgement. (b) A disclosure is not sufficient evidence of the author's judgement.",
    chosen: "(b): a disclosure is not sufficient evidence.",
    thesis: "An AI-use disclosure statement is not, by itself, sufficient evidence that the author exercised independent judgement over the evidence for the paper's claims.",
    kind: "conceptual",
    scope: "All disclosure statements that report tool use without describing checks; necessarily, given what such statements report.",
  });
  c.terms = [fill(C.newTerm, "term-1", { term: "independent judgement", definition: "The author's own assessment of whether the evidence supports each claim, made and able to be defended without relying on the tool's output." })];
  c.premises = [
    fill(C.newPremise, "p-1", { text: "A disclosure statement reports which tools were used and for what.", support: "definition", supportNote: "What journal disclosure templates ask for.", needsSource: "yes" }),
    fill(C.newPremise, "p-2", { text: "Reporting which tools were used and for what does not report whether the author assessed the evidence.", support: "intuition", supportNote: "Two authors can give the same report while one checked every claim and the other checked none.", needsSource: "no" }),
    fill(C.newPremise, "p-3", { text: "A statement that does not report X is not, by itself, sufficient evidence of X.", support: "definition", supportNote: "", needsSource: "no", added: true }),
  ];
  c.conclusion = "An AI-use disclosure statement is not, by itself, sufficient evidence that the author exercised independent judgement over the evidence.";
  c.inference = { kind: "deductive", form: "" };
  c.objections = [
    fill(C.newObjection, "obj-1", { target: "p-2", text: "Disclosure templates often include a sentence in which the author takes responsibility for the content, and that sentence does report judgement.", reply1: "Taking responsibility is a commitment, not a report that the assessment took place.", concedes: "yes", concession: "Some templates go beyond reporting use; the thesis is limited to statements that do not describe checks." }),
    fill(C.newObjection, "obj-2", { target: "inference", text: "In practice readers treat disclosure as evidence of care, so it functions as evidence whatever it reports.", reply1: "How readers treat a statement does not change what it reports; the thesis concerns sufficiency, not use.", concedes: "no" }),
  ];
  c.verdict = { weightiest: "p-2", weakest: "P1 depends on what disclosure templates actually ask for, which needs a source.", strengthen: "A survey of journal disclosure templates showing what they ask authors to report." };
  c.candidates = [
    fill(C.newCandidate, "cand-1", { kind: "distinction", text: "Distinguishes reporting tool use from reporting the author's assessment of the evidence.", passage: "Section 2 [illustrative]", argued: "yes", noveltyCited: "[CHECK]", beyondCited: false, matters: "Moves the debate on AI disclosure from whether to disclose to what a disclosure can establish." }),
    fill(C.newCandidate, "cand-2", { kind: "thesis", text: "Journals should require authors to describe their checks.", passage: "Conclusion [illustrative]", argued: "no", noveltyCited: "", matters: "" }),
  ];
  Object.assign(c.contribution, {
    main: "cand-1",
    framing: "The introduction presents the policy recommendation as the main contribution.",
    mismatch: "yes",
    oneSentence: "This paper argues that an AI-use disclosure statement is not, by itself, sufficient evidence that the author judged the evidence.",
    paragraph: "",
    abstract: "",
    notClaimed: "The paper does not claim that disclosure is worthless or that authors who use AI judge the evidence less carefully.",
  });
  c.rows = [
    fill(C.newRow, "row-1", { claim: "Journal disclosure templates ask which tools were used and for what.", type: "E", citation: "", status: "missing", lookup: "A survey or sample of journal author guidelines on AI disclosure. [SOURCE NEEDED]", depends: true }),
    fill(C.newRow, "row-2", { claim: "A named author holds that disclosure makes the author answerable.", type: "A", citation: "[SOURCE NEEDED]", status: "check", seen: false, note: "Attribution not confirmed.", depends: false }),
    fill(C.newRow, "row-3", { claim: "Reporting use is not reporting assessment.", type: "N", status: "notneeded", reason: "Argued in the text (P2)." }),
  ];

  C.EXAMPLES = [{ id: "disclosure", title: { en: "Invented example: what an AI disclosure establishes", nb: "Oppdiktet eksempel: hva en KI-erklæring viser" }, data: c }];
})(typeof globalThis !== "undefined" ? globalThis : this);
