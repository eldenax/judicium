/*
 * JUDICIUM · Module 06 · example records.
 *
 * Source: Elden (2026), "When environmental targets are met", revision 5 (23 pp.), supplied by the
 * author on 17 December 2026. Section and page references are to that PDF.
 *
 * "equal" and "near" follow §4.3–§4.4 (pp. 9–10). The three §6 cases follow §6.1–§6.3 (pp. 13–16).
 * Where the manuscript leaves a field open (for example, whether a decision has been authorised),
 * the field is left open here too. Text in square brackets marks a developer's reading; the three such readings were confirmed by the author on 17 December 2026.
 *
 * "extensions" holds the six further applications named in the development brief. They were written
 * for the software, are unvalidated, and require domain-specific evaluation.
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

  /* §4.3–§4.4, pp. 9–10, with the opening example of §1 (pp. 1–2) and the minute of §8.2 (p. 19). */
  var equal = {
    title: "Equal predictions: canopy ranking and route use (§4.3–§4.4, pp. 9–10)",
    uses: [
      use(
        "eq1",
        {
          title: "Ranking school-shade grants by canopy alone",
          indicator: {
            measure: "Additional square metres of canopy each bid will deliver.",
            objective: "Children's time out of direct sun on the walk to school (child-minutes of shade per day).",
            criterion: "The canopy the city promised for the first grant.",
            setBy: "The city (hypothetical, §1).",
          },
          achievement: {
            result: "Ten years on, an aerial survey shows the city gained exactly the canopy it promised; an evaluation attributes the increase to the programme (§1, p. 1).",
            target: "The promised canopy gain.",
            targetMet: "yes",
            evidence: "Aerial survey of canopy; route observations of passages and shade on funded streets (§4.3, p. 9).",
            conditions: "Every street eligible for planting had already been identified as a heavily used, exposed route (§1, p. 1). The new path was outside the original programme (§4.3).",
            independent: "yes",
            independentFinding: "On the streets where trees have matured, children spend less of their walk in direct sun (§1, p. 1). Route observations show pupils benefited at the selected streets (§8.2, p. 19).",
          },
          inference: {
            claims: { adequacy: true, continued: true, replaceIndependent: true },
            h1: "H₁: site A has high use (100 daily passages), so the canopy rule's choice of A (six units, 600 child-minutes) beats B (four units, 400) (Table 1, p. 9).",
            note: "Officers propose ranking bids by additional canopy and cite the first grant's success as a reason to dispense with mapping school journeys (§1, p. 1).",
            claimedStrength: "slight",
            claimSource: "The officers cite the first grant's success as a reason to dispense with route surveys (§1, p. 1); the city claims to have learned that route surveys are redundant (§3.1, p. 5). [Reading confirmed by the author, 17 December 2026.] The manuscript does not grade the claim; “slight”, the least gain the scale allows, is the example's reading.",
          },
          enabling: {
            items: {
              eligibility: { relevant: true, remains: "no", note: "Eligibility was limited to streets already identified as heavily used, exposed routes (§1)." },
            },
            whyUseful: "No reason is given in the proposal. §4.3 (p. 9): a lower bound of sixty daily passages at A would cap the loss at forty child-minutes, within tolerance, and would suffice for the decision.",
          },
          decision: { what: "Whether the next grant may rank bids by canopy alone, without route surveys; in Table 1, whether to fund site A or site B." },
          review: {
            independentCheck: "Estimate use of A: a short count, a school travel survey or evidence about the location of new housing (§4.3, p. 9).",
            trigger: "§8.2 (p. 19): fund A under the simplified rule only if the transport team can support a lower bound of sixty daily child passages; otherwise compare both routes directly before the award.",
            voi: {
              state1: "High use of A (100 daily passages)",
              state2: "Low use of A (20 daily passages)",
              actA: "Fund site A",
              actB: "Fund site B",
              a1: "600",
              a2: "120",
              b1: "400",
              b2: "400",
              p: "0.9",
              sens: "0.9",
              spec: "0.9",
              cost: "10",
              unit: "child-minutes per day",
            },
          },
        },
        [
          {
            account: "H₂: site A has low use (20 daily passages). A then gives 120 child-minutes and B still gives 400; funding A loses 280 (Table 1, p. 9).",
            basis: "Two competing estimates of future use of a newly opened path, each consistent with the entire earlier record because the path was outside the original programme (§4.3, p. 9).",
            relevant: "yes",
            changes: "yes",
            tolerance: "50 child-minutes per day. Under H₂ the loss exceeds the tolerance by 230 (§4.3, p. 9).",
            mode: "numeric",
            p1: "0.90",
            p2: "0.90",
            prior1: "0.40",
            prior2: "0.10",
            reasons: "Both accounts give the recorded success a probability of 0.90 (§4.4, pp. 9–10). The odds of H₁ against H₂ remain four to one.",
            distinguish: "An estimate of use of A (§4.3, p. 9). A census of the old routes, however accurate, cannot distinguish the accounts.",
            collected: "no",
          },
          {
            account: "H₃: poor tree survival makes the canopy ranking inadequate (§4.4, p. 9).",
            basis: "Added in §4.4 to show that confidence in the indicator can rise without separating H₁ from H₂.",
            relevant: "yes",
            changes: "yes",
            mode: "numeric",
            p1: "0.90",
            p2: "0.10",
            prior1: "0.40",
            prior2: "0.50",
            strength: "substantial",
            reasons: "The recorded success has probability 0.90 under H₁ and 0.10 under H₃ (§4.4, pp. 9–10). Across all three accounts the posteriors are 0.72, 0.18 and 0.10. [Reading confirmed by the author, 17 December 2026.] The strength label 'substantial' is the example's judgement; the manuscript gives no label.",
          },
        ]
      ),
    ],
  };

  /* §4.4, p. 10. */
  var near = {
    title: "Near equality: LR = 1.0125 (§4.4, p. 10)",
    uses: [
      use(
        "ne1",
        {
          title: "A small likelihood difference and a close decision",
          indicator: { measure: "Additional canopy (as in Table 1).", objective: "Child-minutes of shade per day." },
          achievement: { result: "The recorded success under the original design (as in Table 1).", targetMet: "yes" },
          inference: {
            claims: { adequacy: true, continued: true },
            h1: "H₁: high use of site A (Table 1).",
            claimedFactor: "2",
            claimSource: "A committee describes the result as doubling the odds of H₁ (§4.4, p. 10).",
          },
          decision: { what: "Fund site A or site B. Maximising expected shade, A offers 120 + 480p against 400 at B, so the choice switches as p passes 7/12 ≈ 0.5833 (§4.4, p. 10)." },
        },
        [
          {
            account: "H₂: low use of site A (Table 1).",
            basis: "As in Table 1: the two accounts are the only possibilities (§4.4, p. 10).",
            relevant: "yes",
            changes: "yes",
            tolerance: "50 child-minutes per day (Table 1).",
            mode: "numeric",
            p1: "0.81",
            p2: "0.80",
            prior1: "0.581",
            prior2: "0.419",
            strength: "slight",
            reasons: "Probabilities of 0.81 and 0.80 give LR = 1.0125, which favours H₁. A prior of 0.581 rises to about 0.5840, enough to change a choice whose threshold is 0.5833, but not to settle how many children use the path (§4.4, p. 10).",
          },
        ]
      ),
    ],
  };

  /* §6.1, pp. 13–14. */
  var protectedAreas = {
    title: "§6.1 Protected areas: selection of sites (pp. 13–14)",
    uses: [
      use(
        "pa1",
        {
          title: "Ranking additions to a protected network by hectares alone",
          indicator: {
            measure: "Hectares added per unit of cost.",
            objective: "Ecological representation: closing representation gaps (one part of Target 3 of the Kunming–Montreal Global Biodiversity Framework; CBD, 2022).",
            criterion: "Hectares added in the first round.",
            setBy: "A conservation fund (hypothetical; the manuscript makes no claim about how parties to the framework decide).",
          },
          achievement: {
            result: "The first round adds ten thousand hectares.",
            targetMet: "yes",
            evidence: "Independent surveys verify that the sites contain the expected communities and that protection has improved representation; local agreements remain in place.",
            conditions: "The fund initially invited proposals only for underrepresented ecosystems in good ecological condition.",
            independent: "yes",
            independentFinding: "Protection improved representation in the selected sites.",
          },
          inference: {
            claims: { adequacy: true, expansion: true },
            h1: "H₁: the low-cost parcels still on offer contain much the same mix of underrepresented ecosystems as the original pool, so an unrestricted area rule will close similar gaps.",
            note: "A separate claim, that designation prevented forest loss, would need a counterfactual comparison (Andam et al., 2008). Evidence of avoided clearing at selected sites would not show that unrestricted purchases close representation gaps, and a representation map may say little about avoided clearing.",
            claimedStrength: "slight",
            claimSource: "The fund's review cites the close agreement between the area added and the gain in representation in the first round (§6.1, p. 13). [Reading confirmed by the author, 17 December 2026.] The manuscript does not grade the claim; “slight”, the least gain the scale allows, is the example's reading.",
          },
          enabling: {
            items: {
              eligibility: { relevant: true, remains: "no", note: "The next competition opens to all qualifying landowners." },
              selection: { relevant: true, remains: "no", note: "Applications are to be ranked by hectares per unit of cost." },
            },
          },
          decision: { what: "Whether to open the next competition to all qualifying landowners and rank applications by hectares per unit of cost." },
          review: {
            independentCheck: "Overlay the applications that would win under an unrestricted area rule on a map of remaining representation gaps and compare with the portfolio under the original rule, over a credible range of mapping errors. A short invitation for expressions of interest may be more informative than another survey inside existing reserves.",
          },
        },
        [
          {
            account: "H₂: the agreement came from the invitation process. Owners of large, cheaply protected parcels in an already well represented ecosystem had no reason to apply; under the new terms they will dominate the bids.",
            basis: "Both accounts agree on the identity and condition of every parcel already protected (§6.1, p. 13).",
            relevant: "yes",
            changes: "yes",
            mode: "qualitative",
            qual: "equal",
            reasons: "The accounts differ only about parcels the original invitation never admitted, so they agree on everything the first round observed (§6.1, p. 13; compare §4.2, p. 8, on equality by construction).",
            distinguish: "The composition of new bids: map likely winners under both rules (Table 2, p. 16).",
            collected: "no",
          },
        ]
      ),
    ],
  };

  /* §6.2, pp. 14–15. */
  var phosphorus = {
    title: "§6.2 Phosphorus reduction: timing of review (pp. 14–15)",
    uses: [
      use(
        "ph1",
        {
          title: "Closing lake contracts on delivery of load reduction",
          indicator: {
            measure: "Reduction in external phosphorus load delivered to each lake.",
            objective: "Shorter duration of summer algal blooms over the next decade.",
            setBy: "A catchment authority (hypothetical).",
          },
          achievement: {
            result: "Engineers complete the work; measurements confirm a sustained reduction in phosphorus delivered to each lake.",
            targetMet: "yes",
            evidence: "Load measurements; bloom duration in the first two summers.",
            conditions: "Biological monitoring has run for two summers.",
            independent: "yes",
            independentFinding: "The first two summers show a modest improvement in bloom duration.",
          },
          inference: {
            claims: { adequacy: true, continued: true, replaceIndependent: true },
            h1: "H₁: the lakes that offer the cheapest further reduction in external load also show the largest sustained reduction in bloom days.",
            note: "Long-term responses to nutrient reduction (Jeppesen et al., 2005) and delays between practice and observed water quality (Meals et al., 2010) give reasons to consider storage, release and the timing of ecological responses.",
          },
          enabling: {
            items: {
              monitoring: { relevant: true, remains: "no", note: "The authority is deciding whether to redirect the biological monitoring budget to further engineering work." },
            },
          },
          decision: { what: "Whether future contracts can be closed on delivery of the load reduction, and whether to redirect the biological monitoring budget to engineering." },
          review: {
            independentCheck: "Measurements of sediment release, seasonal oxygen conditions or other locally diagnostic features might separate the models sooner (§6.2, p. 14). A second laboratory or more frequent first-summer sampling would improve precision but is unlikely to resolve the difference.",
            trigger: "Pay engineers on delivery of the load reduction, retain a smaller set of contrasting lakes for biological monitoring and specify when the predicted trajectories should begin to separate. Prioritise projects favoured under both accounts; reserve flexible funds for decisions that depend on the disputed lag (§6.2, pp. 14–15).",
          },
        },
        [
          {
            account: "H₂: internal loading delays recovery in those lakes beyond the planning period; a different set of lakes offers a greater reduction in bloom days within the decade.",
            basis: "Both models fit the local evidence through year two (§6.2, p. 14).",
            relevant: "yes",
            changes: "yes",
            mode: "qualitative",
            qual: "equal",
            reasons: "Assumed in §6.2: the models give the same distribution for the first two years of observations, including the measured loads. They disagree about the later ranking.",
            distinguish: "Compare contrasting lakes when predictions diverge (Table 2, p. 16); process measurements such as sediment release or oxygen conditions.",
            collected: "no",
          },
          {
            account: "H₃: a source outside the authority's control offsets most of the engineering gain, making a measured fall in total external load highly unlikely.",
            basis: "The counterexample in §6.2 (p. 15) to an overly broad principle.",
            relevant: "yes",
            changes: "yes",
            tolerance: "[Reading confirmed by the author, 17 December 2026.] The manuscript calls the assumption 'relevant to the programme' (p. 15); that it would change the decision is the example's reading.",
            mode: "qualitative",
            qual: "h1",
            reasons: "The verified fall in load counts against H₃: the result used to certify payment helps assess a causal assumption relevant to the programme (§6.2, p. 15). A categorical ban on learning from target achievement would discard this information.",
          },
        ]
      ),
    ],
  };

  /* §6.3, pp. 15–16. */
  var canopy = {
    title: "§6.3 Urban canopy: aggregation and exposure (pp. 15–16)",
    uses: [
      use(
        "uc1",
        {
          title: "Accepting citywide totals instead of crown-to-journey maps",
          indicator: {
            measure: "Citywide totals: increase in canopy and number of journeys.",
            objective: "Children's time out of direct sun on school routes. (Land surface temperature, shade during a walk and thermal experience are distinct outcomes; §6.3, p. 15.)",
            setBy: "A municipality contributing to the no-net-loss requirement for urban tree canopy in Article 8 of Regulation (EU) 2024/1991. The school grant is hypothetical; the regulation imposes no school-route test.",
          },
          achievement: {
            result: "Both citywide totals, canopy and journeys, have grown.",
            targetMet: "yes",
            conditions: "Each school had to submit a map linking crowns to journeys. All routes were surveyed and canopy recorded across all neighbourhoods, so selection is not the issue here.",
          },
          inference: {
            claims: { adequacy: true, continued: true, replaceIndependent: true },
            h1: "H₁: the larger gains reached the busier routes: six units on the route with 100 daily passages and four on the route with 20, giving 680 child-minutes.",
            claimedStrength: "slight",
            claimSource: "At renewal the council cites the rise in both citywide totals as evidence that the larger gains reached the busier routes (§6.3, p. 15). [Reading confirmed by the author, 17 December 2026.] The manuscript does not grade the claim; “slight”, the least gain the scale allows, is the example's reading.",
          },
          enabling: {
            items: {
              practices: { relevant: true, remains: "no", note: "The mapping requirement linking crowns to journeys would end." },
            },
            whyUseful: "§6.3 (p. 16): the area series can be kept indefinitely for canopy protection while a separate calculation informs the distribution of the school grant.",
          },
          decision: {
            what: "Whether to accept totals alone in future, ending the requirement to map crowns to journeys.",
            passage: "On that ground it agrees to accept totals alone in future (§6.3, p. 15).",
            uptake: "supported",
          },
          recursion: {
            lost: "Which crown shaded which journey. If schools stop recording which routes received the trees, the next review loses the means of checking the council's claim. A shorter form would not impair the check if the transport office kept the linked observations (§6.3, pp. 15–16).",
          },
          review: {
            independentCheck: "If route identifiers are retained, recompute benefits from the paired observations, check that crowns shade the path in school hours and see which neighbourhoods gain. If not, a small sample where the two allocations differ most may decide the comparison, without giving an unbiased citywide estimate (§6.3, p. 16).",
          },
        },
        [
          {
            account: "H₂: the allocation was reversed: four units on the busy route and six on the quiet one, giving 520 child-minutes.",
            basis: "Both allocations yield exactly the figures the council cites; even the separate distributions of the two variables are identical (§6.3, p. 15).",
            relevant: "yes",
            changes: "yes",
            tolerance: "[Not stated in §6.3.] The two allocations differ by 160 child-minutes per day.",
            mode: "qualitative",
            qual: "equal",
            reasons: "Aggregation removed the information about which crown shaded which journey; the totals are identical under both allocations (§6.3, p. 15).",
            distinguish: "Link crowns to routes and travel times (Table 2, p. 16).",
            collected: "no",
            attribution: "supported",
            attributionNote: "The council cites the rise in both totals as evidence that the larger gains reached the busier routes.",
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
    { id: "equal", source: "manuscript", record: equal },
    { id: "near", source: "manuscript", record: near },
    { id: "protected", source: "manuscript", record: protectedAreas },
    { id: "phosphorus", source: "manuscript", record: phosphorus },
    { id: "canopy", source: "manuscript", record: canopy },
    { id: "extensions", source: "illustrative", record: extensions },
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
