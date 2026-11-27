# Latino Facile — Design System (allineato a Widget metacognitivo per il calcolo di equazioni)

Directions considered:
- Mantenere il precedente stile a card bordate scure e pulsanti a capsula (scartato: difforme dall'app di riferimento indicata dall'utente)
- Tema editoriale classico con grazie moderne (scartato: l'utente richiede esplicitamente l'identità visiva del Widget metacognitivo per il calcolo di equazioni e il font OpenDyslexic)
- Allineamento fedele al *Widget metacognitivo per il calcolo di equazioni* preservando intatta la palette grammaticale della legenda latina (scelto su richiesta esplicita dell'utente)

Idea: Riprendere fedelmente superfici, colori, tipografia OpenDyslexic, interlinea dinamica, barra di accessibilità mobile 2-2-1 e forme rettangolari arrotondate dei pulsanti del *Widget metacognitivo per il calcolo di equazioni*, mantenendo intatti tutti i colori grammaticali dei casi, dei modi verbali e delle parole di servizio della legenda di Latino Facile.
Visitor and main action: Studenti della scuola secondaria (inclusi alunni con BES/DSA); scrivere o fotografare frasi latine, visualizzarle numerate e colorate parola per parola, confrontare/scrivere la traduzione e scaricare il PDF.
Voice: «SCRIVI UNA O PIÙ FRASI IN LATINO» / «COLORA FRASE CON IA»
Wordmark: Titolo compatto in OpenDyslexic Bold maiuscolo (`LATINO FACILE`) accompagnato dall'icona libro in terracotta `#8B3A1A` su riquadro `#F0E5DF`.

## Palette

- Carta avorio `#F8F1E4` (`oklch(95.5% .015 85)`): sfondo pagina con micro-trama `.paper-grain`
- Card crema `#FAF8F5` / `#FDFBF8` (`oklch(99% .005 85)`): pannelli di lavoro, prima pagina, dialogo colori e legenda, con bordo sabbia `#E5E0D8`
- Inchiostro bruno `#2E2118` (`oklch(26% .025 55)`): testo principale e icone della barra
- Terracotta / marrone caldo `#8B3A1A` & `oklch(55% .115 42)`: colore primario per i pulsanti principali (`ENTRA`, `SCATTA UNA FOTO DEL TESTO`, `CARICA UNA FOTO`, `COLORA FRASE CON IA`) e gli accenti
- Sabbia tenue `#D6CEC4` / `#BD9F8B`: bordi dei campi di testo e dei pulsanti secondari con angoli arrotondati (`10px`–`12px`)
- Palette grammaticale invariata (`LEGEND_ITEMS` / `CASE_COLORS` / `MOOD_COLORS` / `SERVICE_COLORS` + `#000000` per parole sconosciute o non latine)

## Type

- `OpenDyslexic` (Regular 400, Bold 700, Italic) auto-ospitato in `/fonts/`: unico carattere per interfaccia e PDF
- Scala base `16px * var(--lf-scale, 1)` e interlinea `var(--lf-lh, 1.65)` (ciclabile `1,7` / `1,9` / `2,2` / `2,6`) identiche al Widget delle equazioni

## Layout

- Prima pagina (`/`): card centrata `max-width: 400px`, icona libro, griglia 2×2 dati studente (1 colonna su schermi stretti con testo >= 130%), pulsante `ENTRA` rettangolare arrotondato (`10px`, `#8B3A1A` attivo / `#98644E` disabilitato) e sezione espandibile `PRIVACY E IA` identica all'app delle equazioni
- Pagina di lavoro (`/app`): colonna centrata `max-width: 720px`, card `#FAF8F5` con bordo `#E5E0D8` e `border-radius: 20px`:
  1. Card inserimento testo + pulsante `COLORA FRASE CON IA` (stile `.clone-build`) + pulsanti `SCATTA UNA FOTO DEL TESTO` e `CARICA UNA FOTO` (stile `.clone-action-main`, `border-radius: 12px`)
  2. Card frasi colorate: ogni frase latina preceduta dal numero progressivo `1.`, `2.`, `3.` (escludendo eventuali frasi interamente in italiano), chip grammaticali (con aiuti italiani in nero), eventuale pannello traduzione e **tre pulsanti finali marroni compatti e centrati** (`SCRIVI LA TRADUZIONE`, `MOSTRA TRADUZIONE`, `SCARICA IL PDF` in `#743F2A`, `border-radius: 10px`, con icona sempre affiancata a sinistra della scritta)
  3. Card legenda «I COLORI DELLE FRASI» su 1/2/3 colonne con nota aggiornata sulle parole nere (`LE PAROLE NON RICONOSCIUTE DALL'IA OPPURE PAROLE CHE NON SONO IN LATINO SONO CONTRASSEGNATE DAL COLORE NERO`)
  4. Finestra scelta colore parola (`ColorDialog`): griglia colori della legenda inclusa la voce `Parole sconosciute` nello stesso identico formato degli altri pulsanti (sfondo bianco, quadratino nero a sinistra, testo scuro) + bottone sottolineatura

## Images

- Nessuna immagine decorativa: strumento didattico operativo con icona SVG libro coordinata al Widget delle equazioni.

## Motion

- Animazione sobria d'ingresso sui chip (`.chip-in`) e barra di avanzamento indeterminata durante l'elaborazione IA, disattivate con `prefers-reduced-motion: reduce`.

## Changed after review

- Sostituiti i vecchi bordi scuri da `2px solid #3a2a1e` e i pulsanti a pillola (`rounded-full`) con le card `#FAF8F5` bordate `#E5E0D8` e i pulsanti rettangolari arrotondati (`10px`–`12px`) del *Widget metacognitivo per il calcolo di equazioni*, mantenendo intatti tutti i colori dei casi e modi della legenda latina.
- Sostituita la griglia `auto-fit` dei tre pulsanti sotto le frasi (che lasciava `SCARICA IL PDF` disallineato a sinistra sulla seconda riga) con un contenitore centrato che dispone i 3 pulsanti o tutti in una riga centrata o impilati al centro con identica larghezza e altezza.
