# Latino Facile — produzione 9569

## Identità della versione

- **Deploy:** 9569, 24 novembre 2026; servizio esistente aggiornato.
- **Indirizzo pubblico invariato:** https://latino-facile-app-2.easy-peasy.site/
- **URL Cloud Run del servizio:** https://deploy-2a7acf3f-6363-wmoltmgh5q-uc.a.run.app
- **Checkpoint del codice pubblicato:** `0ac698e252fa4605ec8c3dc745127b536d893722` (`0ac698e`).
- **Anteprima:** condivisa e verificata prima della conferma esplicita di pubblicazione ricevuta in un nuovo messaggio. Il checkpoint successivo di sole guide non equivale a un nuovo deploy e non modifica `client/`, `server/` o `shared/`.

## Modifiche pubblicate rispetto alla 9566

1. **Pulsante `Parole sconosciute` uniforme nella finestra colori (`ColorDialog`):** inserito direttamente nella griglia bianca dei pulsanti colore con lo stesso identico stile degli altri pulsanti (sfondo bianco, bordo sottile arrotondato, pallino nero `#000000` a sinistra e testo scuro `Parole sconosciute`), propagando la scelta manuale sia nell'app sia nel PDF.
2. **Esclusione automatica delle frasi interamente in italiano e colorazione nera dei soli aiuti italiani nelle frasi latine:**
   - Le frasi interamente in italiano (sia introdotte da etichette come `Traduzione:` / `Trad.:` / `Versione italiana:`, sia autonome) vengono scartate automaticamente in analisi, nel conteggio parole (`client/src/lib/parole.ts`) e nella trascrizione da foto (`aiTranscribeLatino.ts`), senza comparire nell'elenco colorato, nella numerazione da `1.` o nel PDF.
   - Nelle frasi latine, gli aiuti lessicali in italiano tra parentesi (`(= respingono)`, `(= lodano)`, `(= fila)`, `(= ottiene)`, ecc.) e le parole italiane d'aiuto immerse nel latino restano visibili e vengono sempre contrassegnate in **nero** (`#000000`, testo bianco) sia nell'app sia nel PDF, restando escluse dall'analisi morfosintattica latina e dal testo inviato al traduttore.
3. **Tre pulsanti d'azione marroni, compatti e con icona affiancata:** `SCRIVI LA TRADUZIONE`, `MOSTRA TRADUZIONE` e `SCARICA IL PDF` usano lo sfondo marrone `#743F2A` con testo e icone bianchi, dimensioni più compatte, centratura su desktop e mobile e icona della **penna** affiancata a sinistra della scritta `SCRIVI LA TRADUZIONE` sulla stessa riga come gli altri due pulsanti.
4. **Funzionalità già consolidate preservate:** estetica carta/terracotta del *Widget metacognitivo per il calcolo di equazioni* con riquadro espandibile `PRIVACY E IA` in prima pagina, numerazione frasi sempre da `1.`, dicitura aggiornata sulle parole nere (`LE PAROLE NON RICONOSCIUTE DALL’IA OPPURE PAROLE CHE NON SONO IN LATINO SONO CONTRASSEGNATE DAL COLORE NERO`), palette grammaticale latina (`SERVICE_COLORS`, casi, modi, enclitiche) e tutti i 18 sorgenti bloccati del photo cropper mobile (baseline autonoma `8731`, `confirm()` e `cropBox.ts`) invariati byte per byte.

## Controlli pre-deploy e post-deploy

Prima del deploy:
- TypeScript (`pnpm check`) e build di produzione (`pnpm build`) superati senza errori.
- **17 suite / 138 test unitari** superati (`pnpm test:ci`), inclusi i test sul testo misto latino/italiano, sul conteggio parole delle sole frasi latine e sulla spaziatura della legenda PDF.
- Controlli pacchetto (`pnpm package:check`, `18/18` sorgenti cropper baseline `8731` con hash validi), test strumenti di packaging (`9/9`), evidenze blog (`verifica-evidenze.py`) e `pnpm smoke` (`44/44`) superati.
- **9 suite Playwright E2E** superate su Chromium/WebKit emulati (`new-features`, `ui-adjustments`, `pdf-legend-spacing`, `service-colors`, `legend-colors`, `legend-visibility`, `text-and-embed`, `height-mobile`, `height-transitions`).

Dopo il deploy:
- `https://latino-facile-app-2.easy-peasy.site/_health` → `200 OK` (`OK`); `/` e `/app` → `200 OK`.
- Gli asset pubblici dichiarati nell'HTML coincidono **byte per byte** con la build approvata:
  - `/assets/index-Dngh3_ux.js` — SHA-256 `9c6ca64e49a61bc836e5fb398b0568ff7b96d47a4cca1c1a670bada80637f26f`
  - `/assets/index-D1WyRi6M.css` — SHA-256 `56e097f1cd51132ab87d5f27fcf6d3896a597ed8b4768d62c2c60f18efa7dddd`
- Font `/fonts/OpenDyslexic-Regular.ttf` (`9e397e67a856cbe4caa5ff5ae8670a1ffe3d67d2591d69a1162556f01bb5ac6b`) e dati OCR `/tessdata/lat.traineddata.gz` (`986f5e036db0b0fb3493c29b425b0fea1a6bb12138562f4e05600ddecac3652a`) serviti con binario identico alla build (nessun fallback SPA).
- Suite E2E completa (`tests/new-features.e2e.ts`: **30/30 controlli** su `desktop-1440` e `mobile-390`) eseguita direttamente contro l'URL pubblico `https://latino-facile-app-2.easy-peasy.site`: apertura `PRIVACY E IA`, ingresso in `/app`, analisi e traduzione con IA attiva sul brano misto di 4 frasi latine + 3 frasi italiane (`Traduzione: ...`), verifica esclusione delle frasi italiane e numerazione `1..4`, aiuti `respingono`/`lodano`/`fila`/`ottiene` in nero (`rgb(0, 0, 0)`), pulsante `Parole sconosciute` nella griglia colori identico a `Preposizioni`, tre pulsanti marroni (`rgb(116, 63, 42)`) compatti con icona affiancata, assenza di overflow orizzontale e download del PDF reale con font `OpenDyslexic` incorporati.
- Lo strumento di deploy ha rimosso localmente `Dockerfile`: ripristinato unicamente quel file da `HEAD` e verificato l'albero Git pulito; nessun reset, seed o migrazione sul database.

## Limiti e note operative

- Il limite per le parole latine resta **`MAX_PAROLE = 50`** in `Home.tsx` (le frasi interamente in italiano scartate e gli aiuti parentetici non consumano il conteggio); il limite API è di `4000` caratteri per consentire testi misti con traduzioni intercalate da filtrare.
- Le prove browser e mobile usano viewport/touch emulati (Chromium/WebKit) e testi di verifica sintetici sul sito live: non equivalgono a collaudo su smartphone fisici, misura generale di accuratezza OCR/grammaticale o certificazione WCAG/PDF-UA.
- L'URL pubblico è invariato; il deploy non modifica il post Blogger `LATINO`, la cui cornice pubblicata verificata resta `cornice-dinamica/embed-latino-facile-blog-pubblicata-2026-11-07.html`.

I rilasci precedenti ([9566](RILASCIO-9566.md), [9010](RILASCIO-9010.md), [9001](RILASCIO-9001.md), [8990](RILASCIO-8990.md), [8985](RILASCIO-8985.md), [8980](RILASCIO-8980.md), [8802](RILASCIO-8802.md)) restano documentazione storica.
