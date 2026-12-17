<!-- Copied unchanged from eldenax/ai-use-compass, skills/ai-use-compass/references/texts.md at commit c944d29, so that tests/aiusecompass.test.mjs can check that Module 02 reproduces the published texts verbatim. Do not edit; replace with a newer copy if the published compass changes. -->

# AI Use Compass – texts and templates

Generated from the AI Use Compass web page (https://eldenax.github.io/ai-use-compass/, branch `gh-pages`). Do not edit by hand. Use these texts verbatim; fill the `{...}` slots.

## English (`en`)

### Kinds of work

| id | label | phrase used in sentences |
|---|---|---|
| article | Article or paper | this article |
| thesis | Assignment or thesis | this assignment |
| research | Research project | this research project |
| project | Development or teaching project | this project |
| other | Other work | this work |

### Uses

| id | label | purpose phrase (declaration) | why the norm |
|---|---|---|---|
| plan | Planning, outlining and structuring | plan and structure the work | Structure shapes the argument, but an outline is easy to inspect and change yourself. |
| lit | Searching for literature and sources | search for literature and sources | AI search tools miss and invent sources. Read and select every source yourself, and say how you searched. |
| sum | Summarising or explaining texts | summarise and explain texts | A summary is only usable once you have checked it against the original text. |
| idea | Generating ideas or research questions | generate ideas and research questions | Research questions are part of your own contribution, so say where an idea came from. |
| design | Design, method and approach | discuss design, method and approach | Method choices carry the scholarly responsibility for the whole work, and readers need to know how they were made. |
| code | Data analysis or coding | support data analysis or coding | Analysis must be reproducible: understand every step, and describe the AI use in the methods section. |
| draft | Drafting text | draft parts of the text | Generated text in the final work is where ownership and disclosure matter most; most journals require it to be declared. |
| lang | Language editing or translation | improve language and readability or translate text | Editing grammar and readability leaves the thinking with you, and many journals exempt it from declaration. |
| ref | References and citations | check references and citation formatting | Invented or wrong references are a common AI error, so every reference must be checked against the source. |
| resp | Feedback on my own draft | obtain feedback on drafts | Feedback helps only if you judge it critically instead of accepting it wholesale. |

### Axes

- Ownership: who is doing the thinking? 0 = AI does the thinking for me, 100 = I think, judge and verify
- Transparency: how visible is the use? 0 = Hidden / undocumented, 100 = Fully disclosed
- Involves special categories of personal data

### Quadrants

- **q1 – Responsible tool use:** You keep ownership of the thinking and you disclose the use. The main question is whether the practice holds up and can be defended over time.
- **q2 – Invisible assistance:** You do the thinking yourself, but the use is poorly documented. The main issue is transparency.
- **q3 – Open delegation:** You disclose the use, but AI does a large share of the thinking. Being open about it does not by itself settle who is responsible for the result.
- **q4 – Responsibility gap:** AI does much of the thinking and the use is barely disclosed. Reconsider or change this practice.

### Reflection lenses (asked for every quadrant that has a use)

- **Consequences:** What does this use gain you, and what could be lost or distorted by relying on it?
- **Duties:** Does this use follow the guidelines at {inst} and the rules of your programme, journal, funder or project?
- **Skills and judgement:** Does this use strengthen the skills and judgement you are expected to develop in your studies, research or professional work?
- **Responsibility:** Could you explain, defend and take responsibility for the claim, analysis or text that comes out of it?

### Norms

Sustainable AI use is use you could keep up over time without eroding your own competence, misleading readers or shifting responsibility onto the tool. The norms below set a minimum position on each axis for each kind of use. They are a starting point for discussion rather than a rule, so check them against the guidelines at {inst}.

- Ownership never goes below 50: whatever the task, you remain the one who judges and verifies.
- Transparency rises with how much AI output survives into the final work, and with how hard errors are to spot afterwards.
- The highest norms apply where the scholarly contribution itself is at stake (drafting, method, analysis) and where errors are easy to miss (references, code).
- Light language editing is the one use where lower transparency can be acceptable, since many journals do not require it to be declared.
- Special categories of personal data: no score makes such use sustainable on its own. It also needs an approved tool and the necessary privacy clearance.

How to read the numbers: 75–100 means you kept the main responsibility and checked the output independently, or fully disclosed the use; 50–74 means substantial responsibility, or mostly documented; 25–49 means AI contributed materially, or partly documented; 0–24 means AI did much of the thinking, or the use was not documented.

- Norm line: Suggested norm: ownership ≥ {own} · transparency ≥ {trans}.
- Met: Meets the suggested norm.
- Gap: Below the norm on {parts}. (parts: "ownership (−n)", "transparency (−n)", joined with "and")
- Extra for sensitive data: Also needs an approved tool and privacy clearance.
- Summary: Sustainability check: {m} of {n} uses meet the suggested norm. / Sustainability check: {m} of 1 use meets the suggested norm.
- Below the suggested norm: To raise ownership, do the reasoning and the checking yourself and use AI output as material to work on. To raise transparency, keep a log as you go and declare the use.

### Warnings (special categories of personal data)

- You have marked one or more uses as involving special categories of personal data. Do not enter such data into an AI service before you have checked the rules at {inst} and the privacy requirements that apply to your work. This also applies to {pref}.
- Services such as ChatGPT, Claude or Gemini on private accounts are not among the tools preferred at {inst}. Use {pref} with your institutional account instead, and still check the rules first.
- If no institution is given, use "[University name]" for {inst} and "the tools approved by {inst}" for {pref}.

### AI use log

Heading: `AI USE LOG` (add " – {title}" if there is a title)

- Intro, one tool: While working on {work}, I used {tool} as a generative AI assistant.
- Intro, several tools: While working on {work}, I used the following generative AI assistants: {tool1}, {tool2}.
- No tools: No AI tool has been selected for {work} yet.
- No uses: No AI use has been registered.

One sentence per use: "For {use label, lower case}, " + ownership clause + ". " + transparency clause + "." + sensitive clause

| ownership | clause |
|---|---|
| ≥ 75 | I kept the main responsibility for the reasoning and checked the output independently |
| 50–74 | I kept substantial responsibility for the reasoning and reviewed the output before using it |
| 25–49 | the AI contributed materially to the reasoning, and I reviewed and adapted its output |
| 0–24 | the AI did a substantial part of the thinking, so the output needed careful independent checking |

| transparency | sentence |
|---|---|
| ≥ 75 | This use was fully documented or disclosed. |
| 50–74 | This use was mostly documented. |
| 25–49 | This use was only partly documented. |
| 0–24 | This use was not systematically documented. |

Sensitive clause (appended): The activity involved special categories of personal data and therefore needs a separate privacy and data-protection review.

Closing: I remain responsible for the accuracy, interpretation, source checking, argument and final wording of {work}.

### Journal declaration

Formats: `standard` = Standard declaration (common journal format); `detailed` = Detailed statement; `short` = Short note for Methods or Acknowledgements. Written as: Single author (I) / Several authors (we).

**standard, I:** heading "Declaration of generative AI and AI-assisted technologies in the writing process". During the preparation of {work}, I used {tools} in order to {purposes}. After using these tools, I reviewed and edited the content as needed and take full responsibility for the content of the publication.

**standard, we:** heading "Declaration of generative AI and AI-assisted technologies in the writing process". During the preparation of {work}, the authors used {tools} in order to {purposes}. After using these tools, the authors reviewed and edited the content as needed and take full responsibility for the content of the publication.

**detailed, I:** heading "Statement on the use of generative AI". I used {tools} while preparing {work}. The tools were used to {purposes}. All AI-generated suggestions were assessed critically, and facts, references and quotations were checked against the original sources. No AI tool is credited as an author. I take full responsibility for the content.

**detailed, we:** heading "Statement on the use of generative AI". The authors used {tools} while preparing {work}. The tools were used to {purposes}. All AI-generated suggestions were assessed critically, and facts, references and quotations were checked against the original sources. No AI tool is credited as an author. The authors take full responsibility for the content.

**short, I:** I used {tools} to {purposes}. I reviewed all AI-generated output and take full responsibility for the content.

**short, we:** The authors used {tools} to {purposes}. The authors reviewed all AI-generated output and take full responsibility for the content.

In `detailed`, if any use has ownership < 50, insert after the purposes sentence: In some of these tasks the AI contributed substantially to the content, and these parts were checked with particular care against the sources.

With one tool, `standard` reads: During the preparation of {work}, I used {tools} in order to {purposes}. After using this tool, I reviewed and edited the content as needed and take full responsibility for the content of the publication.

**No AI used:** heading "Declaration of generative AI use". No generative AI or AI-assisted technologies were used in the preparation of {work}.

Placeholders when empty: tools "[select the AI tools you used]", purposes "[describe what you used the tools for]". Tools and purposes are joined as "a, b and c"; tool versions and dates go in brackets after the tools.

## Norsk (bokmål) (`nb`)

### Kinds of work

| id | label | phrase used in sentences |
|---|---|---|
| article | Artikkel | denne artikkelen |
| thesis | Oppgave eller avhandling | denne oppgaven |
| research | Forskningsprosjekt | dette forskningsprosjektet |
| project | Utviklings- eller undervisningsprosjekt | dette prosjektet |
| other | Annet arbeid | dette arbeidet |

### Uses

| id | label | purpose phrase (declaration) | why the norm |
|---|---|---|---|
| plan | Planlegging, disposisjon og struktur | planlegge og strukturere arbeidet | Strukturen former argumentet, men en disposisjon er lett å gjennomgå og endre selv. |
| lit | Søk etter litteratur og kilder | søke etter litteratur og kilder | KI-søkeverktøy overser og dikter opp kilder. Les og velg hver kilde selv, og oppgi hvordan du søkte. |
| sum | Oppsummering eller forklaring av tekster | oppsummere og forklare tekster | Et sammendrag kan bare brukes når du har sjekket det mot originalteksten. |
| idea | Idéer og problemstillinger | utvikle idéer og problemstillinger | Problemstillinger er en del av ditt eget bidrag, så oppgi hvor en idé kom fra. |
| design | Design, metode og tilnærming | drøfte design, metode og tilnærming | Metodevalg bærer det faglige ansvaret for hele arbeidet, og leserne må vite hvordan de ble tatt. |
| code | Dataanalyse eller koding | støtte dataanalyse eller koding | Analysen må kunne etterprøves: forstå hvert steg, og beskriv KI-bruken i metodedelen. |
| draft | Utkast til tekst | skrive utkast til deler av teksten | KI-generert tekst i det ferdige arbeidet er der eierskap og åpenhet betyr mest; de fleste tidsskrifter krever at det oppgis. |
| lang | Språkvask eller oversettelse | forbedre språk og lesbarhet eller oversette tekst | Rettelse av grammatikk og lesbarhet lar tenkningen bli hos deg, og mange tidsskrifter krever ikke at det oppgis. |
| ref | Referanser og kildehenvisninger | kontrollere referanser og kildehenvisninger | Oppdiktede eller feil referanser er en vanlig KI-feil, så hver referanse må sjekkes mot kilden. |
| resp | Respons på eget utkast | få respons på utkast | Respons hjelper bare hvis du vurderer den kritisk i stedet for å godta den i sin helhet. |

### Axes

- Eierskap: hvem gjør tenkningen? 0 = KI tenker for meg, 100 = Jeg tenker, vurderer og kontrollerer
- Åpenhet: hvor synlig er bruken? 0 = Skjult / ikke dokumentert, 100 = Fullt oppgitt
- Involverer særlige kategorier av personopplysninger

### Quadrants

- **q1 – Ansvarlig verktøybruk:** Du beholder eierskapet til tenkningen og oppgir bruken. Hovedspørsmålet er om praksisen holder og er faglig forsvarlig over tid.
- **q2 – Usynlig hjelp:** Du gjør tenkningen selv, men bruken er dårlig dokumentert. Hovedspørsmålet er åpenhet.
- **q3 – Åpen delegering:** Du oppgir bruken, men KI gjør en stor del av tenkningen. Åpenhet alene avgjør ikke hvem som har ansvaret for resultatet.
- **q4 – Ansvarsgap:** KI gjør mye av tenkningen og bruken er knapt oppgitt. Denne praksisen bør revurderes eller endres.

### Reflection lenses (asked for every quadrant that has a use)

- **Konsekvenser:** Hva vinner du på denne bruken, og hva kan gå tapt eller forvrenges når du stoler på den?
- **Plikter:** Er bruken i tråd med retningslinjene ved {inst} og reglene for studieprogrammet, tidsskriftet, finansieringskilden eller prosjektet?
- **Ferdigheter og dømmekraft:** Styrker bruken ferdighetene og dømmekraften du forventes å utvikle i studier, forskning eller yrkesliv?
- **Ansvar:** Kan du forklare, forsvare og ta ansvar for påstanden, analysen eller teksten som kommer ut av den?

### Norms

Bærekraftig KI-bruk er bruk du kan holde fast ved over tid uten å svekke din egen kompetanse, villede leserne eller skyve ansvaret over på verktøyet. Normene nedenfor angir en minsteposisjon på hver akse for hver type bruk. De er et utgangspunkt for drøfting, ikke en regel, så sjekk dem mot retningslinjene ved {inst}.

- Eierskap går aldri under 50: uansett oppgave er det du som vurderer og kontrollerer.
- Kravet til åpenhet øker jo mer KI-innhold som blir stående i det ferdige arbeidet, og jo vanskeligere feil er å oppdage i etterkant.
- De strengeste normene gjelder der selve det faglige bidraget står på spill (tekstutkast, metode, analyse) og der feil lett blir oversett (referanser, kode).
- Lett språkvask er den eneste bruken der lavere åpenhet kan være akseptabelt, siden mange tidsskrifter ikke krever at den oppgis.
- Særlige kategorier av personopplysninger: ingen poengsum gjør slik bruk bærekraftig i seg selv. Det kreves også et godkjent verktøy og nødvendig personvernklarering.

Slik leser du tallene: 75–100 betyr at du beholdt hovedansvaret og kontrollerte resultatet selvstendig, eller at bruken er fullt oppgitt; 50–74 betyr vesentlig ansvar, eller i hovedsak dokumentert; 25–49 betyr at KI bidro vesentlig, eller delvis dokumentert; 0–24 betyr at KI gjorde mye av tenkningen, eller at bruken ikke ble dokumentert.

- Norm line: Foreslått norm: eierskap ≥ {own} · åpenhet ≥ {trans}.
- Met: Oppfyller den foreslåtte normen.
- Gap: Under normen for {parts}. (parts: "eierskap (−n)", "åpenhet (−n)", joined with "og")
- Extra for sensitive data: Krever også et godkjent verktøy og personvernklarering.
- Summary: Bærekraftsjekk: {m} av {n} bruksformer oppfyller den foreslåtte normen. / Bærekraftsjekk: {m} av 1 bruksformer oppfyller den foreslåtte normen.
- Under den foreslåtte normen: For å øke eierskapet: gjør resonneringen og kontrollen selv, og bruk KI-resultatet som materiale å arbeide med. For å øke åpenheten: før logg underveis og oppgi bruken.

### Warnings (special categories of personal data)

- Du har markert én eller flere bruksformer som involverer særlige kategorier av personopplysninger. Ikke legg inn slike opplysninger i en KI-tjeneste før du har sjekket reglene ved {inst} og personvernkravene som gjelder for arbeidet ditt. Dette gjelder også {pref}.
- Tjenester som ChatGPT, Claude eller Gemini på private kontoer er ikke blant verktøyene som foretrekkes ved {inst}. Bruk heller {pref} med institusjonskontoen din, og sjekk likevel reglene først.
- If no institution is given, use "[Lærestedets navn]" for {inst} and "verktøyene som er godkjent ved {inst}" for {pref}.

### AI use log

Heading: `KI-LOGG` (add " – {title}" if there is a title)

- Intro, one tool: I arbeidet med {work} brukte jeg {tool} som generativ KI-assistent.
- Intro, several tools: I arbeidet med {work} brukte jeg følgende generative KI-assistenter: {tool1}, {tool2}.
- No tools: Ingen KI-verktøy er valgt for {work} ennå.
- No uses: Ingen KI-bruk er registrert.

One sentence per use: "Når det gjelder {use label, lower case}, " + ownership clause + ". " + transparency clause + "." + sensitive clause

| ownership | clause |
|---|---|
| ≥ 75 | beholdt jeg hovedansvaret for resonnementet og kontrollerte resultatet selvstendig |
| 50–74 | beholdt jeg et vesentlig ansvar for resonnementet og gjennomgikk resultatet før bruk |
| 25–49 | bidro KI vesentlig til resonnementet, og jeg gjennomgikk og bearbeidet resultatet |
| 0–24 | gjorde KI en stor del av tenkningen, og resultatet krevde derfor grundig uavhengig kontroll |

| transparency | sentence |
|---|---|
| ≥ 75 | Denne bruken ble fullt dokumentert eller oppgitt. |
| 50–74 | Denne bruken ble i hovedsak dokumentert. |
| 25–49 | Denne bruken ble bare delvis dokumentert. |
| 0–24 | Denne bruken ble ikke systematisk dokumentert. |

Sensitive clause (appended): Aktiviteten involverte særlige kategorier av personopplysninger og krever derfor en egen vurdering av personvern og databeskyttelse.

Closing: Jeg er fortsatt ansvarlig for nøyaktighet, fortolkning, kildekontroll, argumentasjon og endelig ordlyd i {work}.

### Journal declaration

Formats: `standard` = Standarderklæring (vanlig tidsskriftformat); `detailed` = Utfyllende erklæring; `short` = Kort merknad til metode- eller takkedelen. Written as: Én forfatter (jeg) / Flere forfattere (vi).

**standard, I:** heading "Erklæring om bruk av generativ KI og KI-assisterte verktøy i skriveprosessen". Under arbeidet med {work} brukte jeg {tools} til å {purposes}. Etter bruk av disse verktøyene har jeg gjennomgått og redigert innholdet etter behov, og jeg tar fullt ansvar for innholdet i publikasjonen.

**standard, we:** heading "Erklæring om bruk av generativ KI og KI-assisterte verktøy i skriveprosessen". Under arbeidet med {work} brukte forfatterne {tools} til å {purposes}. Etter bruk av disse verktøyene har forfatterne gjennomgått og redigert innholdet etter behov, og forfatterne tar fullt ansvar for innholdet i publikasjonen.

**detailed, I:** heading "Erklæring om bruk av generativ KI". Jeg brukte {tools} i arbeidet med {work}. Verktøyene ble brukt til å {purposes}. Alle KI-genererte forslag ble vurdert kritisk, og fakta, referanser og sitater ble kontrollert mot originalkildene. Ingen KI-verktøy er oppført som forfatter. Jeg tar fullt ansvar for innholdet.

**detailed, we:** heading "Erklæring om bruk av generativ KI". Forfatterne brukte {tools} i arbeidet med {work}. Verktøyene ble brukt til å {purposes}. Alle KI-genererte forslag ble vurdert kritisk, og fakta, referanser og sitater ble kontrollert mot originalkildene. Ingen KI-verktøy er oppført som forfatter. Forfatterne tar fullt ansvar for innholdet.

**short, I:** Jeg brukte {tools} til å {purposes}. Jeg har gjennomgått alt KI-generert innhold og tar fullt ansvar for innholdet.

**short, we:** Forfatterne brukte {tools} til å {purposes}. Forfatterne har gjennomgått alt KI-generert innhold og tar fullt ansvar for innholdet.

In `detailed`, if any use has ownership < 50, insert after the purposes sentence: I noen av oppgavene bidro KI vesentlig til innholdet, og disse delene ble kontrollert særlig nøye mot kildene.

With one tool, `standard` reads: Under arbeidet med {work} brukte jeg {tools} til å {purposes}. Etter bruk av dette verktøyet har jeg gjennomgått og redigert innholdet etter behov, og jeg tar fullt ansvar for innholdet i publikasjonen.

**No AI used:** heading "Erklæring om bruk av generativ KI". Ingen generativ KI eller KI-assisterte verktøy ble brukt i arbeidet med {work}.

Placeholders when empty: tools "[velg KI-verktøyene du brukte]", purposes "[beskriv hva du brukte verktøyene til]". Tools and purposes are joined as "a, b og c"; tool versions and dates go in brackets after the tools.

## Svenska (`sv`)

### Kinds of work

| id | label | phrase used in sentences |
|---|---|---|
| article | Artikel | denna artikel |
| thesis | Uppgift eller uppsats | denna uppgift |
| research | Forskningsprojekt | detta forskningsprojekt |
| project | Utvecklings- eller undervisningsprojekt | detta projekt |
| other | Annat arbete | detta arbete |

### Uses

| id | label | purpose phrase (declaration) | why the norm |
|---|---|---|---|
| plan | Planering, disposition och struktur | planera och strukturera arbetet | Strukturen formar argumentet, men en disposition är lätt att granska och ändra själv. |
| lit | Sökning efter litteratur och källor | söka efter litteratur och källor | AI-sökverktyg missar och hittar på källor. Läs och välj varje källa själv, och redovisa hur du sökte. |
| sum | Sammanfattning eller förklaring av texter | sammanfatta och förklara texter | En sammanfattning kan bara användas när du har kontrollerat den mot originaltexten. |
| idea | Idéer och frågeställningar | utveckla idéer och frågeställningar | Frågeställningar är en del av ditt eget bidrag, så redovisa var en idé kom ifrån. |
| design | Design, metod och tillvägagångssätt | diskutera design, metod och tillvägagångssätt | Metodval bär det vetenskapliga ansvaret för hela arbetet, och läsarna behöver veta hur de gjordes. |
| code | Dataanalys eller kodning | stödja dataanalys eller kodning | Analysen måste gå att reproducera: förstå varje steg och beskriv AI-användningen i metodavsnittet. |
| draft | Textutkast | skriva utkast till delar av texten | AI-genererad text i det färdiga arbetet är där ägarskap och öppenhet betyder mest; de flesta tidskrifter kräver att det redovisas. |
| lang | Språkgranskning eller översättning | förbättra språk och läsbarhet eller översätta text | Rättning av grammatik och läsbarhet lämnar tänkandet hos dig, och många tidskrifter kräver inte att det redovisas. |
| ref | Referenser och källhänvisningar | kontrollera referenser och källhänvisningar | Påhittade eller felaktiga referenser är ett vanligt AI-fel, så varje referens måste kontrolleras mot källan. |
| resp | Respons på eget utkast | få respons på utkast | Respons hjälper bara om du bedömer den kritiskt i stället för att godta den i sin helhet. |

### Axes

- Ägarskap: vem står för tänkandet? 0 = AI tänker åt mig, 100 = Jag tänker, bedömer och kontrollerar
- Transparens: hur synlig är användningen? 0 = Dold / odokumenterad, 100 = Fullt redovisad
- Omfattar särskilda kategorier av personuppgifter

### Quadrants

- **q1 – Ansvarsfull verktygsanvändning:** Du behåller ägarskapet över tänkandet och redovisar användningen. Huvudfrågan är om praktiken håller och går att försvara över tid.
- **q2 – Osynlig hjälp:** Du står själv för tänkandet, men användningen är dåligt dokumenterad. Huvudfrågan är transparens.
- **q3 – Öppen delegering:** Du redovisar användningen, men AI står för en stor del av tänkandet. Öppenhet ensam avgör inte vem som bär ansvaret för resultatet.
- **q4 – Ansvarsgap:** AI står för mycket av tänkandet och användningen redovisas knappt. Denna praktik bör omprövas eller ändras.

### Reflection lenses (asked for every quadrant that has a use)

- **Konsekvenser:** Vad vinner du på denna användning, och vad kan gå förlorat eller förvrängas när du förlitar dig på den?
- **Plikter:** Följer användningen riktlinjerna vid {inst} och reglerna för din utbildning, tidskrift, finansiär eller ditt projekt?
- **Färdigheter och omdöme:** Stärker användningen de färdigheter och det omdöme du förväntas utveckla i studier, forskning eller yrkesliv?
- **Ansvar:** Kan du förklara, försvara och ta ansvar för påståendet, analysen eller texten som blir resultatet?

### Norms

Hållbar AI-användning är användning du kan hålla fast vid över tid utan att försvaga din egen kompetens, vilseleda läsarna eller lägga över ansvaret på verktyget. Normerna nedan anger en lägsta position på varje axel för varje typ av användning. De är en utgångspunkt för diskussion, inte en regel, så kontrollera dem mot riktlinjerna vid {inst}.

- Ägarskapet går aldrig under 50: oavsett uppgift är det du som bedömer och kontrollerar.
- Kravet på transparens ökar ju mer AI-innehåll som blir kvar i det färdiga arbetet, och ju svårare fel är att upptäcka i efterhand.
- De strängaste normerna gäller där själva det vetenskapliga bidraget står på spel (textutkast, metod, analys) och där fel lätt förbises (referenser, kod).
- Lätt språkgranskning är den enda användning där lägre transparens kan vara godtagbar, eftersom många tidskrifter inte kräver att den redovisas.
- Särskilda kategorier av personuppgifter: inget värde gör sådan användning hållbar i sig. Den kräver också ett godkänt verktyg och nödvändig integritetsprövning.

Så läser du siffrorna: 75–100 betyder att du behöll huvudansvaret och kontrollerade resultatet självständigt, eller att användningen är fullt redovisad; 50–74 betyder betydande ansvar, eller i huvudsak dokumenterad; 25–49 betyder att AI bidrog väsentligt, eller delvis dokumenterad; 0–24 betyder att AI stod för mycket av tänkandet, eller att användningen inte dokumenterades.

- Norm line: Föreslagen norm: ägarskap ≥ {own} · transparens ≥ {trans}.
- Met: Uppfyller den föreslagna normen.
- Gap: Under normen för {parts}. (parts: "ägarskap (−n)", "transparens (−n)", joined with "och")
- Extra for sensitive data: Kräver också ett godkänt verktyg och integritetsprövning.
- Summary: Hållbarhetskontroll: {m} av {n} användningar uppfyller den föreslagna normen. / Hållbarhetskontroll: {m} av 1 användningar uppfyller den föreslagna normen.
- Under den föreslagna normen: För att öka ägarskapet: gör resonemanget och kontrollen själv och använd AI-resultatet som material att arbeta med. För att öka transparensen: för logg under arbetet och redovisa användningen.

### Warnings (special categories of personal data)

- Du har markerat en eller flera användningar som omfattar särskilda kategorier av personuppgifter. Ange inte sådana uppgifter i en AI-tjänst innan du har kontrollerat reglerna vid {inst} och de integritetskrav som gäller för ditt arbete. Detta gäller även {pref}.
- Tjänster som ChatGPT, Claude eller Gemini på privata konton hör inte till de verktyg som föredras vid {inst}. Använd {pref} med ditt konto vid lärosätet i stället, och kontrollera ändå reglerna först.
- If no institution is given, use "[Lärosätets namn]" for {inst} and "de verktyg som är godkända vid {inst}" for {pref}.

### AI use log

Heading: `AI-LOGG` (add " – {title}" if there is a title)

- Intro, one tool: I arbetet med {work} använde jag {tool} som generativ AI-assistent.
- Intro, several tools: I arbetet med {work} använde jag följande generativa AI-assistenter: {tool1}, {tool2}.
- No tools: Inget AI-verktyg har valts för {work} ännu.
- No uses: Ingen AI-användning har registrerats.

One sentence per use: "När det gäller {use label, lower case} " + ownership clause + ". " + transparency clause + "." + sensitive clause

| ownership | clause |
|---|---|
| ≥ 75 | behöll jag huvudansvaret för resonemanget och kontrollerade resultatet självständigt |
| 50–74 | behöll jag ett betydande ansvar för resonemanget och granskade resultatet före användning |
| 25–49 | bidrog AI väsentligt till resonemanget, och jag granskade och bearbetade resultatet |
| 0–24 | stod AI för en stor del av tänkandet, och resultatet krävde därför noggrann oberoende kontroll |

| transparency | sentence |
|---|---|
| ≥ 75 | Denna användning dokumenterades eller redovisades fullt ut. |
| 50–74 | Denna användning dokumenterades i huvudsak. |
| 25–49 | Denna användning dokumenterades endast delvis. |
| 0–24 | Denna användning dokumenterades inte systematiskt. |

Sensitive clause (appended): Aktiviteten omfattade särskilda kategorier av personuppgifter och kräver därför en särskild granskning av integritet och dataskydd.

Closing: Jag är fortfarande ansvarig för korrekthet, tolkning, källkontroll, argumentation och slutlig formulering i {work}.

### Journal declaration

Formats: `standard` = Standarddeklaration (vanligt tidskriftsformat); `detailed` = Utförlig deklaration; `short` = Kort notis till metod- eller tackavsnittet. Written as: En författare (jag) / Flera författare (vi).

**standard, I:** heading "Deklaration om användning av generativ AI och AI-stödda verktyg i skrivprocessen". Under arbetet med {work} använde jag {tools} för att {purposes}. Efter användningen av dessa verktyg har jag granskat och redigerat innehållet vid behov, och jag tar fullt ansvar för publikationens innehåll.

**standard, we:** heading "Deklaration om användning av generativ AI och AI-stödda verktyg i skrivprocessen". Under arbetet med {work} använde författarna {tools} för att {purposes}. Efter användningen av dessa verktyg har författarna granskat och redigerat innehållet vid behov, och författarna tar fullt ansvar för publikationens innehåll.

**detailed, I:** heading "Deklaration om användning av generativ AI". Jag använde {tools} i arbetet med {work}. Verktygen användes för att {purposes}. Alla AI-genererade förslag granskades kritiskt, och fakta, referenser och citat kontrollerades mot originalkällorna. Inget AI-verktyg anges som författare. Jag tar fullt ansvar för innehållet.

**detailed, we:** heading "Deklaration om användning av generativ AI". Författarna använde {tools} i arbetet med {work}. Verktygen användes för att {purposes}. Alla AI-genererade förslag granskades kritiskt, och fakta, referenser och citat kontrollerades mot originalkällorna. Inget AI-verktyg anges som författare. Författarna tar fullt ansvar för innehållet.

**short, I:** Jag använde {tools} för att {purposes}. Jag har granskat allt AI-genererat innehåll och tar fullt ansvar för innehållet.

**short, we:** Författarna använde {tools} för att {purposes}. Författarna har granskat allt AI-genererat innehåll och tar fullt ansvar för innehållet.

In `detailed`, if any use has ownership < 50, insert after the purposes sentence: I vissa av uppgifterna bidrog AI väsentligt till innehållet, och dessa delar kontrollerades särskilt noggrant mot källorna.

With one tool, `standard` reads: Under arbetet med {work} använde jag {tools} för att {purposes}. Efter användningen av detta verktyg har jag granskat och redigerat innehållet vid behov, och jag tar fullt ansvar för publikationens innehåll.

**No AI used:** heading "Deklaration om användning av generativ AI". Ingen generativ AI eller AI-stödda verktyg användes i arbetet med {work}.

Placeholders when empty: tools "[välj de AI-verktyg du använde]", purposes "[beskriv vad du använde verktygen till]". Tools and purposes are joined as "a, b och c"; tool versions and dates go in brackets after the tools.

## Norms table (minimum ownership, minimum transparency, 0–100)

| use | ownership ≥ | transparency ≥ |
|---|---|---|
| plan | 60 | 50 |
| lit | 70 | 60 |
| sum | 70 | 50 |
| idea | 60 | 60 |
| design | 75 | 75 |
| code | 75 | 75 |
| draft | 80 | 85 |
| lang | 50 | 40 |
| ref | 80 | 50 |
| resp | 70 | 50 |

Quadrant: ownership ≥ 50 and transparency ≥ 50 → q1; ownership ≥ 50 only → q2; transparency ≥ 50 only → q3; neither → q4.
