# Kapitelvis udvikling af Mathhub

Dette er den faste arbejdsgang for at gøre alle 287 HF Matematik C-lektioner færdige uden at bygge én generator og én skærm pr. lektion.

## Hvad der allerede findes

- De 287 manuskripter og læringsmål ligger i `data/curriculum.json`.
- Qwen har foreslået tre aktiviteter pr. lektion i `docs/curriculum-drafts/`. Alle 24 kapitler har en strukturelt gyldig **kladde**. Den er hverken et facit eller en elevopgave.
- En del lektioner har en Qwen-kontrakt, som lader modellen foreslå værdier og en plan, mens appen beregner facit og tegner SVG fra kontrollerede data. `scripts/prepare-curriculum-batch.js` rapporterer præcis hvor mange.

Elevstien har fire trin: introduktion/video, otte øveopgaver, to forståelsesopgaver og to selvstændige opgaver. Der vises ikke længere et separat løst eksempel før opgaverne. Gennemregnede løsninger kan vises som feedback efter et svar.

## Hurtigere arbejdsgang

1. **Vælg et kapitel.** Brug batchrapportens `nextGroups` til at samle lektioner med samme input, matematisk kontrol og visuelle behov. Kladdernes grupper er kun forslag; kontrollér altid manuskriptet.
2. **Udvid en fælles matematisk kontrakt for gruppen.** Genbrug eksisterende tal-, brøk-, udtryks-, graf- og tabelinput. Beskriv de konkrete færdigheder og opgavepositioner ud fra manuskripterne. Øvefasen skal overvejende kræve beregning eller matematisk handling; begrebsvalg bruges, når det faktisk tester forståelse.
3. **Generér i afgrænsede batches.** Qwen foreslår varierede værdier, situationer og opgaveplaner. Appen beregner facit deterministisk, kontrollerer struktur og variation og bygger illustrationer fra sikre specifikationer. Gem kun komplette, validerede opgavebanker. Genbrug dem til senere elever.

Hvis én Qwen-opgave er ugyldig, forsøger appen højst to målrettede rettelser af netop den position og validerer derefter hele banken igen. Den bruger ikke gentagne fulde kapitelkald på samme ugyldige regnestykke. Når rettelsen stadig fejler, gemmes ingen opgaver fra banken; rapporten viser fejlen.
4. **Gennemgå hele kapitlet.** Kontrollér regnestykker, hints, feedback og diagrammer mod manuskripterne. Test korrekte og forkerte svar, erstatningsopgave på samme mål, genindlæsning, selvstændig del samt mobil og desktop. En strukturelt gyldig kladde eller en komplet bank er ikke det samme som en gennemgået elevoplevelse.
5. **Rapportér ærligt.** Hold status adskilt for manuskript, kladde, implementeret kontrakt, 12 validerede bankpositioner og manuel gennemgang. Åbn ikke en lektion alene fordi en kladde findes.

Batchrapporten markerer også `practice-choice-heavy`, når mindst fem af otte øveopgaver i en kodevalideret bank er multiple choice. Det er et signal til faglig gennemgang, ikke automatisk kassation: nogle begrebslektioner har brug for valg, mens regnelektioner bør kræve skrevne svar og matematiske handlinger.

Fritekstsvar, uunderbyggede historier og matematiske diagrammer kræver særskilt faglig kontrol. En modelpåstand om facit er ikke validering. Et modelnavn i databasen beviser heller ikke, at et live API-kald fandt sted.

## Værktøjer

Se hele pensum og forslag til næste fælles grupper:

```bash
node scripts/prepare-curriculum-batch.js --summary
node scripts/prepare-curriculum-batch.js --chapter HF-MAT-C-11 --summary
```

Med en eller flere **lokale** SQLite-banker kan rapporten også kontrollere gemte Qwen-opgaver uden at ændre databasen:

```bash
node scripts/prepare-curriculum-batch.js --chapter HF-MAT-C-11 --summary --db scratch/curriculum-batch.sqlite
```

For et afgrænset, betalt udviklingskørsel sættes `qwen_apikey` som serverhemmelighed, og en SQLite-bank under `scratch/` bruges. Kommandoen genererer højst to lektioner pr. kørsel som standard. Den eksisterende daglige grænse for modelkald og tokens gælder fortsat.

```bash
MATHHUB_AI_AUTHORING=1 MATHHUB_STORAGE=sqlite NODE_USE_ENV_PROXY=1 \
  node scripts/prepare-curriculum-batch.js --chapter HF-MAT-C-11 \
  --db scratch/curriculum-batch.sqlite --generate --max-lessons 2 \
  --output scratch/curriculum-batch-report.json
```

Kun lektioner med en implementeret kontrakt forsøges genereret. Rapporten viser `missingContracts` for de øvrige; de skal først have en fælles matematisk kontrakt. Batchkommandoen skriver aldrig til Neon og offentliggør ikke opgaver. Brug `node scripts/review-curriculum-drafts.js` til strukturel kontrol af kladderne og `npm test` til kodekontrol. Afslut med elevgennemgang i browseren.

Hvis en eksisterende bank ikke består Qwen-auditen, springer batchværktøjet den over og markerer `existing-bank-not-qwen-validated` eller `partial-bank-needs-repair`. Den sletter ikke elevdata eller overskriver ufuldstændige banker automatisk.

## Statusbetegnelser

| Betegnelse | Hvad den betyder |
| --- | --- |
| `draft-unreviewed` | Qwens interne aktivitetsforslag består strukturkontrol. |
| `curriculum-only` | Manuskript og kladde findes, men ingen Qwen-kontrakt. |
| `bank-not-checked` | Ingen SQLite-bank blev angivet; opgavernes lagringsstatus er ukendt. |
| `qwen-contract-no-complete-bank` | Kontrakten findes, men færre end 12 gemte, kodevaliderede Qwen-positioner. |
| `stored-tasks-validated` | 12 positioner i en lokal bank består kodevalidering. Faglig og visuel elevgennemgang skal stadig dokumenteres. |

Denne arbejdsgang er den praktiske plan for den videre udvikling. Opdater rapporten efter hver gruppe og behold begrænsningerne synlige, indtil alle lektioner er gennemgået.
