/*
 * JUDICIUM · Module 04 · Example records (English).
 *
 * "benefit" follows the hypothetical public-benefit case in §5.1 and §7 of Elden (2026).
 * Its five variants separate the outcomes the manuscript distinguishes. Details the manuscript
 * leaves open (who owns the transition, the exact restrictions) are filled in for illustration
 * and marked [illustrative] in the text.
 *
 * All other examples are illustrative applications written for this software.
 * They are not drawn from the manuscript and do not describe real cases.
 */
(function (root) {
  "use strict";
  var W = root.JUDICIUM.wcc;

  function merge(target, src) {
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k]) && target[k] && typeof target[k] === "object") {
        merge(target[k], src[k]);
      } else {
        target[k] = src[k];
      }
    });
    return target;
  }
  function dims(spec) {
    // spec: { dim: [changed, material, note] }; unspecified dims are "no".
    var m = {};
    W.DIMENSIONS.forEach(function (d) {
      var s = spec[d] || ["no", "", ""];
      m[d] = { changed: s[0], material: s[1] || "", note: s[2] || "" };
    });
    return m;
  }
  function caps(v) {
    var c = {};
    W.CAPACITIES.forEach(function (k) {
      c[k] = v;
    });
    return c;
  }
  function wte(id, spec) {
    return merge(W.newWTE(id), spec);
  }

  /* ---------- Public-benefit eligibility (manuscript §5.1, §7) ---------- */
  var benefitBase = {
    original: {
      claim:
        "C0: Within the tested document types and safeguards, the system is sufficiently reliable as an extraction aid for dates, household details and supporting documents in benefit applications.",
      evidence: "E0: An evaluation establishing high extraction accuracy for a specified document set, with defined error-handling procedures.",
      conditions:
        "Tested task: extraction assistance. Specified document set and populations. Defined error-handling process. Human officials remain responsible for legal eligibility determinations. Deployment approved by an authorised committee for extraction assistance.",
      limitations: "Not evaluated for legal interpretation, discretionary exceptions or eligibility recommendations.",
    },
    subsequent: {
      claim:
        "C1: Each approved recommendation has undergone meaningful human review and is sufficiently reliable to support an eligibility decision.",
      decision:
        "Eligibility decisions. Six months after deployment, the model is asked to produce a recommended eligibility outcome, displayed beside the extracted facts; an official records approval.",
      owner: "An official records approval of each recommendation.",
      consequences: "Applicants may be granted or refused a public benefit.",
      recordAsEvidence: "yes",
      recordNote:
        "C1 claims meaningful human review. The approval log records the official's identity, timestamp and release decision. It establishes authorisation; whether it establishes substantive review depends on what the official examined (§7, stage two).",
    },
    materiality: dims({
      proposition: ["yes", "yes", "C1 introduces legal interpretation, discretionary exceptions and a claim about reviewer activity. Extraction accuracy does not establish these (§7)."],
      purpose: ["yes", "yes", "The output is now made to answer an eligibility question rather than an extraction question (§4)."],
      standard: ["yes", "yes", "Statutory eligibility criteria and exceptions now govern the decision."],
      stage: ["yes", "yes", "From extraction aid to recommended eligibility outcome."],
      responsibility: ["yes", "yes", "The validated boundary included human responsibility for legal eligibility determinations. A recommended outcome shifts part of that judgment to the output."],
      conditions: ["no", "", "The model has not changed (§5.1)."],
      setting: ["yes", "no", "A policy unit now relies on the validation team's assessment. This bears on ownership (Stage 6) rather than on what the evidence supports. [illustrative judgment]"],
    }),
    criterion: {
      original: "Accurate extraction from standard application forms.",
      adequate: "no",
      note: "A caseworker notices that the evaluation protocol omits applications involving a particular statutory exception. The system passes every approved metric, but the metric answers the wrong question (§7, stage three).",
    },
  };

  function benefit(id, title, extra) {
    var w = wte(id, JSON.parse(JSON.stringify(benefitBase)));
    w.title = title;
    return merge(w, extra);
  }

  var benefitRecord = {
    title: "Public-benefit eligibility (manuscript §7): five variants",
    wtes: [
      benefit("b1", "A · Approval-centred workflow", {
        responsibility: { ownerIdentified: "no", ownerName: "", existingProcess: "no", existingNote: "The change between teams escapes the existing review trigger (§5.1).", capacities: caps("") },
        decision: { pathway: "approval", authorised: "yes", authorisedBy: "Committee approval of extraction deployment; an official records approval of each recommendation." },
      }),
      benefit("b2", "B · Restricted deployment under acknowledged uncertainty", {
        responsibility: {
          ownerIdentified: "yes",
          ownerName: "Designated eligibility-review office [illustrative]",
          capacities: caps("yes"),
          existingProcess: "no",
        },
        decision: {
          pathway: "uncertainty",
          uncertainty: {
            gap: "Whether the model's recommendations are reliable for eligibility decisions, including the statutory exception omitted from the evaluation protocol.",
            justification: "A backlog means a comprehensive validation cannot be completed immediately. Subject to applicable law, the agency chooses a restricted deployment (§7, stage four).",
            safeguards: "Recommendations remain advisory. Exceptional cases are routed to specialist review. Decisions disclose the limits of model assistance.",
            reassessment: "A defined monitoring period triggers reassessment [length illustrative: three months].",
            accountable: "Head of the eligibility-review office [illustrative]",
          },
          authorised: "yes",
          authorisedBy: "Agency decision on restricted deployment [illustrative]",
        },
      }),
      benefit("b3", "C · Narrowed to nonbinding issue spotting", {
        responsibility: { ownerIdentified: "yes", ownerName: "Service unit lead [illustrative]", capacities: caps("yes"), existingProcess: "no" },
        decision: {
          pathway: "narrow",
          narrowedClaim:
            "The system flags extracted facts that may need a caseworker's attention. It makes no eligibility recommendation, and its output is not cited as evidence for an eligibility decision.",
          narrowedWithin: "yes",
          narrowedNote: "Assumes the flags are derived from extracted facts only. If they involve legal interpretation, answer No. [illustrative judgment]",
          authorised: "yes",
          authorisedBy: "Service unit approval [illustrative]",
        },
      }),
      benefit("b4", "D · Bridge commissioned (hypothetical)", {
        bridge: {
          forms: { validation: true, legal: true },
          description:
            "An evaluation of legal-reasoning errors and exceptional cases, including applications under the omitted statutory exception, together with a legal analysis of the recommendation task and a study of what officials examine before approving a recommendation. [hypothetical: the manuscript says the agency could commission such an evaluation]",
          support:
            "The evaluation tests the recommendation task itself against legally correct outcomes, including the exception, rather than extraction accuracy; the legal analysis fixes the standard the recommendations must meet; the review study shows what the approval log does and does not establish about human review.",
          coverage: { proposition: "yes", purpose: "yes", standard: "yes", stage: "yes", responsibility: "yes", criterion: "yes", record: "yes" },
        },
        responsibility: { ownerIdentified: "yes", ownerName: "Designated eligibility-review office [illustrative]", capacities: caps("yes"), existingProcess: "no" },
        decision: { pathway: "bridge", authorised: "yes", authorisedBy: "Agency approval after the evaluation [illustrative]" },
      }),
      wte("b5", {
        title: "E · Routine reuse within the validated scope",
        original: benefitBase.original,
        subsequent: {
          claim: "In the next quarter, within the same tested document types and safeguards, the system remains a sufficiently reliable extraction aid.",
          decision: "Continued use of extraction assistance; officials remain responsible for eligibility determinations.",
          owner: "Validation team [illustrative]",
          consequences: "As before: extracted facts feed a human eligibility determination.",
          recordAsEvidence: "no",
        },
        materiality: dims({ conditions: ["no", "", "Repetition alone does not make evidence stale (§6)."] }),
        criterion: { original: "Accurate extraction from standard application forms.", adequate: "yes", note: "The task is unchanged." },
        responsibility: { ownerIdentified: "yes", ownerName: "Validation team [illustrative]", capacities: caps("yes"), existingProcess: "yes", existingNote: "The existing assurance record covers routine reuse. [illustrative]" },
        decision: { pathway: "covered", authorised: "yes", authorisedBy: "Original committee approval" },
      }),
    ],
  };

  /* ---------- Illustrative: academic research (two linked transitions) ---------- */
  var research = {
    title: "Illustrative · Academic research: from a pilot finding to sector guidance",
    wtes: [
      wte("r1", {
        title: "Pilot study → grant application",
        original: {
          claim: "In one first-year course at one university, students who used an AI feedback tool revised their essays more extensively than a comparison group.",
          evidence: "A pilot study with two course sections, one semester, non-randomised allocation.",
          conditions: "One course, one institution, one semester; revision extent measured by edit counts.",
          limitations: "Small sample, no randomisation, outcome is revision extent rather than writing quality.",
        },
        subsequent: {
          claim: "The AI feedback tool improves student writing quality.",
          decision: "Whether to fund a scale-up project.",
          owner: "Research council review panel",
          consequences: "Funding allocation; later adoption decisions may cite the funded claim.",
          recordAsEvidence: "no",
        },
        materiality: dims({
          proposition: ["yes", "yes", "Revision extent is not writing quality."],
          generalisation: ["yes", "yes", "One course is generalised to students in general."],
          population: ["yes", "yes", ""],
        }),
        criterion: { original: "Number of edits between drafts.", adequate: "no", note: "Edit counts do not measure quality." },
        responsibility: { ownerIdentified: "yes", ownerName: "Principal investigator", capacities: caps("yes"), existingProcess: "no" },
        decision: { pathway: "", authorised: "unknown" },
      }),
      wte("r2", {
        title: "Grant claim → sector guidance",
        from: "r1",
        original: {
          claim: "The AI feedback tool improves student writing quality.",
          evidence: "The pilot study, as cited in the funded grant application.",
          conditions: "As stated in the grant application.",
          limitations: "",
        },
        subsequent: {
          claim: "Universities should adopt the tool to improve writing instruction across the sector.",
          decision: "National guidance on AI feedback tools in higher education.",
          owner: "Ministry working group",
          consequences: "Procurement and teaching practice across institutions.",
          recordAsEvidence: "yes",
          recordNote: "The guidance cites the grant award and ethics approval as evidence that the claim was vetted.",
        },
        materiality: dims({
          setting: ["yes", "yes", "From one course to all institutions."],
          purpose: ["yes", "yes", "From a research question to a policy recommendation."],
        }),
        criterion: { original: "Number of edits between drafts.", adequate: "no", note: "" },
        responsibility: { ownerIdentified: "unknown", ownerName: "", capacities: caps(""), existingProcess: "unknown" },
        decision: { pathway: "approval", authorised: "yes", authorisedBy: "Grant award; research ethics approval" },
      }),
    ],
  };

  /* ---------- Illustrative: healthcare ---------- */
  var health = {
    title: "Illustrative · Healthcare: a triage model moves to another hospital",
    wtes: [
      wte("h1", {
        title: "Adult emergency department → paediatric emergency department",
        original: {
          claim: "At Hospital A, the triage model identifies adult emergency patients at high risk of deterioration with acceptable sensitivity.",
          evidence: "A retrospective and a prospective evaluation at Hospital A's adult emergency department.",
          conditions: "Adult patients, Hospital A's case mix and recording practices.",
          limitations: "No patients under 18; one site.",
        },
        subsequent: {
          claim: "At Hospital B, the model identifies paediatric emergency patients at high risk of deterioration with acceptable sensitivity.",
          decision: "Whether to use the model to prioritise paediatric triage at Hospital B.",
          owner: "Hospital B clinical director",
          consequences: "Order in which children are seen.",
          recordAsEvidence: "no",
        },
        materiality: dims({
          population: ["yes", "yes", "Children differ physiologically from adults."],
          setting: ["yes", "yes", "Different site, case mix and recording."],
        }),
        criterion: { original: "Sensitivity for deterioration within 24 hours.", adequate: "yes", note: "The same outcome matters for the new decision." },
        bridge: {
          forms: { validation: true, applicability: true },
          description: "A local prospective validation at Hospital B's paediatric emergency department, with age-specific thresholds.",
          support: "It tests the same outcome in the new population and setting, so it bears directly on the subsequent claim.",
          coverage: { population: "yes", setting: "yes" },
        },
        responsibility: { ownerIdentified: "yes", ownerName: "Hospital B clinical director", capacities: caps("yes"), existingProcess: "no" },
        decision: { pathway: "bridge", authorised: "yes", authorisedBy: "Hospital B clinical governance committee" },
      }),
    ],
  };

  /* ---------- Illustrative: education ---------- */
  var education = {
    title: "Illustrative · Education: a text-detection flag used in a misconduct case",
    wtes: [
      wte("e1", {
        title: "Review flag → misconduct evidence",
        original: {
          claim: "The detector flags submissions that merit a closer look by the teacher.",
          evidence: "Vendor evaluation reporting detection rates on a benchmark of English essays.",
          conditions: "Benchmark essays in English; detector used as a prompt for review.",
          limitations: "The vendor states that flags are not proof of misconduct.",
        },
        subsequent: {
          claim: "This student's submission was generated by AI.",
          decision: "Sanction in an academic misconduct case.",
          owner: "Faculty misconduct committee",
          consequences: "Failing grade or suspension for the student.",
          recordAsEvidence: "no",
        },
        materiality: dims({
          proposition: ["yes", "yes", "A prompt for review becomes a finding of fact about one person."],
          standard: ["yes", "yes", "The misconduct standard of proof applies."],
          stage: ["yes", "yes", ""],
          population: ["yes", "yes", "The student writes in a second language; the benchmark was first-language English."],
        }),
        criterion: { original: "Detection rate on a benchmark.", adequate: "no", note: "Says nothing about the error rate for this student's kind of writing." },
        responsibility: { ownerIdentified: "yes", ownerName: "Faculty misconduct committee", capacities: caps("yes"), existingProcess: "no" },
        decision: {
          pathway: "narrow",
          narrowedClaim: "The flag prompted a conversation with the student; it is not cited as evidence in the misconduct decision.",
          narrowedWithin: "yes",
          authorised: "yes",
          authorisedBy: "Faculty procedures",
        },
      }),
    ],
  };

  /* ---------- Illustrative: organisational governance ---------- */
  var governance = {
    title: "Illustrative · Organisational governance: a team dashboard used for individual ratings",
    wtes: [
      wte("g1", {
        title: "Workload planning → individual performance rating",
        original: {
          claim: "The dashboard gives a usable picture of team-level workload for planning purposes.",
          evidence: "Internal pilot comparing dashboard figures with team leads' workload estimates.",
          conditions: "Aggregated team data; planning use only.",
          limitations: "Not tested at the individual level.",
        },
        subsequent: {
          claim: "The dashboard's individual activity figures reflect each employee's performance.",
          decision: "Annual performance ratings.",
          owner: "",
          consequences: "Pay and promotion.",
          recordAsEvidence: "unknown",
        },
        materiality: dims({
          proposition: ["yes", "yes", ""],
          generalisation: ["yes", "unknown", "From team aggregates to individuals."],
          responsibility: ["unknown", "", ""],
        }),
        criterion: { original: "Agreement with team leads' estimates.", adequate: "unknown", note: "" },
        responsibility: { ownerIdentified: "unknown", ownerName: "", capacities: caps(""), existingProcess: "unknown" },
        decision: { pathway: "", authorised: "unknown" },
      }),
    ],
  };

  W.EXAMPLES = [
    { id: "benefit", source: "manuscript", record: benefitRecord },
    { id: "research", source: "illustrative", record: research },
    { id: "health", source: "illustrative", record: health },
    { id: "education", source: "illustrative", record: education },
    { id: "governance", source: "illustrative", record: governance },
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
