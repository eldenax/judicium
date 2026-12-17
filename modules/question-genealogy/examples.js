/*
 * JUDICIUM · Module 08 · example records.
 *
 * "worked" follows the worked example in the author's development brief. The brief names three leads
 * (testimony, delegated expertise, authorship) but no works, so they are entered as unverified leads
 * with [SOURCE NEEDED] in place of an author and title. No passage, date or search is invented.
 *
 * The other records reproduce the five acceptance tests of the brief. Their sources are labelled as
 * constructed test material, not as real works.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var Q = J.rqg;

  function merge(target, src) {
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k]) && target[k] && typeof target[k] === "object") merge(target[k], src[k]);
      else target[k] = src[k];
    });
    return target;
  }
  function build(caseId, spec) {
    var c = Q.newCase(caseId);
    var lists = { sources: Q.newSource, links: Q.newLink, searches: Q.newSearch, positions: Q.newPosition, revisions: Q.newRevision };
    Object.keys(spec).forEach(function (k) {
      if (lists[k]) c[k] = spec[k].map(function (x) { return merge(lists[k](x.id), x); });
      else if (c[k] && typeof c[k] === "object") merge(c[k], spec[k]);
      else c[k] = spec[k];
    });
    return c;
  }
  function testSource(id, author, date, terminology, paraphrase) {
    return { id: id, author: author, title: "[Constructed test source]", date: date, access: "inspected", terminology: terminology || "", paraphrase: paraphrase || "" };
  }

  var worked = build("worked-ai-disclosure", {
    question: {
      original: "Does an AI disclosure establish that the author judged the evidence?",
      prompted: "Journals increasingly require authors to disclose the use of AI tools.",
      premise: "That a statement about tool use can show something about the author's judgement.",
      answer: "An account of what a disclosure reports, and of what further evidence would show that the author judged the evidence.",
      components: { descriptive: true, conceptual: true },
      compound: "yes",
    },
    revisions: [
      {
        id: "rev1",
        text: "Under what conditions does an author's response to a counterexample provide evidence that the author can revise an AI-assisted inference?",
        reason: "Separates reporting tool use from the author's ability to defend an inference (development brief, worked example).",
        part: true,
      },
    ],
    sources: [
      { id: "lead1", author: "[SOURCE NEEDED]", title: "Lead: testimony", access: "lead", terminology: "testimony", paraphrase: "Named as a lead in the brief. No work identified or inspected." },
      { id: "lead2", author: "[SOURCE NEEDED]", title: "Lead: delegated expertise", access: "lead", terminology: "delegated expertise", paraphrase: "Named as a lead in the brief. No work identified or inspected." },
      { id: "lead3", author: "[SOURCE NEEDED]", title: "Lead: authorship", access: "lead", terminology: "authorship", paraphrase: "Named as a lead in the brief. No work identified or inspected." },
    ],
  });

  var sameAnswer = build("test-1-same-answer", {
    question: { original: "When is an algorithmic recommendation contestable?", answer: "Conditions under which an affected person can obtain and challenge the grounds of the recommendation." },
    sources: [testSource("t1a", "Author A", "2019", "challengeability", "Asks when an automated recommendation is challengeable: when an affected person can obtain and challenge its grounds.")],
    comparison: {
      closest: "t1a",
      ownTranslated: "When can an affected person obtain and challenge the grounds of an automated recommendation?",
      priorTranslated: "When can an affected person obtain and challenge the grounds of an automated recommendation?",
      same: { object: "yes", distinction: "yes", evidence: "yes", answer: "yes" },
    },
  });

  var sharedWord = build("test-2-shared-word", {
    question: { original: "Who is responsible for an error in an AI-assisted report?" },
    sources: [
      testSource("t2a", "Author B", "2015", "responsibility", "Uses “responsibility” for liability to sanction after harm."),
      testSource("t2b", "Author C", "2021", "responsibility", "Uses “responsibility” for the capacity to answer for one's reasons."),
    ],
    links: [
      { id: "t2l", from: "t2a", to: "t2b", type: "terminology", oldTerm: "responsibility", newTerm: "responsibility", continuity: "different", passage: "[Test passages: B, ch. 2; C, §3.]", reason: "The same word names liability in B and answerability in C." },
    ],
  });

  var parallel = build("test-3-earlier-parallel", {
    question: { original: "Can a reviewer's request for more data be disproportionate?" },
    sources: [
      testSource("t3a", "Author D", "2010", "proportionality", "Introduces a proportionality test for reviewers' requests."),
      testSource("t3b", "Author E", "2016", "proportionality", "Applies D's test to qualitative studies."),
      testSource("t3c", "Author F", "1994", "adequacy of requests", "Proposes a similar test, independently; not cited by D or E."),
    ],
    links: [
      { id: "t3l1", from: "t3a", to: "t3b", type: "influence", passage: "[Test passage: E, p. 3, quoting D.]", trace: "E cites D.", reason: "E adopts D's test explicitly." },
      { id: "t3l2", from: "t3a", to: "t3b", type: "terminology", oldTerm: "proportionality", newTerm: "proportionality", continuity: "continuous", passage: "[Test passage: E, p. 3.]", reason: "E uses D's term with D's meaning." },
    ],
  });

  var passage = build("test-4-passage", {
    question: { original: "Did early work on peer review anticipate the problem of compound objections?" },
    sources: [
      testSource("t4a", "Author G", "1988", "compound objections"),
      testSource("t4b", "Author H", "2005", "split comments"),
    ],
    links: [
      { id: "t4l", from: "t4a", to: "t4b", type: "antecedent", passage: "[Test passage: G, p. 12.]", reason: "G treats the same problem earlier; influence is left open." },
    ],
  });

  var empty = build("test-5-no-sources", {
    question: { original: "Has anyone asked whether disclosure statements change how reviewers read a manuscript?" },
    findings: { extension: { on: true, reason: "No earlier work was found." } },
  });

  Q.EXAMPLES = [
    { id: "worked", title: { en: "Worked example: AI disclosure and the author's judgement", nb: "Gjennomarbeidet eksempel: KI-erklæring og forfatterens vurdering" }, data: worked },
    { id: "t1", title: { en: "Test 1: two names, identical answer conditions", nb: "Test 1: to navn, identiske svarbetingelser" }, data: sameAnswer },
    { id: "t2", title: { en: "Test 2: “responsibility” for different objects", nb: "Test 2: «ansvar» om ulike ting" }, data: sharedWord },
    { id: "t3", title: { en: "Test 3: an earlier uncited parallel", nb: "Test 3: en tidligere parallell uten henvisning" }, data: parallel },
    { id: "t4", title: { en: "Test 4: a relationship and its only passage", nb: "Test 4: en forbindelse og dens eneste passasje" }, data: passage },
    { id: "t5", title: { en: "Test 5: no sources", nb: "Test 5: ingen kilder" }, data: empty },
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
