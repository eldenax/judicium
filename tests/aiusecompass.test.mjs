// Tests for Module 02: AI Use Compass.
// The published texts (docs/sources/ai-use-compass-texts.md, copied from eldenax/ai-use-compass) are the reference:
// every log and declaration sentence must match them verbatim, and no level or norm may appear as a number.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../core/i18n.js";
import "../core/record.js";
import "../core/workspace.js";
import "../modules/ai-use-compass/classify.js";
import "../modules/ai-use-compass/strings.en.js";
import "../modules/ai-use-compass/strings.nb.js";
import "../modules/ai-use-compass/examples.js";

const J = globalThis.JUDICIUM;
const A = J.auc;
const W = J.workspace;
const SRC = readFileSync(new URL("../docs/sources/ai-use-compass-texts.md", import.meta.url), "utf8");
const LANGS = { en: "## English", nb: "## Norsk", sv: "## Svenska" };

function section(lang) {
  const start = SRC.indexOf(LANGS[lang]);
  const next = Object.values(LANGS).map((h) => SRC.indexOf(h)).filter((i) => i > start).concat([SRC.indexOf("## Norms table")]).sort((a, b) => a - b)[0];
  return SRC.slice(start, next);
}
function after(sec, label) {
  const line = sec.split("\n").find((l) => l.startsWith(label));
  assert.ok(line, "missing line: " + label);
  return line.slice(label.length).trim();
}
function rows(sec, header) {
  const i = sec.indexOf(header);
  return sec.slice(i).split("\n").slice(2).filter((l) => /^\| (≥|\d)/.test(l)).slice(0, 4).map((l) => l.split("|")[2].trim());
}
function decl(sec, key) {
  const line = sec.split("\n").find((l) => l.startsWith("**" + key + ":**"));
  const m = line.match(/heading "([^"]+)"\. (.*)$/);
  return m ? { heading: m[1], body: m[2] } : { heading: "", body: line.replace("**" + key + ":** ", "") };
}
function placed(uses) {
  const c = A.newCase("t");
  Object.entries(uses).forEach(([id, u]) => Object.assign(c.uses[id], { on: true }, u));
  return c;
}

test("levels: the four bands of each axis are ordered and named, highest first", () => {
  assert.deepEqual(A.OWN, ["main", "substantial", "material", "much"]);
  assert.deepEqual(A.TRANS, ["full", "mostly", "partly", "none"]);
  assert.equal(A.rankOwn("main"), 4);
  assert.equal(A.rankOwn("much"), 1);
  assert.equal(A.rankOwn(""), -1);
});

test("norms: each published threshold rounds up to the lowest level whose whole band meets it", () => {
  const table = SRC.slice(SRC.indexOf("## Norms table")).split("\n").filter((l) => /^\| [a-z]+ \| \d/.test(l));
  assert.equal(table.length, 10);
  const band = (n) => (n > 50 ? 0 : n > 25 ? 1 : n > 0 ? 2 : 3);
  table.forEach((l) => {
    const [, id, own, trans] = l.split("|").map((s) => s.trim());
    assert.deepEqual(A.NORMS_PUBLISHED[id], [Number(own), Number(trans)], id);
    assert.equal(A.NORMS[id].own, A.OWN[band(Number(own))], id);
    assert.equal(A.NORMS[id].trans, A.TRANS[band(Number(trans))], id);
  });
  // The published principle "ownership never goes below 50" holds at level precision.
  A.USES.forEach((id) => assert.ok(A.rankOwn(A.NORMS[id].own) >= 3, id));
  // Rounding up: no level norm is more lenient than published, except inside the top band, where no stricter level exists.
  const lower = [75, 50, 25, 0];
  A.USES.forEach((id) => {
    const [o, t] = A.NORMS_PUBLISHED[id];
    const lo = lower[A.OWN.indexOf(A.NORMS[id].own)], lt = lower[A.TRANS.indexOf(A.NORMS[id].trans)];
    assert.ok(lo >= o || lo === 75, id);
    assert.ok(lt >= t || lt === 75, id);
  });
  assert.deepEqual(A.NORMS.plan, { own: "main", trans: "mostly" });
  assert.deepEqual(A.NORMS.lang, { own: "substantial", trans: "mostly" });
  assert.deepEqual(A.NORMS.draft, { own: "main", trans: "full" });
});

test("quadrants follow the published rule at the middle of each axis", () => {
  assert.equal(A.quadrant({ own: "substantial", trans: "mostly" }), "q1");
  assert.equal(A.quadrant({ own: "main", trans: "partly" }), "q2");
  assert.equal(A.quadrant({ own: "material", trans: "full" }), "q3");
  assert.equal(A.quadrant({ own: "much", trans: "none" }), "q4");
  assert.equal(A.quadrant({ own: "", trans: "full" }), null);
});

test("norm check: below on one or both axes, met at or above", () => {
  assert.deepEqual(A.normCheck("draft", { own: "main", trans: "full" }), { met: true, ownBelow: false, transBelow: false });
  assert.deepEqual(A.normCheck("draft", { own: "substantial", trans: "mostly" }), { met: false, ownBelow: true, transBelow: true });
  assert.deepEqual(A.normCheck("lang", { own: "substantial", trans: "mostly" }), { met: true, ownBelow: false, transBelow: false });
  // Published transparency 40 for language editing lies inside the "partly" band, so it rounds up to "mostly".
  assert.deepEqual(A.normCheck("lang", { own: "substantial", trans: "partly" }), { met: false, ownBelow: false, transBelow: true });
  assert.equal(A.normCheck("lang", { own: "", trans: "" }), null);
});

for (const lang of ["en", "nb", "sv"]) {
  test("log (" + lang + "): every sentence matches the published template", () => {
    const sec = section(lang);
    const own = rows(sec, "| ownership | clause |");
    const trans = rows(sec, "| transparency | sentence |");
    const L = A.OUT[lang];
    const heading = after(sec, "Heading: `").split("`")[0];
    const one = after(sec, "- Intro, one tool:");
    const closing = after(sec, "Closing:");
    const sens = after(sec, "Sensitive clause (appended):");
    const pattern = sec.split("\n").find((l) => l.startsWith("One sentence per use:")).match(/"(.*?)\{use label, lower case\}(.*?)"/);
    const work = L.workPhrase.article;
    const c = placed({ plan: { own: "main", trans: "full" }, lit: { own: "substantial", trans: "mostly" }, sum: { own: "material", trans: "partly", sens: true }, idea: { own: "much", trans: "none" } });
    c.work.kind = "article";
    c.tools.Claude = true;
    const ids = ["plan", "lit", "sum", "idea"];
    const expected = [heading, "", one.replace("{work}", work).replace("{tool}", "Claude"), ""]
      .concat(ids.flatMap((id, i) => [pattern[1] + L.uses[id].toLowerCase() + pattern[2] + own[i] + ". " + trans[i] + (id === "sum" ? " " + sens : ""), ""]))
      .concat([closing.replace("{work}", work)])
      .join("\n");
    assert.equal(A.log(c, lang), expected);
    // The published use labels are the ones used in the sentences.
    const labels = sec.split("\n").filter((l) => /^\| (plan|lit|sum|idea|design|code|draft|lang|ref|resp) \|/.test(l));
    labels.forEach((l) => {
      const [, id, label, purpose] = l.split("|").map((s) => s.trim());
      assert.equal(L.uses[id], label, id);
      assert.equal(L.purposes[id], purpose, id);
    });
  });

  test("log (" + lang + "): several tools, no tools, no uses", () => {
    const sec = section(lang);
    const L = A.OUT[lang];
    const c = A.newCase("t");
    c.work.kind = "thesis";
    assert.ok(A.log(c, lang).includes(after(sec, "- No tools:").replace("{work}", L.workPhrase.thesis)));
    assert.ok(A.log(c, lang).includes(after(sec, "- No uses:")));
    c.tools.Claude = true;
    c.tools.Gemini = true;
    c.otherTool = "Elicit";
    const many = after(sec, "- Intro, several tools:").replace("{work}", L.workPhrase.thesis).replace("{tool1}, {tool2}", "Claude, Gemini, Elicit");
    assert.ok(A.log(c, lang).includes(many));
    c.work.title = "T";
    assert.ok(A.log(c, lang).startsWith(L.logHeading + " – T\n"));
  });

  test("declaration (" + lang + "): every format matches the published template", () => {
    const sec = section(lang);
    const L = A.OUT[lang];
    const c = placed({ plan: { own: "main", trans: "full" }, ref: { own: "substantial", trans: "mostly" } });
    c.work.kind = "research";
    c.tools.ChatGPT = true;
    c.tools.Claude = true;
    const tools = "ChatGPT " + L.and + " Claude";
    const purposes = L.purposes.plan + " " + L.and + " " + L.purposes.ref;
    const fill = (s) => s.replace("{work}", L.workPhrase.research).replace("{tools}", tools).replace("{purposes}", purposes);
    for (const fmt of A.FORMATS) {
      for (const [auth, key] of [["single", "I"], ["multi", "we"]]) {
        c.declaration.format = fmt;
        c.declaration.authors = auth;
        const want = decl(sec, fmt + ", " + key);
        const got = A.declaration(c, lang);
        assert.equal(got.heading, want.heading, fmt + key);
        assert.equal(got.body, fill(want.body), fmt + key);
      }
    }
    // One tool, standard, single author.
    c.tools.ChatGPT = false;
    c.declaration.format = "standard";
    c.declaration.authors = "single";
    const one = after(sec, "With one tool, `standard` reads:");
    assert.equal(A.declaration(c, lang).body, one.replace("{work}", L.workPhrase.research).replace("{tools}", "Claude").replace("{purposes}", purposes));
    // Detailed, with a use below the middle of the ownership axis.
    c.uses.ref.own = "material";
    c.declaration.format = "detailed";
    const low = after(sec, "In `detailed`, if any use has ownership < 50, insert after the purposes sentence:");
    assert.ok(A.declaration(c, lang).body.includes(purposes + ". " + low + " "));
    // Versions and dates in brackets after the tools.
    c.declaration.details = "v1, 2026";
    assert.ok(A.declaration(c, lang).body.includes("Claude (v1, 2026)"));
    // No AI used.
    c.declaration.noAI = true;
    const no = decl(sec, "No AI used");
    assert.deepEqual(A.declaration(c, lang), { heading: no.heading, body: no.body.replace("{work}", L.workPhrase.research) });
  });

  test("declaration (" + lang + "): placeholders when tools and purposes are empty", () => {
    const sec = section(lang);
    const ph = sec.split("\n").find((l) => l.startsWith("Placeholders when empty:")).match(/"([^"]+)"[^"]*"([^"]+)"/);
    const body = A.declaration(A.newCase("t"), lang).body;
    assert.ok(body.includes(ph[1]));
    assert.ok(body.includes(ph[2]));
  });
}

test("no digits in generated sentences, level labels or norm lines", () => {
  const c = placed({ draft: { own: "material", trans: "partly" }, lang: { own: "main", trans: "none" } });
  c.work.kind = "article";
  c.tools.Claude = true;
  for (const l of A.OUT_LANGS) {
    assert.ok(!/\d/.test(A.log(c, l)), "log " + l);
    assert.ok(!/\d/.test(A.declarationText(c, l)), "declaration " + l);
  }
  for (const l of ["en", "nb"]) {
    J.i18n.setLang(l);
    for (const k of A.OWN) assert.ok(!/\d/.test(J.i18n.t("lvl.own." + k)));
    for (const k of A.TRANS) assert.ok(!/\d/.test(J.i18n.t("lvl.trans." + k)));
    ["norms.p1", "norms.p5", "norms.scale", "norm.line", "summary.met", "summary.below"].forEach((k) => assert.ok(!/\d/.test(J.i18n.t(k)), l + " " + k));
  }
  J.i18n.setLang("en");
});

test("published interface texts are reproduced verbatim", () => {
  for (const l of ["en", "nb"]) {
    const sec = section(l);
    J.i18n.setLang(l);
    for (const q of A.QUADS) {
      const line = sec.split("\n").find((x) => x.startsWith("- **" + q + " – "));
      const m = line.match(/\*\*q\d – (.+?):\*\* (.*)$/);
      assert.equal(J.i18n.t("quad." + q), m[1]);
      assert.equal(J.i18n.t("quadText." + q), m[2]);
    }
    const lenses = sec.slice(sec.indexOf("### Reflection lenses")).split("\n").filter((x) => x.startsWith("- **")).slice(0, 4);
    A.LENSES.forEach((k, i) => {
      const m = lenses[i].match(/\*\*(.+?):\*\* (.*)$/);
      assert.equal(J.i18n.t("lens." + k), m[1]);
      assert.equal(J.i18n.t("lensText." + k, { inst: "{inst}" }), m[2]);
    });
    const warn = sec.slice(sec.indexOf("### Warnings")).split("\n").filter((x) => x.startsWith("- ")).slice(0, 2);
    assert.equal(J.i18n.t("warn.sensitive", { inst: "{inst}", pref: "{pref}" }), warn[0].slice(2));
    assert.equal(J.i18n.t("warn.commercial", { inst: "{inst}", pref: "{pref}" }), warn[1].slice(2));
    assert.equal(J.i18n.t("norm.met"), after(sec, "- Met:"));
  }
  J.i18n.setLang("en");
});

test("warnings and nudge follow the published conditions", () => {
  const c = placed({ code: { own: "main", trans: "full", sens: true } });
  c.tools.ChatGPT = true;
  let r = A.check(c);
  assert.deepEqual(r.warnings, ["sensitive"]); // no preferred tools configured: no commercial warning
  assert.equal(r.nudge, false);
  c.institution.pref1 = "Microsoft Copilot";
  r = A.check(c);
  assert.deepEqual(r.warnings, ["sensitive", "commercial"]);
  assert.equal(r.nudge, true);
  // A preferred tool is not listed again among the common tools.
  assert.ok(!A.otherTools(c).includes("Microsoft Copilot"));
  c.prefUsed.pref1 = true;
  assert.equal(A.check(c).nudge, false);
  assert.equal(A.prefList(c, "en"), "Microsoft Copilot");
  assert.equal(A.prefList(A.newCase("x"), "nb"), "verktøyene som er godkjent ved [Lærestedets navn]");
});

test("open questions and the no-AI consistency check", () => {
  const c = A.newCase("t");
  let keys = A.check(c).open.map((x) => x.key);
  assert.deepEqual(keys, ["out.work", "out.tools", "out.uses", "out.confirm"]);
  c.uses.plan.on = true;
  keys = A.check(c).open.map((x) => x.key);
  assert.ok(keys.includes("out.own") && keys.includes("out.trans"));
  c.uses.plan.own = "much";
  c.uses.plan.trans = "none";
  assert.ok(A.check(c).open.some((x) => x.key === "out.reflect" && x.params.quad === "q4"));
  c.reflections.q4 = "Notes.";
  assert.ok(!A.check(c).open.some((x) => x.key === "out.reflect"));
  c.declaration.noAI = true;
  assert.deepEqual(A.check(c).checks.map((x) => x.id), ["D1"]);
});

test("examples load, are labelled as invented and round-trip through export", () => {
  assert.equal(A.EXAMPLES.length, 2);
  for (const e of A.EXAMPLES) {
    assert.match(e.title.en, /^Invented example/);
    assert.match(e.title.nb, /^Oppdiktet eksempel/);
    const rec = J.record.create("ai-use-compass", "0.1.0", J.record.clone(e.data), "x");
    const res = W.parse(W.exportText(rec, A.SCHEMA, {}), "ai-use-compass", A.validate);
    assert.ok(res.ok);
    assert.deepEqual(res.record.data, e.data);
  }
  const t = A.check(A.EXAMPLES[1].data);
  assert.ok(t.groups.q4 && t.groups.q3 && t.groups.q1);
  assert.deepEqual(t.warnings, ["sensitive", "commercial"]);
});

test("import validation rejects files without uses", () => {
  assert.equal(A.validate(null), "import.noData");
  assert.equal(A.validate({ work: {} }), "import.malformed");
  assert.equal(A.validate({ uses: {} }), null);
});

test("every English key has a Norwegian string", () => {
  assert.deepEqual(J.i18n.missing("nb"), []);
});

test("Declaration gate (IC2-15, IC2-16): no declaration while the record contradicts itself or is unconfirmed", () => {
  const c = J.record.clone(A.EXAMPLES[0].data);
  assert.ok(A.activeUses(c).length, "the example records AI use");
  c.declaration.noAI = true;
  c.declaration.confirmed = true;
  c.declaration.confirmedFor = A.declarationKey(c);
  assert.equal(A.declarationGate(c), "contradiction", "a contradictory record yields no declaration, even if confirmed");
  c.declaration.noAI = false;
  c.declaration.confirmed = false;
  c.declaration.confirmedFor = "";
  assert.equal(A.declarationGate(c), "unconfirmed");
  assert.ok(A.check(c).open.some((o) => o.key === "out.confirm"));
  c.declaration.confirmed = true;
  c.declaration.confirmedFor = A.declarationKey(c);
  assert.equal(A.declarationGate(c), null, "confirmed and consistent: released");
  c.declaration.format = c.declaration.format === "short" ? "standard" : "short";
  assert.equal(A.declarationGate(c), "changed", "an edit after confirming withholds it again");
  assert.equal(A.lapseConfirmation(c), true);
  assert.equal(c.declaration.confirmed, false);
  assert.equal(A.declarationGate(c), "changed");
  c.declaration.format = A.EXAMPLES[0].data.declaration.format;
  c.declaration.confirmed = true;
  c.declaration.confirmedFor = A.declarationKey(c);
  c.declaration.lang = "nb";
  assert.equal(A.declarationGate(c), null, "a change of output language alone keeps the confirmation");
});
