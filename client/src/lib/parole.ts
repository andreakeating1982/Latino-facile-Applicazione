/**
 * Limite di input in PAROLE (non caratteri): più equo per il latino,
 * dove le parole sono lunghe. Usato dal campo di testo, da COLORA FRASE
 * e dall'inserimento del testo riconosciuto da foto/PDF.
 */

/** Conta le parole (sequenze separate da spazi bianchi). */
export function contaParole(testo: string): number {
  const t = (testo ?? "").trim();
  return t ? t.split(/\s+/).length : 0;
}

/** Tronca alle prime N parole, sul confine di parola. */
export function troncaParole(testo: string, max: number): string {
  const parole = (testo ?? "").trim().split(/\s+/).filter(Boolean);
  return parole.slice(0, max).join(" ");
}

const ENUM_INIZIO_CLIENT =
  /^(?:\d{1,3}\s*[.)\-–—:]+\s*|\(\d{1,3}\)\s*|[IVX]{1,5}\s*[.)]\s+|[a-z]\)\s+)/i;
const ENUM_TOKEN_CLIENT = /^(?:\d{1,3}[.)\-–—:]*|\(\d{1,3}\))$/;
const IT_COLON_LABEL_CLIENT =
  /^(?:traduzione(?:\s+(?:italiana|letterale|libera|corretta))?|trad\.?|versione(?:\s+italiana)?|significato|consegna|esercizio|nota)\s*:$/i;
const IT_HEADER_CLIENT =
  /^(?:traduzione(?:\s+(?:italiana|letterale|libera|corretta))?|trad\.?|versione(?:\s+italiana)?|significato|consegna)\s*(?::|$)/i;
const IT_ACCENT_CLIENT = /[àèéìòùÀÈÉÌÒÙ]/;
const IT_ELISION_CLIENT =
  /^(?:l|d|un|all|dall|dell|nell|sull|coll|quell|quest|sant|bell|grand)['’][A-Za-zÀ-ÿ]/i;
const EXCLUSIVE_IT_CLIENT = new Set([
  "il", "lo", "la", "gli", "le", "un",
  "del", "dello", "della", "degli", "delle",
  "al", "allo", "alla", "ai", "agli", "alle",
  "dal", "dallo", "dalla", "dai", "dagli", "dalle",
  "nel", "nello", "nella", "nei", "negli", "nelle",
  "col", "coi", "sul", "sullo", "sugli", "sulle",
  "tra", "fra", "senza", "dopo", "contro", "sotto", "sopra", "dentro", "fuori",
  "che", "chi", "questo", "questa", "questi", "queste", "quello", "quella", "quelli", "quelle", "quel", "quegli",
  "anche", "ancora", "quindi", "dunque", "invece", "mentre", "molto", "molti", "molte", "tutto", "tutti", "tutte",
  "hanno", "abbiamo", "avete", "aveva", "avevano", "siamo", "siete", "erano", "furono",
  "traduzione", "traduzioni", "italiano", "italiana", "traduci", "tradurre",
]);
const LATIN_MORPH_CLIENT =
  /(?:ae|oe|(?:am|em|im|um|arum|orum|ium|uum|erum|as|es|is|os|us|ibus|ebus|at|et|it|nt|unt|ant|ent|tur|ntur|mur|ris|ur|or|ix|ax|ox|ux|ex))$/i;
const LATIN_FUNC_CLIENT = new Set([
  "et", "atque", "ac", "aut", "vel", "sed", "nam", "enim", "ergo", "igitur",
  "cum", "ut", "dum", "quia", "quod", "ab", "ex", "sub", "est", "sunt", "erat", "erant",
]);

function splitClientChunks(text: string): string[] {
  const out: string[] = [];
  let buf = "";
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(" || ch === "[") depth++;
    else if ((ch === ")" || ch === "]") && depth > 0) depth--;

    if (depth === 0 && ch === "\n") {
      let j = i + 1;
      while (j < text.length && (text[j] === " " || text[j] === "\t" || text[j] === "\r")) j++;
      if (j < text.length && text[j] === "\n") {
        while (j < text.length && /\s/.test(text[j])) j++;
        if (buf.trim()) out.push(buf.trim());
        buf = "";
        i = j - 1;
        continue;
      }
    }

    buf += ch;
    if (depth === 0 && /[.!?;:]/.test(ch) && i + 1 < text.length && /\s/.test(text[i + 1])) {
      if (ch === ":") {
        const cand = buf.trim().replace(ENUM_INIZIO_CLIENT, "").trim();
        if (IT_COLON_LABEL_CLIENT.test(cand)) continue;
      }
      let j = i + 1;
      while (j < text.length && /\s/.test(text[j])) j++;
      if (buf.trim()) out.push(buf.trim());
      buf = "";
      i = j - 1;
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

function isIgnoredItalianChunkClient(chunk: string): boolean {
  const cleaned = chunk.replace(ENUM_INIZIO_CLIENT, "").trim();
  if (!cleaned) return false;
  if (IT_HEADER_CLIENT.test(cleaned)) return true;
  const outside = cleaned
    .replace(/(\(|\[)[^()[\]]*(\)|\])/g, " ")
    .replace(/=\s*\S+/g, " ")
    .trim();
  const words = outside
    .split(/\s+/)
    .map((w) => w.replace(/^[^A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ]+$/g, ""))
    .filter(Boolean);
  if (words.length < 2) return false;
  let itMarkers = 0;
  let latMorph = 0;
  for (const w of words) {
    const low = w.toLowerCase();
    if (
      IT_ACCENT_CLIENT.test(w) ||
      IT_ELISION_CLIENT.test(w) ||
      EXCLUSIVE_IT_CLIENT.has(low) ||
      w === "sulla"
    ) {
      itMarkers++;
      continue;
    }
    if (
      low !== "per" &&
      low !== "con" &&
      low !== "non" &&
      (LATIN_FUNC_CLIENT.has(low) || (low.length >= 3 && LATIN_MORPH_CLIENT.test(low)))
    ) {
      latMorph++;
    }
  }
  return latMorph === 0 && itMarkers >= 2;
}

function isCountableToken(tok: string): boolean {
  if (ENUM_TOKEN_CLIENT.test(tok)) return false;
  return /[A-Za-zÀ-ÿāēīōūăĕĭŏŭĀĒĪŌŪĂĔĬŎŬ]/.test(tok);
}

/** Conta solo le parole delle frasi latine (escludendo le frasi interamente in
 *  italiano come «Traduzione: ...», i numeri d'elenco e i simboli «(=»). */
export function contaParoleUtili(testo: string): number {
  const t = (testo ?? "").trim();
  if (!t) return 0;
  let total = 0;
  for (const chunk of splitClientChunks(t)) {
    if (isIgnoredItalianChunkClient(chunk)) continue;
    const withoutEnum = chunk.replace(ENUM_INIZIO_CLIENT, "").trim();
    for (const tok of withoutEnum.split(/\s+/).filter(Boolean)) {
      if (isCountableToken(tok)) total++;
    }
  }
  return total;
}

/** Tronca mantenendo fino a `max` parole utili (senza conteggiare nel tetto le
 *  frasi completamente in italiano che verranno scartate dall'analisi). */
export function troncaParoleUtili(testo: string, max: number): string {
  const chunks = splitClientChunks(testo ?? "");
  const out: string[] = [];
  let used = 0;
  for (const chunk of chunks) {
    if (isIgnoredItalianChunkClient(chunk)) {
      out.push(chunk);
      continue;
    }
    const enumMatch = chunk.match(ENUM_INIZIO_CLIENT);
    const prefix = enumMatch ? enumMatch[0] : "";
    const rest = enumMatch ? chunk.slice(prefix.length) : chunk;
    const toks = rest.split(/\s+/).filter(Boolean);
    const kept: string[] = [];
    let cut = false;
    for (const tok of toks) {
      if (isCountableToken(tok)) {
        if (used >= max) {
          cut = true;
          break;
        }
        used++;
      }
      kept.push(tok);
    }
    if (kept.length > 0) {
      out.push(`${prefix}${kept.join(" ")}`.trim());
    }
    if (cut) break;
  }
  return out.join(" ");
}
