import { describe, expect, it } from "vitest";
import {
  analyzeText,
  isEntirelyItalianSentence,
  segmentSentenceTokens,
  tokenizeText,
} from "./index";
import { glossToItalian } from "./itTranslate";
import { applyRoleOverrides, applyTranslationAnalysis } from "./translationColors";
import { POS_COLORS } from "../../shared/types";

describe("Aiuti lessicali in italiano negli esercizi (punto 6)", () => {
  const foto5 =
    "Victoria parat (= procura) laetitiam incolis\ninsulae.\n" +
    "Stellae indicant (= indicano) viam nautis.\n" +
    "Matronae laudant (= lodano) pudicitiam\nancillarum.";

  const senzaAiuti =
    "Victoria parat laetitiam incolis insulae.\n" +
    "Stellae indicant viam nautis.\n" +
    "Matronae laudant pudicitiam ancillarum.";

  it("conserva gli aiuti tra parentesi come token neri senza alterare casi e colori latini", async () => {
    const con = await analyzeText(foto5);
    const senza = await analyzeText(senzaAiuti);

    expect(con.sentences).toHaveLength(3);
    expect(con.unknownWords).toEqual([]);

    const hints = con.sentences.map((s) =>
      s.tokens.filter((t) => t.isHint).map((t) => ({
        word: t.word,
        leading: t.leading,
        trailing: t.trailing,
        color: t.analysis?.color,
        category: t.analysis?.category,
      }))
    );
    expect(hints).toEqual([
      [{ word: "procura", leading: "(= ", trailing: ")", color: POS_COLORS.sconosciuto, category: "sconosciuto" }],
      [{ word: "indicano", leading: "(= ", trailing: ")", color: POS_COLORS.sconosciuto, category: "sconosciuto" }],
      [{ word: "lodano", leading: "(= ", trailing: ")", color: POS_COLORS.sconosciuto, category: "sconosciuto" }],
    ]);

    // Tutte le parole latine ricevono esattamente la stessa analisi con o senza gli aiuti italiani
    for (let si = 0; si < 3; si++) {
      const latCon = con.sentences[si].tokens
        .filter((t) => !t.isHint && !t.isPunct)
        .map((t) => ({
          word: t.word,
          cat: t.analysis?.category,
          color: t.analysis?.color,
          number: t.analysis?.number,
          case: t.analysis?.options[t.analysis.selected]?.case,
        }));
      const latSenza = senza.sentences[si].tokens
        .filter((t) => !t.isPunct)
        .map((t) => ({
          word: t.word,
          cat: t.analysis?.category,
          color: t.analysis?.color,
          number: t.analysis?.number,
          case: t.analysis?.options[t.analysis.selected]?.case,
        }));
      expect(latCon).toEqual(latSenza);
    }

    // Verifica esplicita dei casi dell'esercizio di foto 5
    const s0 = con.sentences[0].tokens.filter((t) => !t.isHint && !t.isPunct);
    expect(s0.map((t) => [t.word, t.analysis?.options[t.analysis.selected]?.case ?? t.analysis?.category])).toEqual([
      ["Victoria", "nominativo"],
      ["parat", "verbo"],
      ["laetitiam", "accusativo"],
      ["incolis", "dativo"],
      ["insulae", "genitivo"],
    ]);
  });

  it("gestisce aiuti multi-parola e aiuti a fine frase seguiti dal punto senza sporcare traduzione o ricolorazione", async () => {
    const testo =
      "Nautae (= i marinai esperti) insulam vident (= vedono con gioia).";
    const res = await analyzeText(testo);
    expect(res.sentences).toHaveLength(1);
    const hintTokens = res.sentences[0].tokens.filter((t) => t.isHint);
    expect(hintTokens.map((t) => ({ w: t.word, l: t.leading, tr: t.trailing, c: t.analysis?.color }))).toEqual([
      { w: "i", l: "(= ", tr: "", c: "#000000" },
      { w: "marinai", l: undefined, tr: "", c: "#000000" },
      { w: "esperti", l: undefined, tr: ")", c: "#000000" },
      { w: "vedono", l: "(= ", tr: "", c: "#000000" },
      { w: "con", l: undefined, tr: "", c: "#000000" },
      { w: "gioia", l: undefined, tr: ").", c: "#000000" },
    ]);

    const gloss = glossToItalian(res.sentences[0].tokens);
    expect(gloss).not.toContain("=");
    expect(gloss).not.toContain("(");
    expect(gloss).not.toContain("esperti");
    expect(gloss.endsWith(".")).toBe(true);

    const recolored = applyTranslationAnalysis(res.sentences, [
      "I marinai vedono l'isola.",
    ]);
    for (const ht of recolored[0].tokens.filter((t) => t.isHint)) {
      expect(ht.analysis?.color).toBe("#000000");
      expect(ht.analysis?.category).toBe("sconosciuto");
    }
  });

  it("rimuove qualsiasi numerazione d'origine (araba, romana, lettere) per numerare sempre da 1", () => {
    const s = tokenizeText(
      "5. Victoria parat laetitiam.\n8) Stellae indicant viam.\nc) Matronae laudant ancillas."
    );
    expect(s).toHaveLength(3);
    expect(s[0][0]).toBe("Victoria");
    expect(s[1][0]).toBe("Stellae");
    expect(s[2][0]).toBe("Matronae");
  });

  it("segmentSentenceTokens riconosce glosse brevi senza '=' (es. OCR che salta '=') ma lascia intatti gli incisi latini (es. 'ut dicitur')", () => {
    const incisiLatini = segmentSentenceTokens("Caesar (ut dicitur) Galliam vicit.");
    expect(incisiLatini.every((s) => !s.isHint)).toBe(true);

    const glossaSenzaUguale = segmentSentenceTokens("Victoria parat (procura) laetitiam.");
    expect(glossaSenzaUguale.filter((s) => s.isHint)).toEqual([
      { raw: "procura)", isHint: true, leading: "(" },
    ]);
  });

  it("elimina completamente le frasi interamente in italiano (con o senza 'Traduzione:') e colora di nero i soli aiuti italiani nelle frasi latine", async () => {
    const testoUtente =
      "Incolae Graeciae pellunt (= respingono) piratas insularum. " +
      "Traduzione: Gli abitanti della Grecia respingono i pirati dalle isole. " +
      "Dominae laudant (= lodano) industriam ancillarum. " +
      "Traduzione: Le padrone lodano operosità delle ragazze. " +
      "Filia Corneliae tractat (= fila) lanam. " +
      "Traduzione: La figlia di Cornelia ricama la lana. " +
      "Paenitentia impetrat (= ottiene) veniam.";

    const res = await analyzeText(testoUtente);
    expect(res.sentences).toHaveLength(4);

    // Nessuna frase completamente in italiano rimane nell'elenco
    const tutteParole = res.sentences.map((s) =>
      s.tokens.filter((t) => !t.isPunct).map((t) => t.word)
    );
    expect(tutteParole).toEqual([
      ["Incolae", "Graeciae", "pellunt", "respingono", "piratas", "insularum"],
      ["Dominae", "laudant", "lodano", "industriam", "ancillarum"],
      ["Filia", "Corneliae", "tractat", "fila", "lanam"],
      ["Paenitentia", "impetrat", "ottiene", "veniam"],
    ]);

    // Gli aiuti italiani (incluso «fila» omografo con filum pl.) sono tutti neri
    for (const [si, expectedHint] of [
      [0, "respingono"],
      [1, "lodano"],
      [2, "fila"],
      [3, "ottiene"],
    ] as const) {
      const hintTok = res.sentences[si].tokens.find((t) => t.word === expectedHint);
      expect(hintTok?.isHint).toBe(true);
      expect(hintTok?.analysis?.color).toBe("#000000");
      expect(hintTok?.analysis?.category).toBe("sconosciuto");
    }

    // Anche SENZA il prefisso «Traduzione:» le tre frasi italiane vengono escluse
    const senzaEtichetta = testoUtente.replace(/Traduzione:\s*/g, "");
    const resSenzaEtichetta = await analyzeText(senzaEtichetta);
    expect(resSenzaEtichetta.sentences).toHaveLength(4);
    expect(
      isEntirelyItalianSentence("Gli abitanti della Grecia respingono i pirati dalle isole.")
    ).toBe(true);
    expect(isEntirelyItalianSentence("Le padrone lodano operosità delle ragazze.")).toBe(true);
    expect(isEntirelyItalianSentence("La figlia di Cornelia ricama la lana.")).toBe(true);
    expect(isEntirelyItalianSentence("Filia Corneliae tractat (= fila) lanam.")).toBe(false);
  });

  it("colora di nero anche una o poche parole italiane fuori parentesi in mezzo a una frase latina e le protegge da applyRoleOverrides", async () => {
    const res = await analyzeText(
      "Incolae Graeciae pellunt respingono piratas insularum. Filia Corneliae tractat cioè fila lanam."
    );
    expect(res.sentences).toHaveLength(2);

    applyRoleOverrides(res.sentences, {
      incolae: "nominativo",
      graeciae: "genitivo",
      pellunt: "verbo",
      respingono: "verbo", // anche se l'IA provasse ad assegnare un ruolo, resta nero
      piratas: "accusativo",
      insularum: "genitivo",
      filia: "nominativo",
      corneliae: "genitivo",
      tractat: "verbo",
      fila: "accusativo",
      lanam: "accusativo",
    });

    const s0Resp = res.sentences[0].tokens.find((t) => t.word === "respingono");
    expect(s0Resp?.isHint).toBe(true);
    expect(s0Resp?.analysis?.color).toBe("#000000");

    const s1Cioe = res.sentences[1].tokens.find((t) => t.word.toLowerCase() === "cioè");
    const s1Fila = res.sentences[1].tokens.find((t) => t.word === "fila");
    expect(s1Cioe?.isHint).toBe(true);
    expect(s1Cioe?.analysis?.color).toBe("#000000");
    expect(s1Fila?.isHint).toBe(true);
    expect(s1Fila?.analysis?.color).toBe("#000000");
  });
});
