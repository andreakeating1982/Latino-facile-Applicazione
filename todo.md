# Latino Facile — Allineamento al Widget delle Equazioni e 6 Modifiche Funzionali

## Allineamento estetico e UI (Punti 1 e 2 + finestrella Privacy e IA)
- [x] Analisi del repository `Widget-metacognitivo-per-il-calcolo-di-equazioni` e delle immagini allegate (`1.png`–`5.png` e `finestrella.png`)
- [x] Scrittura di `design.md`
- [x] Allineare `client/src/index.css`, `AccessibilityToolbar.tsx` e `AccessibilityContext.tsx` a palette, font `16px`, interlinea `--lf-lh`, alto contrasto e forme pulsanti (`10px`–`12px`) del Widget equazioni senza toccare i colori della legenda né i 18 file bloccati del cropper
- [x] Allineare `WelcomePage.tsx` (incluso il link/finestrella espandibile `PRIVACY E IA`) e `Home.tsx` allo stile del Widget equazioni e centrare tutti e tre i pulsanti azione (`SCRIVI LA TRADUZIONE`, `MOSTRA TRADUZIONE`, `SCARICA IL PDF`)

## Numerazione frasi e gestione parole nere/sconosciute (Punti 3, 4 e 5)
- [x] Numerare sempre ogni frase colorata a partire da `1` nell'app e nel PDF (sia da esercizi già numerati sia da versioni continue)
- [x] Aggiungere nella finestra di scelta colore (`ColorDialog`) il bottone nero `PAROLE SCONOSCIUTE` (con propagazione in app e PDF)
- [x] Aggiornare la nota sotto la legenda nell'app e nel PDF: `LE PAROLE NON RICONOSCIUTE DALL'IA OPPURE PAROLE CHE NON SONO IN LATINO SONO CONTRASSEGNATE DAL COLORE NERO`

## Aiuti lessicali in italiano negli esercizi (Punto 6)
- [x] Aggiornare il prompt di trascrizione foto (`aiTranscribeLatino.ts`) per conservare gli aiuti in italiano tra parentesi dentro le frasi
- [x] Rilevare e preservare gli aiuti in italiano (es. `(= procura)`, `(indicano)`, `[= agli abitanti]`) come token neri nell'app e nel PDF, escludendoli dall'analisi sintattica latina e dalla traduzione così da non alterare senso, costruzione e traduzione

## Collaudo e Anteprima
- [x] Aggiornare ed eseguire test unitari (`pnpm test:ci`: 17 suite / 135 test), `pnpm check`, `pnpm package:check`, `pnpm build` e `pnpm smoke`
- [x] Verificare PDF, UI desktop/mobile (`check_site.mjs` + 8 suite E2E Playwright) e ispezione visiva con `file_view`
- [x] Salvare checkpoint e pubblicare anteprima (`preview`)

## Rifiniture 24/11/2026 (Parole sconosciute, filtro frasi italiane, pulsanti marroni compatti)
- [x] Uniformare il pulsante `Parole sconosciute` nella finestra `ColorDialog` a tutti gli altri pulsanti bianchi con quadratino/indicatore nero a sinistra (come in `parole_sconosciute.png`)
- [x] Escludere automaticamente dalla colorazione e dalla numerazione le frasi interamente in italiano (es. `Traduzione: ...` o frasi italiane autonome) e colorare di nero i soli aiuti/parole in italiano immersi dentro frasi latine
- [x] Rendere i 3 pulsanti azione (`SCRIVI LA TRADUZIONE`, `MOSTRA TRADUZIONE`, `SCARICA IL PDF`) marroni (`#743F2A`), più compatti e con icona affiancata a sinistra della scritta su tutti e tre (inclusa l'icona penna di `SCRIVI LA TRADUZIONE`)
- [x] Verificare test unitari (`pnpm test:ci`: 17 suite / 138 test), tutte le 9 suite E2E Playwright, build, smoke, package:check e screenshot desktop/mobile + PDF
- [x] Pubblicare la produzione 9569 (`0ac698e`), verificare asset e comportamento live su `https://latino-facile-app-2.easy-peasy.site` e rigenerare il pacchetto ZIP aggiornato
