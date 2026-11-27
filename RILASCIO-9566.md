# Latino Facile — produzione 9566

## Identità della versione

- **Deploy:** 9566, 23 novembre 2026; servizio esistente aggiornato.
- **Indirizzo pubblico invariato:** https://latino-facile-app-2.easy-peasy.site/
- **URL Cloud Run del servizio:** https://deploy-2a7acf3f-6363-wmoltmgh5q-uc.a.run.app
- **Checkpoint del codice pubblicato:** `9aa696f101387e94caa9cb190e7300bda27b008e`.
- **Anteprima:** condivisa e verificata prima della conferma esplicita di pubblicazione ricevuta in un nuovo messaggio. Il checkpoint successivo di sole guide non equivale a un nuovo deploy e non modifica `client/`, `server/` o `shared/`.

## Modifiche pubblicate

1. **Allineamento estetico al *Widget metacognitivo per il calcolo di equazioni* + finestrella `PRIVACY E IA`:** palette carta/terracotta (`#faf8f5`, `#8b3a1a`, `#98644e`, `#ece0d4`, `#fffdf8`), tipografia `OpenDyslexic` con radice `16px` scalabile (`80%`–`160%`), barra di accessibilità con layout mobile `2-2-1` e modalità ad alto contrasto coerente, raggi e forme dei pulsanti (`10px`–`12px`), scheda iniziale con icona libro e riquadro espandibile `<details>` **`PRIVACY E IA`** sotto `ENTRA`.
2. **Palette grammaticale e cropper invariati:** tutti i colori della legenda latina (`SERVICE_COLORS`, casi con sfumature singolare/plurale, modi verbali, enclitiche) e tutti i 18 sorgenti bloccati del photo cropper mobile (baseline autonoma `8731`, `confirm()` e `cropBox.ts`) sono rimasti byte per byte invariati.
3. **Pulsanti di azione centrati:** `SCRIVI LA TRADUZIONE`, `MOSTRA TRADUZIONE` e `SCARICA IL PDF` sono centrati come gruppo uniforme su desktop e mobile.
4. **Numerazione delle frasi da `1` nell'app e nel PDF:** ogni frase colorata inizia sempre con `1.`, `2.`, `3.`, … indipendentemente dalla numerazione d'origine dell'esercizio (rimossa in ingresso in modo idempotente).
5. **Pulsante nero `PAROLE SCONOSCIUTE` nella finestra colori:** permette di assegnare manualmente il nero (`#000000`, testo bianco) a parole non riconosciute o non latine nell'app e nel PDF, subito sopra `SOTTOLINEA LA PAROLA`.
6. **Nuova dicitura sulle parole nere sotto la legenda (app e PDF):** `LE PAROLE NON RICONOSCIUTE DALL’IA OPPURE PAROLE CHE NON SONO IN LATINO SONO CONTRASSEGNATE DAL COLORE NERO`.
7. **Aiuti lessicali in italiano negli esercizi conservati in nero:** glosse parentetiche già presenti nel testo (es. `(= procura)`, `(= indicano)`, `(= lodano)`) sono mantenute nella trascrizione OCR/IA e mostrate in nero nell'app e nel PDF, ma escluse dall'analisi morfosintattica latina e dal testo inviato al traduttore così da non alterare casi, costruzione o traduzione.

## Controlli pre-deploy e post-deploy

Prima del deploy:
- TypeScript (`pnpm check`) e build di produzione (`pnpm build`) superati senza errori.
- **17 suite / 135 test unitari** superati (`pnpm test:ci`), inclusi i nuovi test su aiuti italiani in nero, rimozione numerazioni d'origine, dicitura parole nere e numerazione PDF.
- Controlli pacchetto (`pnpm package:check`: `1.171` verifiche, `190` link interni, `18/18` sorgenti cropper baseline `8731` con hash validi), test strumenti di packaging (`9/9`), evidenze blog (`verifica-evidenze.py`) e `pnpm smoke` (`44/44`) superati.
- **8 suite Playwright E2E** superate su Chromium/WebKit emulati (`new-features`, `ui-adjustments` fino a zoom `160%`, `pdf-legend-spacing`, `service-colors`, `legend-visibility` con corrispondenza 1:1 dei 115 nodi della legenda 8802, `text-and-embed` con cornice Blogger v4, `height-mobile` e `height-transitions`).

Dopo il deploy:
- `https://latino-facile-app-2.easy-peasy.site/_health` → `200 OK` (`OK`); `/` e `/app` → `200 OK`.
- Gli asset pubblici dichiarati nell'HTML coincidono **byte per byte** con la build approvata:
  - `/assets/index-BVE80d7A.js` — SHA-256 `c0448e55e30e16bc38d268272a9eaa3eb34bb3439ae01370d483976642a59476`
  - `/assets/index-Dkoed9qL.css` — SHA-256 `a97c687c6651d0ef5d20aba2676dfeb4dde74c6bd45fdedd6bdf5ec98db90450`
- Font `/fonts/OpenDyslexic-Regular.ttf` (`9e397e67a856cbe4caa5ff5ae8670a1ffe3d67d2591d69a1162556f01bb5ac6b`) e dati OCR `/tessdata/lat.traineddata.gz` (`986f5e036db0b0fb3493c29b425b0fea1a6bb12138562f4e05600ddecac3652a`) serviti con binario identico alla build (nessun fallback SPA).
- Prova browser end-to-end sull'URL pubblico `https://latino-facile-app-2.easy-peasy.site`: apertura `PRIVACY E IA`, ingresso in `/app`, analisi e traduzione con IA attiva (`liveColorSource: "ai"`, `liveTranslationSource: "ai"`) sulla frase sintetica `7. Victoria parat (= procura) laetitiam incolis insulae.`, verifica numerazione `1.`, aiuto `procura` in nero (`rgb(0, 0, 0)`), pulsante `PAROLE SCONOSCIUTE` nel dialogo colori, assenza di overflow a `390px` e `320px` e download del PDF reale con font `OpenDyslexic-Regular` e `OpenDyslexic-Bold` incorporati.
- Lo strumento di deploy ha rimosso localmente `Dockerfile`: ripristinato unicamente quel file da `HEAD` e verificato l'albero Git pulito; nessun reset, seed o migrazione sul database.

## Limiti e note operative

- Il limite resta **`MAX_PAROLE = 50`** in `Home.tsx` (testo digitato e OCR); il limite API di `2000` caratteri è distinto.
- Le prove browser e mobile usano viewport/touch emulati (Chromium/WebKit) e una singola frase sintetica sul sito live: non equivalgono a collaudo su smartphone fisici, misura generale di accuratezza OCR/grammaticale o certificazione WCAG/PDF-UA.
- L'URL pubblico è invariato; il deploy non modifica il post Blogger `LATINO`, la cui cornice pubblicata verificata resta `cornice-dinamica/embed-latino-facile-blog-pubblicata-2026-11-07.html`.

I rilasci precedenti ([9010](RILASCIO-9010.md), [9001](RILASCIO-9001.md), [8990](RILASCIO-8990.md), [8985](RILASCIO-8985.md), [8980](RILASCIO-8980.md), [8802](RILASCIO-8802.md)) restano documentazione storica.
