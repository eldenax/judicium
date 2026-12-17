/*
 * JUDICIUM · Module 05 · Example records (English).
 *
 * "toeslagen" follows the authors' reading of the Dutch childcare-benefit case in §3 and §4 of
 * Elden & Trncik (2026). That reading is "a qualified inference about reason-integration at the
 * selection stage, subject to the documentary evidence cited" (§3, p. 10). Where the article is
 * silent about a condition, the example records it as "unknown" rather than filling it in.
 * The third audit is the article's own counterfactual (§4, p. 13); it is hypothetical.
 *
 * The other examples are illustrative applications written for this software.
 */
(function (root) {
  "use strict";
  var A = root.JUDICIUM.iaa;

  function audit(id, spec) {
    var a = A.newAudit(id);
    (function merge(t, s) {
      Object.keys(s).forEach(function (k) {
        if (s[k] && typeof s[k] === "object" && !Array.isArray(s[k]) && t[k] && typeof t[k] === "object") merge(t[k], s[k]);
        else t[k] = s[k];
      });
    })(a, spec);
    return a;
  }
  function conds(spec, fallback) {
    var c = {};
    A.CONDITIONS.forEach(function (k) {
      var s = spec[k] || [fallback || "unknown", ""];
      c[k] = { status: s[0], note: s[1] || "" };
    });
    return c;
  }
  var silent = "The article does not discuss this condition for this stage.";

  var toeslagen = {
    title: "Toeslagenaffaire (article §3–§4): selection stage, entitlement stage, repaired variant",
    audits: [
      audit("t1", {
        title: "Selection of applications for intensive review",
        domain: {
          decisionClass: "Selection of childcare-benefit applications for manual review by intensive-supervision teams, on the basis of an algorithmic risk score (2013–2019).",
          institution: "Benefits division of the Dutch Tax and Customs Administration (Belastingdienst/Toeslagen), within its legal mandate.",
          systemRole: "Risk scoring that selected applications for manual review.",
          affected: "Applicants: payment delays of up to several months, benefit reductions, stops and substantial recoveries (§1, citing the documentary sources).",
          bearer: "Within the regular procedure, no site was placed to answer for selections, on the authors' reading.",
        },
        conditions: conds({
          engagement: ["displaced", "Caseworkers received each case with the citizen service number as its only feature and checked the application without knowing why it had been selected or what its risk score was (§1)."],
          continuity: ["displaced", "Staff decided on the file with authority over its outcome but without the grounds of its selection (§3, p. 10)."],
          reflection: ["unknown", silent],
          integration: ["unknown", silent],
          revisability: ["unknown", "Staff had authority over the outcome of the file; whether anyone could withdraw the selection itself is not stated."],
          contestation: ["unknown", silent],
          memory: ["unknown", silent],
        }),
        threshold: {
          site: "no",
          siteName: "",
          reconstruct: "no",
          note: "No site in the regular procedure was placed to weigh the grounds the system supplied against the evidence of the case. The screening team worked outside the regular procedure, and nothing in the accounts makes it a site at which the selection of individual files was reviewed (§3, p. 10).",
        },
        proxies: { records: true, appeal: true, compliance: true },
        proxyNote: "The administration preserved its legal mandate, administrative offices and formal appeal routes (§1).",
        reach: { assess: "no" },
      }),
      audit("t2", {
        title: "Entitlement decisions on selected files",
        domain: {
          decisionClass: "Decisions on entitlement for applications selected for review.",
          institution: "Benefits division of the Dutch Tax and Customs Administration.",
          systemRole: "None at this stage beyond the earlier selection.",
          affected: "Applicants whose entitlement was decided.",
          bearer: "Officials who assessed the application against the statutory requirements.",
        },
        conditions: conds({
          engagement: ["impaired", "Officials assessed the application against the statutory requirements and decided its outcome, though under rules that left little room for contextual weighting (§3, p. 10)."],
          reflection: ["unknown", silent],
          integration: ["unknown", silent],
          continuity: ["unknown", silent],
          revisability: ["present", "Officials decided the outcome (§3, p. 10)."],
          contestation: ["unknown", silent],
          memory: ["unknown", silent],
        }),
        threshold: { site: "yes", siteName: "Officials deciding entitlement", reconstruct: "", note: "The entitlement stage shows impairment rather than non-constitution (§3, p. 10)." },
        reach: { assess: "no" },
      }),
      audit("t3", {
        title: "Repaired selection stage (the article's counterfactual, hypothetical)",
        domain: {
          decisionClass: "Selection of applications for review, after the selection stage has been repaired (hypothetical, §4, p. 13).",
          institution: "Hypothetical repaired selection procedure.",
          systemRole: "Risk model supplying a score and whatever grounds it can supply.",
          affected: "Applicants selected for review.",
          bearer: "A review team that receives the score with the model's grounds, hears the applicant and can withdraw the selection.",
        },
        conditions: conds(
          {
            engagement: ["present", "The team receives the score together with whatever grounds the model supplied (§4)."],
            revisability: ["present", "The team has authority to withdraw the selection (§4)."],
            contestation: ["present", "The team hears the applicant (§4)."],
          },
          "present"
        ),
        threshold: { site: "yes", siteName: "Review team", reconstruct: "yes", note: "In the counterfactual the institutional route has already been repaired (§4). Conditions the article does not name are set to present by that hypothesis." },
        reach: {
          assess: "yes",
          determination:
            "A selection whose grounds lie in interactions among many features of the application, none decisive on its own, for which no model with decomposable grounds would have selected as well. The team can verify every fact in the file and still be unable to say why those facts made it one to select (§4, p. 13). The authors do not claim the model actually used was of this kind.",
          decomposable: "no",
          routes: { selfDerivation: "no", certifyingRecord: "no", decomposition: "no", counterfactual: "no", calibratedExpertise: "no" },
          note: "Additive feature-attribution records fit a decomposable account to grounds that, in this class, do not decompose, so they do not certify themselves (§4, p. 13).",
          reliance: "",
        },
      }),
    ],
  };

  var permits = {
    title: "Illustrative · Municipal permits: a transparent checklist score",
    audits: [
      audit("p1", {
        title: "Prioritising building-permit applications",
        domain: {
          decisionClass: "Ordering of building-permit applications for caseworker review.",
          institution: "A municipal planning office.",
          systemRole: "Computes a published additive checklist score that orders the queue.",
          affected: "Applicants, whose waiting time depends on the order.",
          bearer: "Planning-office caseworkers and the head of permits.",
        },
        conditions: conds({}, "present"),
        threshold: { site: "yes", siteName: "Caseworkers, who see each item of the score and can move an application in the queue", reconstruct: "yes" },
        proxies: { records: true, appeal: true },
        reach: {
          assess: "yes",
          determination: "Placing one application near the end of the queue.",
          decomposable: "yes",
          routes: { selfDerivation: "yes" },
        },
      }),
    ],
  };

  var admissions = {
    title: "Illustrative · University admissions: incomplete information",
    audits: [
      audit("u1", {
        title: "Shortlisting applicants for interview",
        domain: {
          decisionClass: "Shortlisting of master's applicants for interview.",
          institution: "A university admissions office.",
          systemRole: "Ranks applicants and drafts a summary of each file.",
          affected: "Applicants not shortlisted.",
          bearer: "",
        },
        conditions: conds({
          engagement: ["impaired", "Committee members read the generated summaries, not the files, unless a file is flagged."],
          integration: ["present", ""],
        }),
        threshold: { site: "unknown", reconstruct: "unknown" },
        proxies: { explanation: true, signoff: true },
        reach: { assess: "" },
      }),
    ],
  };

  A.EXAMPLES = [
    { id: "toeslagen", source: "article", record: toeslagen },
    { id: "permits", source: "illustrative", record: permits },
    { id: "admissions", source: "illustrative", record: admissions },
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
