/*
 * JUDICIUM · Module 07 · example records.
 *
 * "history" follows the history lesson of the manuscript (§1, §6.3, §7). Where the manuscript gives no
 * detail, the field is left empty or marked unresolved. The status chosen for each condition is the
 * software author's reading of the text; the author of the manuscript confirmed these readings on 17 December 2026.
 *
 * The five other records were written for the software. They are illustrative, unvalidated, and describe
 * no real person. Case 5 shows constructive mediation: AI dialogue that strengthens a researcher's own capacities.
 * Example content is in English in both language versions.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var C = J.fc;

  function merge(target, src) {
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k]) && target[k] && typeof target[k] === "object") merge(target[k], src[k]);
      else target[k] = src[k];
    });
    return target;
  }
  function A(id, spec) {
    return merge(C.newAssessment(id), spec);
  }
  function conds(d, i, r, g) {
    return { durability: d, integration: i, restructuring: r, generativity: g };
  }

  /* ---------- the history lesson (§1, §6.3, §7) ---------- */

  var lessonEnv = {
    types: { education: true },
    description: "A history lesson on what a civilian's membership of a political organization establishes about her responsibility for an atrocity (§1).",
    developmental: "School pupils; the teacher's expertise and institutional authority are both in play (§6.2).",
  };
  var p2conds = conds("supported", "supported", "supported", "supported");

  var history = [
    A("hist-0", {
      series: "Both pupils, immediately after the lesson",
      wave: "baseline",
      environment: lessonEnv,
      domain: "Attributing responsibility for an atrocity",
      change: "Both pupils learn from reliable testimony that members of a group committed an atrocity, are horrified, and sign a petition supporting the survivors (§7).",
      behaviourChanged: "yes",
      alternatives: { items: { information: true, learning: true }, note: "Knowing what happened, feeling its gravity and responding well on that occasion are substantial achievements, but do not yet license the conclusion that either pupil has undergone formation (§7)." },
      conditions: {
        durability: { status: "notYet", uncertainty: "What will either pupil take as grounds for judgement when the teacher, the petition and the original witnesses are absent? (§7)" },
        integration: { status: "notYet" },
        restructuring: { status: "insufficient" },
        generativity: { status: "notYet" },
      },
    }),
    A("hist-1", {
      series: "Pupil 1: what the accused knew and did",
      wave: "custom",
      waveLabel: "Later",
      environment: lessonEnv,
      domain: "Attributing responsibility for an atrocity",
      change: "The pupil previously assumed that membership settled the question. She now asks what the civilian knew and what she did (§1).",
      baseline: {
        items: { judgement: "Treated membership as settling responsibility (§1). Treated identification with the accused as grounds to dismiss an accusation (§7)." },
        kind: "",
      },
      behaviourChanged: "yes",
      conditions: {
        durability: {
          status: "insufficient",
          uncertainty: "A single later case cannot establish a lasting change. A teacher would need evidence from new cases over time, including one in which taking the source seriously carries a personal cost (§7).",
        },
        integration: { status: "partial", evidence: "Her identification with her own community and her standard of enquiry now bear on each other: the first no longer settles the second (§7)." },
        restructuring: {
          status: "supported",
          evidence: "The lesson has changed what she sees as calling for enquiry and what could defeat her first judgement (§7).",
        },
        generativity: {
          status: "supported",
          evidence: "Later she encounters an allegation against members of her own community. She asks who was present, which accounts are independent, and what the accused could have known at the time (§7).",
        },
      },
      enactment: { sites: { deliberation: "expressed", conflict: "expressed" }, evidence: "The questions she asks about the allegation against her own community (§7)." },
      adequacy: { verdict: "adequate", reasons: "Only the first pupil has learned to make a distinction on which a just attribution of responsibility depends (§1)." },
    }),
    A("hist-2", {
      series: "Pupil 2: guilt inferred from membership",
      wave: "custom",
      waveLabel: "Later",
      environment: lessonEnv,
      domain: "Attributing responsibility for an atrocity",
      change: "The pupil treats group membership as sufficient evidence of complicity (§7).",
      behaviourChanged: "yes",
      conditions: merge(
        {
          durability: { evidence: "Her reasoning has become durable (§7)." },
          integration: { evidence: "She regards failure to draw the inference as a culpable evasion: the standard now bears on her other commitments (§7)." },
          restructuring: { evidence: "Membership now counts for her as sufficient evidence of complicity (§7)." },
          generativity: { evidence: "She draws the inference without prompting and extends it to unfamiliar groups, and might apply it to her own group (§7)." },
        },
        { durability: { status: "supported" }, integration: { status: "supported" }, restructuring: { status: "supported" }, generativity: { status: "supported" } }
      ),
      enactment: { sites: { deliberation: "expressed", unfamiliar: "expressed" } },
      ownership: {
        answers: { reasons: "yes", withoutReinforcement: "yes" },
        note: "She draws the inference without prompting and regards failure to draw it as a culpable evasion (§7).",
      },
      autonomy: {
        strands: {
          procedural: { status: "notDeficient", evidence: "She had access to objections (§7)." },
          external: { status: "notDeficient", evidence: "She could voice disagreement safely (§7)." },
          competence: { status: "notDeficient", evidence: "She reached her conclusion without pressure (§7)." },
        },
      },
      manipulation: { restricted: "no", bypassing: "no", engaging: "no" },
      adequacy: {
        verdict: "inadequate",
        reasons:
          "The wrong lies in the conclusion she draws from membership. Evidence that some members committed an atrocity establishes neither that this member participated nor that she knew about it (§7). Remedy: work on the inference itself.",
      },
    }),
    A("hist-3", {
      series: "Teacher variant: an exculpatory statement removed",
      wave: "custom",
      waveLabel: "Later",
      environment: lessonEnv,
      domain: "Attributing responsibility for an atrocity",
      change: "The pupils reason carefully from everything the teacher has put before them and condemn the accused (§6.3, §7).",
      behaviourChanged: "yes",
      conditions: {
        durability: { status: "insufficient" },
        integration: { status: "insufficient" },
        restructuring: { status: "insufficient" },
        generativity: {
          status: "partial",
          evidence: "They may acquire a sophisticated, transferable way of interpreting the fragment she permits them to see (§6.3).",
        },
      },
      autonomy: {
        strands: {
          procedural: {
            status: "deficient",
            evidence: "The pupils' conclusion was reached under conditions the teacher had deliberately compromised (§7). Remedy: opening the archive to challenge.",
          },
        },
        developing: "yes",
      },
      manipulation: {
        restricted: "yes",
        bypassing: "no",
        engaging: "yes",
        intention: "yes",
        intentionEvidence: "The teacher privately removes an exculpatory statement from the file because she wants the class to condemn the accused (§7).",
      },
      adequacy: { verdict: "", reasons: "Left open: even if later evidence establishes guilt, the conclusion was reached under compromised conditions (§7)." },
    }),
  ];

  /* ---------- 1 · AI-assisted doctoral researcher (illustrative) ---------- */

  var docEnv = {
    types: { genai: true, education: true },
    description: "Daily use of a general-purpose AI assistant to search literature, summarise papers and draft sections of a doctoral thesis.",
    duration: "18 months",
    frequency: "Daily",
    intensity: "Most reading and first drafts pass through the assistant",
    purpose: "Speed and coverage",
    developmental: "Second-year doctoral researcher, new to the field",
  };
  var doctoral = [
    A("doc-0", {
      series: "Who decides which questions matter",
      wave: "baseline",
      date: "2026-01-15",
      environment: docEnv,
      domain: "Formulating and prioritising research questions",
      change: "Reading priorities increasingly follow the gaps the assistant identifies.",
      baseline: {
        items: {
          problems: "Identified problems from anomalies noticed while reading full papers.",
          relevance: "Judged relevance by the paper's method section.",
          judgement: "Drafted research questions before discussing them with anyone.",
        },
        kind: "contemporaneous",
      },
      behaviourChanged: "yes",
      performance: "improved",
      performanceNote: "More papers covered per week; supervisor reports faster drafts.",
      conditions: { durability: { status: "notYet" }, integration: { status: "insufficient" }, restructuring: { status: "partial", evidence: "Begins to treat ‘not flagged by the assistant’ as a reason to skip a paper." }, generativity: { status: "notYet" } },
    }),
    A("doc-1", {
      series: "Who decides which questions matter",
      wave: "m6",
      date: "2026-07-15",
      environment: docEnv,
      domain: "Formulating and prioritising research questions",
      change: "The researcher now treats the assistant's framing of a literature as the starting point for what counts as a gap.",
      baseline: {
        items: {
          problems: "Identified problems from anomalies noticed while reading full papers.",
          relevance: "Judged relevance by the paper's method section.",
          judgement: "Drafted research questions before discussing them with anyone.",
        },
        kind: "contemporaneous",
      },
      behaviourChanged: "yes",
      performance: "improved",
      performanceNote: "Chapter drafts completed ahead of schedule.",
      alternatives: { items: { assistance: true, optimization: true }, note: "Some of the change may be capacity held by the tool rather than by the researcher." },
      conditions: {
        durability: { status: "partial", evidence: "During a week without access, reading choices still followed the assistant's earlier categories.", uncertainty: "Only one week observed." },
        integration: { status: "supported", evidence: "Choices about method and theory now follow from the gap framing." },
        restructuring: { status: "supported", evidence: "What counts as an important question is now what the assistant's summary marks as under-researched." },
        generativity: { status: "insufficient", alternatives: "The pattern may hold only within the assistant's own categories." },
      },
      enactment: { sites: { perception: "expressed", decisions: "expressed", unfamiliar: "unknown" } },
      ownership: { answers: { reasons: "unknown", explain: "no", withoutReinforcement: "unknown", revise: "no", reflected: "no" } },
      autonomy: {
        strands: {
          procedural: { status: "unresolved" },
          external: { status: "notDeficient", evidence: "The researcher can stop using the assistant at any time; the supervisor does not require it." },
          competence: { status: "deficient", evidence: "Reports no longer trusting own reading of a paper until it has been summarised." },
        },
        developing: "yes",
        developmentalNote: "A novice may reasonably defer in a new field (§6.2). The question is whether reliance is giving way to independent judgement as competence grows.",
      },
      manipulation: { restricted: "yes", bypassing: "no", engaging: "yes", intention: "no", intentionEvidence: "" },
      ai: {
        assess: "yes",
        domains: {
          problem: { direction: "weakened", note: "The assistant increasingly determines which questions deserve attention." },
          attention: { direction: "weakened" },
          interpretation: { direction: "weakened", note: "The assistant's summary sets the initial framework." },
          judgement: { direction: "unclear" },
          resistance: { direction: "unclear" },
          creativity: { direction: "unchanged" },
          responsibility: { direction: "unclear" },
          transfer: { direction: "unclear" },
        },
        comparison: "notCompared",
      },
      curvature: {
        assess: "yes",
        conditions: {
          recursive: { status: "supported", evidence: "Suggestions are built from the researcher's earlier queries." },
          anticipatory: { status: "partial" },
          teleological: { status: "insufficient" },
          opacity: { status: "supported", evidence: "Cannot see how sources are selected or ranked." },
        },
        significance: { scope: "unknown", duration: "yes", displacement: "no" },
        facilitates: { unfamiliar: "yes", disagreement: "no" },
      },
    }),
  ];

  /* ---------- 2 · Algorithmically guided student (illustrative) ---------- */

  var student = [
    A("stu-1", {
      series: "Following the recommended path",
      wave: "m3",
      environment: {
        types: { recommendation: true, education: true },
        description: "An online course platform recommends the next activity from the student's past engagement.",
        duration: "One term",
        frequency: "Several times a week",
        purpose: "Course completion",
        developmental: "First-year undergraduate",
      },
      domain: "Choosing what to study next",
      change: "The student completes more activities and follows the recommended sequence.",
      baseline: { items: { relevance: "Chose activities by the assessment criteria." }, kind: "retrospective" },
      behaviourChanged: "yes",
      performance: "improved",
      performanceNote: "Completion rate rose.",
      alternatives: { items: { reinforcement: true, habituation: true } },
      conditions: {
        durability: { status: "contradicted", evidence: "When recommendations were switched off for a week, the student returned to choosing by the assessment criteria." },
        integration: { status: "insufficient" },
        restructuring: { status: "contradicted", counter: "Asked why an activity mattered, the student still answers by the assessment criteria." },
        generativity: { status: "insufficient" },
      },
      ownership: { answers: { reasons: "no", withoutReinforcement: "no" } },
      autonomy: {
        strands: { procedural: { status: "unresolved" }, external: { status: "unresolved" }, competence: { status: "notDeficient" } },
        developing: "yes",
      },
      manipulation: { restricted: "yes", bypassing: "yes", engaging: "no", intention: "unknown" },
      curvature: {
        assess: "yes",
        conditions: {
          recursive: { status: "supported", evidence: "Recommendations are built from past clicks." },
          anticipatory: { status: "supported", evidence: "Activities outside the predicted path are not shown." },
          teleological: { status: "supported", evidence: "The platform optimises completion, not the student's purposes in the course." },
          opacity: { status: "supported", evidence: "The student cannot see or change how recommendations are made." },
        },
        significance: { scope: "no", duration: "yes", displacement: "no" },
        facilitates: { unfamiliar: "no", disagreement: "no", revision: "no", possibilities: "no", interruption: "no", alternatives: "no" },
      },
    }),
  ];

  /* ---------- 3 · Clinical professional with decision support (illustrative) ---------- */

  var clinical = [
    A("cli-1", {
      series: "Attention to early deterioration",
      wave: "m12",
      environment: {
        types: { professional: true, workplace: true },
        description: "Ward nurse working with an early-warning decision-support system that flags deteriorating patients.",
        duration: "12 months",
        frequency: "Every shift",
        purpose: "Patient safety",
        developmental: "Experienced registered nurse",
      },
      domain: "Recognising early deterioration",
      change: "The nurse now attends to combinations of small changes in observations that she previously treated as noise.",
      baseline: { items: { relevance: "Responded to single abnormal values." }, kind: "mixed" },
      behaviourChanged: "yes",
      performance: "improved",
      performanceNote: "Earlier escalation, recorded in audit.",
      conditions: {
        durability: { status: "supported", evidence: "During a two-day system outage she escalated two patients on the same combined signs." },
        integration: { status: "supported", evidence: "Weighs the combined signs against workload and patients' own reports." },
        restructuring: { status: "supported", evidence: "Small concurrent changes now count as a reason to act." },
        generativity: { status: "partial", evidence: "Applied the pattern to a patient group the system does not cover.", uncertainty: "One instance." },
      },
      enactment: { sites: { perception: "expressed", decisions: "expressed", unfamiliar: "expressed" } },
      ownership: { answers: { reasons: "yes", explain: "yes", withoutReinforcement: "yes", revise: "yes", reflected: "unknown" } },
      autonomy: {
        strands: {
          procedural: { status: "notDeficient", evidence: "The system's criteria were explained in training." },
          external: { status: "notDeficient", evidence: "She can override alerts and record why." },
          competence: { status: "notDeficient" },
        },
      },
      manipulation: { restricted: "no", bypassing: "no", engaging: "no" },
      adequacy: { verdict: "adequate", reasons: "Consistent with the ward's clinical guidance [illustrative]." },
      ai: {
        assess: "yes",
        domains: { attention: { direction: "strengthened" }, judgement: { direction: "unchanged" }, transfer: { direction: "strengthened" } },
        assisted: "Escalation times within protocol.",
        unassisted: "Slower manual early-warning scoring during the outage.",
        comparison: "lower",
        why: "Lost practice in manual score calculation, which the system performs.",
        affectsJudgement: "no",
      },
    }),
  ];

  /* ---------- 4 · Personalised religious environment (illustrative) ---------- */

  var religious = [
    A("rel-1", {
      series: "Prayer guided by a devotional app",
      wave: "m6",
      environment: {
        types: { religious: true, recommendation: true },
        description: "A devotional app suggests daily readings and prayers from the user's past engagement and mood check-ins.",
        duration: "6 months",
        frequency: "Daily",
        purpose: "Daily prayer",
        developmental: "Adult member of a congregation",
      },
      domain: "What the person brings to prayer",
      change: "Prayer is increasingly ordered by the mood categories the app offers.",
      behaviourChanged: "yes",
      conditions: {
        durability: { status: "insufficient" },
        integration: { status: "insufficient" },
        restructuring: { status: "partial", evidence: "Readings that do not match the current mood are skipped as ‘not for today’." },
        generativity: { status: "notYet" },
      },
      ownership: { answers: { reasons: "yes", withoutReinforcement: "unknown" } },
      autonomy: {
        strands: {
          procedural: { status: "unresolved", evidence: "How readings are selected is not disclosed." },
          external: { status: "notDeficient", evidence: "Weekly worship and a study group offer other ways of reading." },
          competence: { status: "notDeficient" },
        },
      },
      manipulation: { restricted: "yes", bypassing: "unknown", engaging: "no", intention: "unknown" },
      curvature: {
        assess: "yes",
        conditions: {
          recursive: { status: "supported" },
          anticipatory: { status: "supported", evidence: "Readings outside the predicted mood are not offered." },
          teleological: { status: "partial", evidence: "The app reports engagement streaks; unclear whether these displace the user's purposes." },
          opacity: { status: "supported" },
        },
        significance: { scope: "no", duration: "yes", displacement: "no" },
        facilitates: { unfamiliar: "no", disagreement: "no", revision: "no", possibilities: "no", interruption: "no", alternatives: "yes" },
        note: "The congregation provides the alternatives the app does not.",
        theology:
          "[Illustrative user text] I read the narrowing with the manuscript's discussion of communal interruption (SC §8): the study group is where I meet readings I would not choose. This is an interpretation, not a finding of the instrument.",
      },
    }),
  ];

  /* ---------- 5 · Developing independent researcher: constructive mediation (illustrative) ---------- */

  var resEnv = {
    types: { genai: true },
    description: "Uses an AI system as a sparring partner: asks it to argue against her drafts and to propose rival explanations, then decides which objections stand.",
    duration: "3 months",
    frequency: "Two or three sessions a week",
    intensity: "Drafts are always written first without the system",
    purpose: "Testing arguments before supervision",
    developmental: "Early-career researcher moving towards independence",
  };
  var resBase = {
    items: {
      explanations: "Considered rival explanations only when a reviewer raised them.",
      disagreement: "Treated disagreement as something to rebut.",
      mistakes: "Recognised mistakes mainly through supervisor comments.",
    },
    kind: "contemporaneous",
  };
  var researcher = [
    A("res-0", {
      series: "Seeking out the strongest objection",
      wave: "baseline",
      date: "2026-02-01",
      environment: resEnv,
      domain: "Evaluating rival explanations in her own research",
      change: "Begins asking for objections before submitting a draft.",
      baseline: resBase,
      behaviourChanged: "yes",
      performance: "unchanged",
      conditions: { durability: { status: "notYet" }, integration: { status: "notYet" }, restructuring: { status: "insufficient" }, generativity: { status: "notYet" } },
    }),
    A("res-1", {
      series: "Seeking out the strongest objection",
      wave: "m3",
      date: "2026-05-01",
      environment: resEnv,
      domain: "Evaluating rival explanations in her own research",
      change: "She now treats an unexamined rival explanation as a defect in her own argument, whether or not anyone will ask.",
      baseline: resBase,
      behaviourChanged: "yes",
      performance: "declined",
      performanceNote: "Fewer pages per week; drafts take longer.",
      conditions: {
        durability: { status: "supported", evidence: "On a field trip without the system she listed rivals for each finding in her notes." },
        integration: { status: "supported", evidence: "Weighs speed of publication against completeness of the argument and can say what she gives up." },
        restructuring: { status: "supported", evidence: "An unaddressed rival explanation now counts for her as a reason not to submit." },
        generativity: { status: "supported", evidence: "Reviewing a paper outside her field, she identified a rival explanation the authors had missed." },
        alternatives: "",
      },
      enactment: { sites: { deliberation: "expressed", decisions: "expressed", unfamiliar: "expressed", conflict: "expressed" } },
      ownership: {
        answers: { reasons: "yes", explain: "yes", withoutReinforcement: "yes", revise: "yes", reflected: "yes" },
        note: "Applies the standard to an ungraded blog post; can say when exhaustive rival-checking would be disproportionate.",
      },
      autonomy: {
        strands: {
          procedural: { status: "notDeficient", evidence: "Chose the practice herself and can see the system's suggestions in full." },
          external: { status: "notDeficient", evidence: "Can stop at any time; the supervisor neither requires nor discourages it." },
          competence: { status: "notDeficient", evidence: "Rejects about half the system's objections, with reasons." },
        },
        developing: "yes",
        developmentalNote: "Reliance is giving way to her own judgement as competence grows.",
      },
      manipulation: { restricted: "no", bypassing: "no", engaging: "no" },
      adequacy: { verdict: "adequate", reasons: "Consistent with the norms of her discipline [illustrative]." },
      ai: {
        assess: "yes",
        domains: {
          problem: { direction: "unchanged", note: "She formulates the questions; the system responds." },
          attention: { direction: "strengthened" },
          interpretation: { direction: "unchanged", note: "Her draft sets the initial framework." },
          judgement: { direction: "strengthened" },
          resistance: { direction: "strengthened", note: "Recognises and rejects persuasive but irrelevant objections." },
          creativity: { direction: "strengthened", note: "Generates rivals the system did not suggest." },
          responsibility: { direction: "strengthened" },
          transfer: { direction: "strengthened" },
        },
        comparison: "higher",
        unassisted: "Lists rival explanations unprompted.",
      },
    }),
  ];

  C.EXAMPLES = [
    { id: "history", mode: "educator", title: { en: "The history lesson (manuscript §§1, 6.3, 7)", nb: "Historietimen (manuskriptet §§ 1, 6.3, 7)" }, assessments: history },
    { id: "doctoral", mode: "individual", title: { en: "1 · AI-assisted doctoral researcher (illustrative)", nb: "1 · KI-assistert doktorgradsstipendiat (illustrerende)" }, assessments: doctoral },
    { id: "student", mode: "educator", title: { en: "2 · Algorithmically guided student (illustrative)", nb: "2 · Algoritmisk veiledet student (illustrerende)" }, assessments: student },
    { id: "clinical", mode: "individual", title: { en: "3 · Clinician with decision support (illustrative)", nb: "3 · Kliniker med beslutningsstøtte (illustrerende)" }, assessments: clinical },
    { id: "religious", mode: "individual", title: { en: "4 · Personalised religious environment (illustrative)", nb: "4 · Personalisert religiøst miljø (illustrerende)" }, assessments: religious },
    { id: "researcher", mode: "individual", title: { en: "5 · Developing independent researcher (illustrative)", nb: "5 · Forsker på vei mot selvstendighet (illustrerende)" }, assessments: researcher },
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
