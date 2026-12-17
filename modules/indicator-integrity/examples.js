/*
 * JUDICIUM · Module 06 · example records.
 *
 * "equal" and "near" follow the acceptance tests in the author's development brief for Module 06,
 * which cite §4.3 and §4.4 of the manuscript. Details the brief does not give are left empty.
 * The manuscript itself has not been seen; these examples should be checked against it.
 *
 * "extensions" holds the six further applications named in the brief. They were written for the
 * software, are unvalidated, and require domain-specific evaluation.
 *
 * The three hypothetical cases of manuscript §6 (protected areas, phosphorus, tree canopy) are not
 * included yet: the brief names them but does not describe them.
 */
(function (root) {
  "use strict";
  var J = root.JUDICIUM;
  var I = J.iic;

  function merge(target, src) {
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k]) && target[k] && typeof target[k] === "object") merge(target[k], src[k]);
      else target[k] = src[k];
    });
    return target;
  }
  function use(id, spec, rivals) {
    var u = merge(I.newUse(id, id + "-r1"), spec);
    u.rivals = (rivals || [{}]).map(function (r, i) {
      return merge(I.newRival(id + "-r" + (i + 1)), r);
    });
    return u;
  }

  var equal = {
    title: "Equal predictions: school routes and shade (brief, citing §4.3)",
    uses: [
      use(
        "eq1",
        {
          title: "Placing shade on a new school path",
          indicator: {
            measure: "Whether a school route passes the pedestrian screening rule.",
            objective: "Routes that children will actually use.",
            criterion: "The route passes the screening rule.",
          },
          achievement: {
            result: "Earlier school routes passed the pedestrian screening rule.",
            targetMet: "yes",
            conditions: "The earlier routes and the conditions under which they were screened.",
          },
          inference: {
            claims: { adequacy: true, expansion: true },
            h1: "Use of the new path will be high, as the rule's earlier success is taken to show. Site A then gives 600 child-minutes of shade and site B gives 400.",
          },
          decision: { what: "Whether to place shade at site A or site B on the new path." },
        },
        [
          {
            account: "Use of the new path will be low. Site A then gives 120 child-minutes of shade; site B still gives 400.",
            basis: "Both accounts predict the complete earlier record equally well (brief, §4.3).",
            relevant: "yes",
            changes: "yes",
            tolerance: "50 child-minutes. Under the rival, site B is better by 280, well beyond the tolerance, so the rival matters.",
            mode: "qualitative",
            qual: "equal",
            reasons: "Both accounts predict the complete earlier record equally well under the original design.",
            distinguish: "A count of use on the new path.",
            collected: "no",
          },
        ]
      ),
    ],
  };

  var near = {
    title: "Near equality: LR = 1.0125 (brief, citing §4.4)",
    uses: [
      use(
        "ne1",
        {
          title: "Calculation demonstration",
          indicator: { measure: "[Not specified in the brief]", objective: "[Not specified in the brief]" },
          achievement: { result: "The recorded achievement E under the original design D.", targetMet: "yes" },
          inference: {
            claims: { adequacy: true, continued: true },
            h1: "H₁: the account supporting the proposed use of the indicator.",
            claimedFactor: "2",
            claimSource: "The institution states that the achievement doubled the odds in favour of H₁.",
          },
        },
        [
          {
            account: "H₂: a credible rival account with materially different decision implications.",
            basis: "[Not specified in the brief]",
            relevant: "yes",
            changes: "yes",
            mode: "numeric",
            p1: "0.81",
            p2: "0.80",
            strength: "slight",
            reasons: "Inputs of 0.81 and 0.80 give LR = 1.0125: slight support for H₁ (brief, §4.4).",
          },
        ]
      ),
    ],
  };

  function ext(id, title, measure, objective, h1, rival, basis) {
    return use(
      id,
      {
        title: title + " [illustrative extension, unvalidated]",
        indicator: { measure: measure, objective: objective },
        inference: { claims: { adequacy: true, continued: true }, h1: h1 },
      },
      [{ account: rival, basis: basis + " [Illustrative; requires domain-specific evaluation.]", relevant: "yes" }]
    );
  }

  var extensions = {
    title: "Illustrative extensions beyond sustainability (unvalidated)",
    uses: [
      ext(
        "x1",
        "Academic publishing",
        "Publication counts.",
        "Research quality.",
        "Rising publication counts show that the count tracks research quality, so it can continue to guide hiring.",
        "Counts rose because incentives rewarded volume and splitting of results, which would raise counts whether or not quality rose.",
        "Incentive effects on publication behaviour are a recognised alternative explanation."
      ),
      ext(
        "x2",
        "Higher education",
        "Completion rates.",
        "Student learning.",
        "Higher completion shows that the rate tracks learning, so funding can follow it.",
        "Completion rose because assessment requirements were eased, which would raise completion without more learning.",
        "Changes in assessment practice can move completion independently of learning."
      ),
      ext(
        "x3",
        "Healthcare",
        "Waiting times.",
        "Quality of care.",
        "Shorter waiting times show that the measure tracks quality of care, so it can replace clinical audit.",
        "Waiting times fell because patients were reclassified or diverted, which shortens queues without better care.",
        "Reclassification and diversion are known ways in which waiting-time targets can be met."
      ),
      ext(
        "x4",
        "AI governance",
        "Benchmark performance.",
        "Real-world reliability.",
        "Strong benchmark results show that the benchmark tracks reliability in deployment, so further field testing can be reduced.",
        "The system was tuned to the benchmark's distribution, which raises scores whether or not deployed reliability improves.",
        "Benchmark overfitting and distribution shift are recognised alternative explanations."
      ),
      ext(
        "x5",
        "Corporate governance",
        "Compliance indicators.",
        "Responsible organisational conduct.",
        "Full compliance scores show that the indicators track responsible conduct, so external review can be scaled back.",
        "Scores reflect documentation practices that satisfy the checklist whether or not conduct changed.",
        "Documentation can satisfy a checklist without the conduct it is meant to evidence."
      ),
      ext(
        "x6",
        "Research funding",
        "Grant acquisition.",
        "Scientific contribution.",
        "Success in winning grants shows that grant income tracks contribution, so it can weigh heavily in promotion.",
        "Grant success reflects the size of existing networks and prior funding, which would predict success without a larger contribution.",
        "Cumulative advantage in funding is a recognised alternative explanation."
      ),
    ],
  };

  I.EXAMPLES = [
    { id: "equal", source: "brief", record: equal },
    { id: "near", source: "brief", record: near },
    { id: "extensions", source: "illustrative", record: extensions },
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
