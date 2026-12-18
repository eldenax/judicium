/*
 * JUDICIUM · Module 02 · AI Use Compass
 * Pure logic: placement of each use on two ordered axes, quadrants, suggested norms, warnings,
 * and the AI use log and journal declaration built from the author's published templates.
 * No DOM, no network, no numbers shown to the user.
 *
 * Source: the AI Use Compass published by the author (eldenax/ai-use-compass, branch gh-pages,
 * and skills/ai-use-compass/references/texts.md). The published page places uses on 0–100 sliders.
 * By the author's decision of 17 December 2026 this module uses the four bands the page itself
 * defines (75–100, 50–74, 25–49, 0–24) as named, ordered levels instead (METHODOLOGY-02.md, IC2-1).
 */
(function (root) {
  "use strict";
  var J = (root.JUDICIUM = root.JUDICIUM || {});
  var A = (J.auc = J.auc || {});

  A.SCHEMA = "auc-1";
  A.WORK = ["article", "thesis", "research", "project", "other"];
  A.USES = ["plan", "lit", "sum", "idea", "design", "code", "draft", "lang", "ref", "resp"];
  A.COMMON_TOOLS = ["Microsoft Copilot", "ChatGPT", "Claude", "Gemini", "Perplexity", "NotebookLM", "Grok"];
  /* Levels, highest first. Each level is one band of the published 0–100 scale. */
  A.OWN = ["main", "substantial", "material", "much"];
  A.TRANS = ["full", "mostly", "partly", "none"];
  A.QUADS = ["q1", "q2", "q3", "q4"];
  A.LENSES = ["consequences", "duties", "skills", "responsibility"];
  A.FORMATS = ["standard", "detailed", "short"];
  A.AUTHORS = ["single", "multi"];
  A.OUT_LANGS = ["en", "nb", "sv"];

  /* Published norms (minimum ownership, minimum transparency on the 0–100 scale), kept for the record. */
  A.NORMS_PUBLISHED = {
    plan: [60, 50], lit: [70, 60], sum: [70, 50], idea: [60, 60], design: [75, 75],
    code: [75, 75], draft: [80, 85], lang: [50, 40], ref: [80, 50], resp: [70, 50],
  };
  /* A published threshold becomes the lowest level whose whole band meets it: a threshold on a band boundary
     converts exactly, one inside a band rounds up to the next level (IC2-2, the author's decision of
     17 December 2026). Above 75 no stricter level exists, so the top level is used. */
  function bandOf(n) {
    return n > 50 ? 0 : n > 25 ? 1 : n > 0 ? 2 : 3;
  }
  A.NORMS = {};
  A.USES.forEach(function (id) {
    var n = A.NORMS_PUBLISHED[id];
    A.NORMS[id] = { own: A.OWN[bandOf(n[0])], trans: A.TRANS[bandOf(n[1])] };
  });

  function rank(list, v) {
    var i = list.indexOf(v);
    return i < 0 ? -1 : list.length - i; /* 4 = highest, 1 = lowest, -1 = not placed */
  }
  A.rankOwn = function (v) { return rank(A.OWN, v); };
  A.rankTrans = function (v) { return rank(A.TRANS, v); };

  A.newUse = function () {
    return { on: false, own: "", trans: "", sens: false, note: "" };
  };
  A.newCase = function (caseId) {
    var uses = {};
    A.USES.forEach(function (id) { uses[id] = A.newUse(); });
    var tools = {};
    A.COMMON_TOOLS.forEach(function (n) { tools[n] = false; });
    var refl = {};
    A.QUADS.forEach(function (q) { refl[q] = ""; });
    return {
      caseId: caseId,
      institution: { name: "", pref1: "", pref2: "", norms: true },
      work: { kind: "", title: "" },
      tools: tools,
      prefUsed: { pref1: false, pref2: false },
      otherTool: "",
      uses: uses,
      reflections: refl,
      declaration: { lang: "", format: "standard", authors: "single", details: "", noAI: false, confirmed: false, confirmedFor: "" },
    };
  };

  function blank(v) {
    return v == null || String(v).trim() === "";
  }
  function prefNames(c) {
    return ["pref1", "pref2"].filter(function (k) { return !blank(c.institution[k]); }).map(function (k) { return c.institution[k].trim(); });
  }
  /* Common tools that are not among the institution's preferred ones (as on the published page). */
  A.otherTools = function (c) {
    var p = prefNames(c).map(function (n) { return n.toLowerCase(); });
    return A.COMMON_TOOLS.filter(function (t) { return p.indexOf(t.toLowerCase()) < 0; });
  };
  A.activeTools = function (c) {
    var a = ["pref1", "pref2"].filter(function (k) { return !blank(c.institution[k]) && c.prefUsed[k]; }).map(function (k) { return c.institution[k].trim(); });
    A.otherTools(c).forEach(function (t) { if (c.tools[t]) a.push(t); });
    if (!blank(c.otherTool)) a.push(c.otherTool.trim());
    return a;
  };
  A.activeUses = function (c) {
    return A.USES.filter(function (id) { return c.uses[id].on; });
  };
  function usesPreferred(c) {
    return ["pref1", "pref2"].some(function (k) { return !blank(c.institution[k]) && c.prefUsed[k]; });
  }
  function usesNonPreferred(c) {
    return A.otherTools(c).some(function (t) { return c.tools[t]; }) || !blank(c.otherTool);
  }

  A.placed = function (u) {
    return A.OWN.indexOf(u.own) >= 0 && A.TRANS.indexOf(u.trans) >= 0;
  };
  /* Published rule: ownership ≥ 50 and transparency ≥ 50 → q1; ownership only → q2; transparency only → q3; neither → q4. */
  A.quadrant = function (u) {
    if (!A.placed(u)) return null;
    var ho = A.rankOwn(u.own) >= 3, ht = A.rankTrans(u.trans) >= 3;
    return ho && ht ? "q1" : ho ? "q2" : ht ? "q3" : "q4";
  };
  A.normCheck = function (id, u) {
    var n = A.NORMS[id];
    if (!A.placed(u)) return null;
    var ownBelow = A.rankOwn(u.own) < A.rankOwn(n.own);
    var transBelow = A.rankTrans(u.trans) < A.rankTrans(n.trans);
    return { met: !ownBelow && !transBelow, ownBelow: ownBelow, transBelow: transBelow };
  };

  A.check = function (c) {
    var active = A.activeUses(c);
    var tools = A.activeTools(c);
    var rows = active.map(function (id, i) {
      var u = c.uses[id];
      return { id: id, n: i + 1, quadrant: A.quadrant(u), norm: c.institution.norms ? A.normCheck(id, u) : null, sens: !!u.sens };
    });
    var groups = {};
    rows.forEach(function (r) { if (r.quadrant) (groups[r.quadrant] = groups[r.quadrant] || []).push(r.id); });
    var placed = rows.filter(function (r) { return r.quadrant; });
    var met = placed.filter(function (r) { return r.norm && r.norm.met; }).length;
    var anySens = rows.some(function (r) { return r.sens; });
    var warnings = [];
    if (anySens) {
      warnings.push("sensitive");
      if (usesNonPreferred(c) && prefNames(c).length) warnings.push("commercial");
    }
    var nudge = prefNames(c).length > 0 && usesNonPreferred(c) && !usesPreferred(c);

    var open = [];
    if (!c.work.kind) open.push({ key: "out.work" });
    if (!c.declaration.noAI) {
      if (!tools.length) open.push({ key: "out.tools" });
      if (!active.length) open.push({ key: "out.uses" });
      rows.forEach(function (r) {
        var u = c.uses[r.id];
        if (A.OWN.indexOf(u.own) < 0) open.push({ key: "out.own", params: { use: r.id } });
        if (A.TRANS.indexOf(u.trans) < 0) open.push({ key: "out.trans", params: { use: r.id } });
      });
      A.QUADS.forEach(function (q) {
        if (groups[q] && blank(c.reflections[q])) open.push({ key: "out.reflect", params: { quad: q } });
      });
    }
    var checks = [];
    if (c.declaration.noAI && (tools.length || active.length)) checks.push({ id: "D1" });
    var gate = A.declarationGate(c);
    if (gate === "unconfirmed") open.push({ key: "out.confirm" });
    if (gate === "changed") open.push({ key: "out.reconfirm" });
    return {
      rows: rows, groups: groups, tools: tools, active: active,
      summary: c.institution.norms ? { met: met, n: placed.length } : null,
      warnings: warnings, nudge: nudge, open: open, checks: checks,
    };
  };

  /* ---------- output texts: verbatim from the published templates (texts.md), in three languages ---------- */

  A.OUT = {
    en: {
      and: "and",
      instFallback: "[University name]",
      prefFallback: "the tools approved by {inst}",
      workPhrase: { article: "this article", thesis: "this assignment", research: "this research project", project: "this project", other: "this work" },
      uses: { plan: "Planning, outlining and structuring", lit: "Searching for literature and sources", sum: "Summarising or explaining texts", idea: "Generating ideas or research questions", design: "Design, method and approach", code: "Data analysis or coding", draft: "Drafting text", lang: "Language editing or translation", ref: "References and citations", resp: "Feedback on my own draft" },
      purposes: { plan: "plan and structure the work", lit: "search for literature and sources", sum: "summarise and explain texts", idea: "generate ideas and research questions", design: "discuss design, method and approach", code: "support data analysis or coding", draft: "draft parts of the text", lang: "improve language and readability or translate text", ref: "check references and citation formatting", resp: "obtain feedback on drafts" },
      logHeading: "AI USE LOG",
      introOne: "While working on {work}, I used {tool} as a generative AI assistant.",
      introMany: "While working on {work}, I used the following generative AI assistants: {tools}.",
      noTools: "No AI tool has been selected for {work} yet.",
      none: "No AI use has been registered.",
      useStart: "For {use}, ",
      own: { main: "I kept the main responsibility for the reasoning and checked the output independently", substantial: "I kept substantial responsibility for the reasoning and reviewed the output before using it", material: "the AI contributed materially to the reasoning, and I reviewed and adapted its output", much: "the AI did a substantial part of the thinking, so the output needed careful independent checking" },
      trans: { full: "This use was fully documented or disclosed", mostly: "This use was mostly documented", partly: "This use was only partly documented", none: "This use was not systematically documented" },
      sens: " The activity involved special categories of personal data and therefore needs a separate privacy and data-protection review.",
      closing: "I remain responsible for the accuracy, interpretation, source checking, argument and final wording of {work}.",
      toolsPh: "[select the AI tools you used]",
      purposePh: "[describe what you used the tools for]",
      decl: {
        standard: { heading: "Declaration of generative AI and AI-assisted technologies in the writing process",
          I: "During the preparation of {work}, I used {tools} in order to {purposes}. After using these tools, I reviewed and edited the content as needed and take full responsibility for the content of the publication.",
          I1: "During the preparation of {work}, I used {tools} in order to {purposes}. After using this tool, I reviewed and edited the content as needed and take full responsibility for the content of the publication.",
          we: "During the preparation of {work}, the authors used {tools} in order to {purposes}. After using these tools, the authors reviewed and edited the content as needed and take full responsibility for the content of the publication." },
        detailed: { heading: "Statement on the use of generative AI",
          I: "I used {tools} while preparing {work}. The tools were used to {purposes}.{low} All AI-generated suggestions were assessed critically, and facts, references and quotations were checked against the original sources. No AI tool is credited as an author. I take full responsibility for the content.",
          we: "The authors used {tools} while preparing {work}. The tools were used to {purposes}.{low} All AI-generated suggestions were assessed critically, and facts, references and quotations were checked against the original sources. No AI tool is credited as an author. The authors take full responsibility for the content." },
        short: { heading: "",
          I: "I used {tools} to {purposes}. I reviewed all AI-generated output and take full responsibility for the content.",
          we: "The authors used {tools} to {purposes}. The authors reviewed all AI-generated output and take full responsibility for the content." },
        low: " In some of these tasks the AI contributed substantially to the content, and these parts were checked with particular care against the sources.",
        noAIHeading: "Declaration of generative AI use",
        noAI: "No generative AI or AI-assisted technologies were used in the preparation of {work}.",
      },
    },
    nb: {
      and: "og",
      instFallback: "[Lærestedets navn]",
      prefFallback: "verktøyene som er godkjent ved {inst}",
      workPhrase: { article: "denne artikkelen", thesis: "denne oppgaven", research: "dette forskningsprosjektet", project: "dette prosjektet", other: "dette arbeidet" },
      uses: { plan: "Planlegging, disposisjon og struktur", lit: "Søk etter litteratur og kilder", sum: "Oppsummering eller forklaring av tekster", idea: "Idéer og problemstillinger", design: "Design, metode og tilnærming", code: "Dataanalyse eller koding", draft: "Utkast til tekst", lang: "Språkvask eller oversettelse", ref: "Referanser og kildehenvisninger", resp: "Respons på eget utkast" },
      purposes: { plan: "planlegge og strukturere arbeidet", lit: "søke etter litteratur og kilder", sum: "oppsummere og forklare tekster", idea: "utvikle idéer og problemstillinger", design: "drøfte design, metode og tilnærming", code: "støtte dataanalyse eller koding", draft: "skrive utkast til deler av teksten", lang: "forbedre språk og lesbarhet eller oversette tekst", ref: "kontrollere referanser og kildehenvisninger", resp: "få respons på utkast" },
      logHeading: "KI-LOGG",
      introOne: "I arbeidet med {work} brukte jeg {tool} som generativ KI-assistent.",
      introMany: "I arbeidet med {work} brukte jeg følgende generative KI-assistenter: {tools}.",
      noTools: "Ingen KI-verktøy er valgt for {work} ennå.",
      none: "Ingen KI-bruk er registrert.",
      useStart: "Når det gjelder {use}, ",
      own: { main: "beholdt jeg hovedansvaret for resonnementet og kontrollerte resultatet selvstendig", substantial: "beholdt jeg et vesentlig ansvar for resonnementet og gjennomgikk resultatet før bruk", material: "bidro KI vesentlig til resonnementet, og jeg gjennomgikk og bearbeidet resultatet", much: "gjorde KI en stor del av tenkningen, og resultatet krevde derfor grundig uavhengig kontroll" },
      trans: { full: "Denne bruken ble fullt dokumentert eller oppgitt", mostly: "Denne bruken ble i hovedsak dokumentert", partly: "Denne bruken ble bare delvis dokumentert", none: "Denne bruken ble ikke systematisk dokumentert" },
      sens: " Aktiviteten involverte særlige kategorier av personopplysninger og krever derfor en egen vurdering av personvern og databeskyttelse.",
      closing: "Jeg er fortsatt ansvarlig for nøyaktighet, fortolkning, kildekontroll, argumentasjon og endelig ordlyd i {work}.",
      toolsPh: "[velg KI-verktøyene du brukte]",
      purposePh: "[beskriv hva du brukte verktøyene til]",
      decl: {
        standard: { heading: "Erklæring om bruk av generativ KI og KI-assisterte verktøy i skriveprosessen",
          I: "Under arbeidet med {work} brukte jeg {tools} til å {purposes}. Etter bruk av disse verktøyene har jeg gjennomgått og redigert innholdet etter behov, og jeg tar fullt ansvar for innholdet i publikasjonen.",
          I1: "Under arbeidet med {work} brukte jeg {tools} til å {purposes}. Etter bruk av dette verktøyet har jeg gjennomgått og redigert innholdet etter behov, og jeg tar fullt ansvar for innholdet i publikasjonen.",
          we: "Under arbeidet med {work} brukte forfatterne {tools} til å {purposes}. Etter bruk av disse verktøyene har forfatterne gjennomgått og redigert innholdet etter behov, og forfatterne tar fullt ansvar for innholdet i publikasjonen." },
        detailed: { heading: "Erklæring om bruk av generativ KI",
          I: "Jeg brukte {tools} i arbeidet med {work}. Verktøyene ble brukt til å {purposes}.{low} Alle KI-genererte forslag ble vurdert kritisk, og fakta, referanser og sitater ble kontrollert mot originalkildene. Ingen KI-verktøy er oppført som forfatter. Jeg tar fullt ansvar for innholdet.",
          we: "Forfatterne brukte {tools} i arbeidet med {work}. Verktøyene ble brukt til å {purposes}.{low} Alle KI-genererte forslag ble vurdert kritisk, og fakta, referanser og sitater ble kontrollert mot originalkildene. Ingen KI-verktøy er oppført som forfatter. Forfatterne tar fullt ansvar for innholdet." },
        short: { heading: "",
          I: "Jeg brukte {tools} til å {purposes}. Jeg har gjennomgått alt KI-generert innhold og tar fullt ansvar for innholdet.",
          we: "Forfatterne brukte {tools} til å {purposes}. Forfatterne har gjennomgått alt KI-generert innhold og tar fullt ansvar for innholdet." },
        low: " I noen av oppgavene bidro KI vesentlig til innholdet, og disse delene ble kontrollert særlig nøye mot kildene.",
        noAIHeading: "Erklæring om bruk av generativ KI",
        noAI: "Ingen generativ KI eller KI-assisterte verktøy ble brukt i arbeidet med {work}.",
      },
    },
    sv: {
      and: "och",
      instFallback: "[Lärosätets namn]",
      prefFallback: "de verktyg som är godkända vid {inst}",
      workPhrase: { article: "denna artikel", thesis: "denna uppgift", research: "detta forskningsprojekt", project: "detta projekt", other: "detta arbete" },
      uses: { plan: "Planering, disposition och struktur", lit: "Sökning efter litteratur och källor", sum: "Sammanfattning eller förklaring av texter", idea: "Idéer och frågeställningar", design: "Design, metod och tillvägagångssätt", code: "Dataanalys eller kodning", draft: "Textutkast", lang: "Språkgranskning eller översättning", ref: "Referenser och källhänvisningar", resp: "Respons på eget utkast" },
      purposes: { plan: "planera och strukturera arbetet", lit: "söka efter litteratur och källor", sum: "sammanfatta och förklara texter", idea: "utveckla idéer och frågeställningar", design: "diskutera design, metod och tillvägagångssätt", code: "stödja dataanalys eller kodning", draft: "skriva utkast till delar av texten", lang: "förbättra språk och läsbarhet eller översätta text", ref: "kontrollera referenser och källhänvisningar", resp: "få respons på utkast" },
      logHeading: "AI-LOGG",
      introOne: "I arbetet med {work} använde jag {tool} som generativ AI-assistent.",
      introMany: "I arbetet med {work} använde jag följande generativa AI-assistenter: {tools}.",
      noTools: "Inget AI-verktyg har valts för {work} ännu.",
      none: "Ingen AI-användning har registrerats.",
      useStart: "När det gäller {use} ",
      own: { main: "behöll jag huvudansvaret för resonemanget och kontrollerade resultatet självständigt", substantial: "behöll jag ett betydande ansvar för resonemanget och granskade resultatet före användning", material: "bidrog AI väsentligt till resonemanget, och jag granskade och bearbetade resultatet", much: "stod AI för en stor del av tänkandet, och resultatet krävde därför noggrann oberoende kontroll" },
      trans: { full: "Denna användning dokumenterades eller redovisades fullt ut", mostly: "Denna användning dokumenterades i huvudsak", partly: "Denna användning dokumenterades endast delvis", none: "Denna användning dokumenterades inte systematiskt" },
      sens: " Aktiviteten omfattade särskilda kategorier av personuppgifter och kräver därför en särskild granskning av integritet och dataskydd.",
      closing: "Jag är fortfarande ansvarig för korrekthet, tolkning, källkontroll, argumentation och slutlig formulering i {work}.",
      toolsPh: "[välj de AI-verktyg du använde]",
      purposePh: "[beskriv vad du använde verktygen till]",
      decl: {
        standard: { heading: "Deklaration om användning av generativ AI och AI-stödda verktyg i skrivprocessen",
          I: "Under arbetet med {work} använde jag {tools} för att {purposes}. Efter användningen av dessa verktyg har jag granskat och redigerat innehållet vid behov, och jag tar fullt ansvar för publikationens innehåll.",
          I1: "Under arbetet med {work} använde jag {tools} för att {purposes}. Efter användningen av detta verktyg har jag granskat och redigerat innehållet vid behov, och jag tar fullt ansvar för publikationens innehåll.",
          we: "Under arbetet med {work} använde författarna {tools} för att {purposes}. Efter användningen av dessa verktyg har författarna granskat och redigerat innehållet vid behov, och författarna tar fullt ansvar för publikationens innehåll." },
        detailed: { heading: "Deklaration om användning av generativ AI",
          I: "Jag använde {tools} i arbetet med {work}. Verktygen användes för att {purposes}.{low} Alla AI-genererade förslag granskades kritiskt, och fakta, referenser och citat kontrollerades mot originalkällorna. Inget AI-verktyg anges som författare. Jag tar fullt ansvar för innehållet.",
          we: "Författarna använde {tools} i arbetet med {work}. Verktygen användes för att {purposes}.{low} Alla AI-genererade förslag granskades kritiskt, och fakta, referenser och citat kontrollerades mot originalkällorna. Inget AI-verktyg anges som författare. Författarna tar fullt ansvar för innehållet." },
        short: { heading: "",
          I: "Jag använde {tools} för att {purposes}. Jag har granskat allt AI-genererat innehåll och tar fullt ansvar för innehållet.",
          we: "Författarna använde {tools} för att {purposes}. Författarna har granskat allt AI-genererat innehåll och tar fullt ansvar för innehållet." },
        low: " I vissa av uppgifterna bidrog AI väsentligt till innehållet, och dessa delar kontrollerades särskilt noggrant mot källorna.",
        noAIHeading: "Deklaration om användning av generativ AI",
        noAI: "Ingen generativ AI eller AI-stödda verktyg användes i arbetet med {work}.",
      },
    },
  };

  function fill(s, p) {
    return s.replace(/\{(\w+)\}/g, function (m, k) { return p[k] !== undefined ? p[k] : m; });
  }
  A.listJoin = function (items, and) {
    if (items.length < 2) return items.join("");
    return items.slice(0, -1).join(", ") + " " + and + " " + items[items.length - 1];
  };
  function outLang(l) {
    return A.OUT[l] ? l : "en";
  }

  /* AI use log. Placement is required for a use sentence; an unplaced use is shown as a gap, never guessed. */
  A.log = function (c, lang) {
    var L = A.OUT[outLang(lang)];
    var tools = A.activeTools(c), active = A.activeUses(c);
    var work = L.workPhrase[c.work.kind] || L.workPhrase.other;
    var title = (c.work.title || "").trim();
    var lines = [L.logHeading + (title ? " – " + title : ""), ""];
    lines.push(tools.length === 1 ? fill(L.introOne, { work: work, tool: tools[0] }) : tools.length ? fill(L.introMany, { work: work, tools: tools.join(", ") }) : fill(L.noTools, { work: work }));
    lines.push("");
    if (!active.length) lines.push(L.none);
    else {
      active.forEach(function (id) {
        var u = c.uses[id];
        var a = L.own[u.own] || "[?]";
        var b = L.trans[u.trans] || "[?]";
        lines.push(fill(L.useStart, { use: L.uses[id].toLowerCase() }) + a + ". " + b + "." + (u.sens ? L.sens : ""));
        lines.push("");
      });
      lines.push(fill(L.closing, { work: work }));
    }
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  };

  /* lang "" (follow the interface) is resolved by the caller; anything unknown falls back to English. */
  A.declaration = function (c, lang) {
    var L = A.OUT[outLang(lang)];
    var d = c.declaration;
    var work = L.workPhrase[c.work.kind] || L.workPhrase.other;
    if (d.noAI) return { heading: L.decl.noAIHeading, body: fill(L.decl.noAI, { work: work }) };
    var tools = A.activeTools(c), active = A.activeUses(c);
    var details = (d.details || "").trim();
    var toolStr = tools.length ? A.listJoin(tools, L.and) + (details ? " (" + details + ")" : "") : L.toolsPh;
    var purposes = active.length ? A.listJoin(active.map(function (id) { return L.purposes[id]; }), L.and) : L.purposePh;
    var fmt = A.FORMATS.indexOf(d.format) >= 0 ? d.format : "standard";
    var T = L.decl[fmt];
    var key = d.authors === "multi" ? "we" : fmt === "standard" && tools.length === 1 ? "I1" : "I";
    var low = fmt === "detailed" && active.some(function (id) { var r = A.rankOwn(c.uses[id].own); return r > 0 && r < 3; }) ? L.decl.low : "";
    return { heading: T.heading, body: fill(T[key], { work: work, tools: toolStr, purposes: purposes, low: low }) };
  };
  A.declarationText = function (c, lang) {
    var r = A.declaration(c, lang);
    return r.heading ? r.heading + "\n\n" + r.body : r.body;
  };
  /*
   * The declaration is released only when it does not contradict the record and the author has confirmed
   * it (IC2-15, IC2-16). The confirmation is tied to the declaration's content, read in English so that a
   * change of output language alone does not ask for it again; any other change does.
   * Returns null when the declaration may be shown, otherwise the reason it is withheld.
   */
  A.declarationKey = function (c) {
    return A.declarationText(c, "en");
  };
  A.declarationGate = function (c) {
    var d = c.declaration;
    if (d.noAI && (A.activeTools(c).length || A.activeUses(c).length)) return "contradiction";
    var key = A.declarationKey(c);
    if (d.confirmed && d.confirmedFor === key) return null;
    if (d.confirmedFor && d.confirmedFor !== key) return "changed";
    return "unconfirmed";
  };
  /* After an edit that changes the declaration, an earlier confirmation lapses. Returns true if it did. */
  A.lapseConfirmation = function (c) {
    var d = c.declaration;
    if (d.confirmed && d.confirmedFor !== A.declarationKey(c)) {
      d.confirmed = false;
      return true;
    }
    return false;
  };

  A.instName = function (c, lang) {
    return (c.institution.name || "").trim() || A.OUT[outLang(lang)].instFallback;
  };
  A.prefList = function (c, lang) {
    var L = A.OUT[outLang(lang)];
    var n = prefNames(c);
    return n.length ? A.listJoin(n, L.and) : L.prefFallback.replace(/\{inst\}/g, A.instName(c, lang));
  };

  /* Import validation: returns an error key or null. */
  A.validate = function (data) {
    if (!data || typeof data !== "object") return "import.noData";
    if (!data.uses || typeof data.uses !== "object" || Array.isArray(data.uses)) return "import.malformed";
    if (data.work !== undefined && (typeof data.work !== "object" || Array.isArray(data.work))) return "import.malformed";
    return null;
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
