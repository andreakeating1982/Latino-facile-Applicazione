import { chromium } from "playwright";
import fs from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { PDFDocument } from "pdf-lib";
import { LEGEND_UNKNOWN_NOTE, UNKNOWN_PALETTE_LABEL } from "../shared/types";

const base = process.env.NEW_FEATURES_BASE_URL ?? "http://127.0.0.1:3000";
const output = process.env.NEW_FEATURES_OUTPUT ?? "/tmp/latino-new-features-qa";
await fs.mkdir(output, { recursive: true });

const checks: { name: string; ok: boolean; detail?: unknown }[] = [];
function check(name: string, ok: boolean, detail?: unknown) {
  checks.push({ name, ok, detail });
  if (!ok) throw new Error(`${name}: ${JSON.stringify(detail)}`);
}

const mixedExerciseText =
  "7. Incolae Graeciae pellunt (= respingono) piratas insularum. " +
  "Traduzione: Gli abitanti della Grecia respingono i pirati dalle isole. " +
  "12. Dominae laudant (= lodano) industriam ancillarum. " +
  "Traduzione: Le padrone lodano operosità delle ragazze. " +
  "15. Filia Corneliae tractat (= fila) lanam. " +
  "Traduzione: La figlia di Cornelia ricama la lana. " +
  "19. Paenitentia impetrat (= ottiene) veniam.";

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
try {
  for (const scenario of [
    { name: "desktop-1440", width: 1440, height: 950, mobile: false },
    { name: "mobile-390", width: 390, height: 844, mobile: true },
  ]) {
    const context = await browser.newContext({
      viewport: { width: scenario.width, height: scenario.height },
      isMobile: scenario.mobile,
      hasTouch: scenario.mobile,
      acceptDownloads: true,
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    // 1) Prima pagina + link espandibile PRIVACY E IA
    await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    const privacySummary = page.locator("details.clone-privacy > summary");
    await privacySummary.waitFor();
    check(
      `${scenario.name}: link PRIVACY E IA visibile e sottolineato in prima pagina`,
      (await privacySummary.textContent())?.trim() === "PRIVACY E IA" &&
        (await privacySummary.evaluate((el) => getComputedStyle(el).textDecorationLine.includes("underline")))
    );
    await page.screenshot({ path: `${output}/01-welcome-chiuso-${scenario.name}.png`, fullPage: true });
    await privacySummary.click();
    const privacyOpen = await page.locator("details.clone-privacy").evaluate((el) => ({
      open: (el as HTMLDetailsElement).open,
      text: el.querySelector("p")?.textContent?.trim() ?? "",
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    }));
    check(
      `${scenario.name}: finestrella PRIVACY E IA si espande senza overflow`,
      privacyOpen.open &&
        privacyOpen.text.includes("Non includere dati personali") &&
        privacyOpen.text.includes("sessione del browser") &&
        !privacyOpen.overflow,
      privacyOpen
    );
    await page.screenshot({ path: `${output}/02-welcome-privacy-aperto-${scenario.name}.png`, fullPage: true });

    // Ingresso nell'app
    await page.getByLabel("Nome", { exact: true }).fill("Marco");
    await page.getByLabel("Cognome", { exact: true }).fill("Rossi");
    await page.getByLabel("Classe", { exact: true }).fill("1A");
    await page.getByRole("button", { name: "ENTRA" }).click();
    await page.locator("textarea").first().waitFor();

    // 2) Analisi reale sul testo misto dell'utente (4 frasi latine + 3 frasi interamente in italiano «Traduzione: ...»)
    await page.locator("textarea").first().fill(mixedExerciseText);
    await page.getByRole("button", { name: /Colora la frase con l.intelligenza artificiale/i }).click();
    await page.locator(".lf-sentence-num").first().waitFor({ timeout: 25000 });
    await page.waitForTimeout(1050);

    // 3) Solo le 4 frasi latine sono colorate e numerate da 1 (1., 2., 3., 4.); le frasi interamente in italiano sono eliminate
    const numbers = await page.locator(".lf-sentence-num").allTextContents();
    check(
      `${scenario.name}: solo le 4 frasi latine restano nell'elenco e sono numerate 1., 2., 3., 4.`,
      JSON.stringify(numbers.map((n) => n.trim())) === JSON.stringify(["1.", "2.", "3.", "4."]),
      numbers
    );
    const sentenceTexts = await page.locator(".lf-sentence").allTextContents();
    check(
      `${scenario.name}: nessuna frase completamente in italiano compare nella colorazione`,
      sentenceTexts.every(
        (s) =>
          !s.includes("abitanti") &&
          !s.includes("padrone") &&
          !s.includes("operosità") &&
          !s.includes("ricama") &&
          !s.includes("Traduzione")
      ),
      sentenceTexts
    );

    // 4) Aiuti in italiano dentro le frasi latine conservati e sempre colorati di nero
    for (const gloss of ["respingono", "lodano", "fila", "ottiene"]) {
      const chip = page.getByRole("button", {
        name: new RegExp(`^Cambia colore o sottolineatura di ${gloss}(?:,|$)`),
      });
      await chip.waitFor();
      const style = await chip.evaluate((el) => ({
        bg: getComputedStyle(el).backgroundColor,
        fg: getComputedStyle(el).color,
      }));
      check(
        `${scenario.name}: aiuto italiano «${gloss}» colorato di nero con testo bianco`,
        style.bg === "rgb(0, 0, 0)" && style.fg === "rgb(255, 255, 255)",
        style
      );
    }
    check(
      `${scenario.name}: parentesi e '=' degli aiuti italiani visibili nelle 4 frasi latine`,
      sentenceTexts[0]?.includes("(=respingono)") &&
        sentenceTexts[1]?.includes("(=lodano)") &&
        sentenceTexts[2]?.includes("(=fila)") &&
        sentenceTexts[3]?.includes("(=ottiene)"),
      sentenceTexts
    );

    // 5) Nuova dicitura sotto la legenda
    const noteLocator = page.getByRole("note", { name: LEGEND_UNKNOWN_NOTE });
    await noteLocator.waitFor();
    const noteText = (await noteLocator.textContent())?.replace(/\s+/g, " ").trim() ?? "";
    check(
      `${scenario.name}: nuova nota sulle parole nere presente sotto la legenda`,
      noteText === LEGEND_UNKNOWN_NOTE,
      noteText
    );

    // 6) Finestra colori: pulsante Parole sconosciute UGUALE agli altri pulsanti (come Preposizioni)
    await page
      .getByRole("button", { name: /^Cambia colore o sottolineatura di incolae/i })
      .click();
    const unknownBtn = page.getByRole("button", {
      name: `Colore ${UNKNOWN_PALETTE_LABEL}`,
      exact: true,
    });
    const prepBtn = page.getByRole("button", {
      name: "Colore Preposizioni",
      exact: true,
    });
    await unknownBtn.waitFor();
    const tileComparison = await Promise.all([
      unknownBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const swatch = el.querySelector("span")!;
        const label = el.querySelectorAll("span")[1]!;
        return {
          text: el.textContent?.trim(),
          bg: s.backgroundColor,
          border: s.borderColor,
          radius: s.borderRadius,
          width: r.width,
          height: r.height,
          swatchBg: getComputedStyle(swatch).backgroundColor,
          labelFg: getComputedStyle(label).color,
          labelFontSize: getComputedStyle(label).fontSize,
        };
      }),
      prepBtn.evaluate((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const label = el.querySelectorAll("span")[1]!;
        return {
          bg: s.backgroundColor,
          border: s.borderColor,
          radius: s.borderRadius,
          width: r.width,
          height: r.height,
          labelFg: getComputedStyle(label).color,
          labelFontSize: getComputedStyle(label).fontSize,
        };
      }),
    ]);
    check(
      `${scenario.name}: pulsante Parole sconosciute identico agli altri pulsanti della finestra colori`,
      tileComparison[0].text === UNKNOWN_PALETTE_LABEL &&
        tileComparison[0].bg === tileComparison[1].bg &&
        tileComparison[0].border === tileComparison[1].border &&
        tileComparison[0].radius === tileComparison[1].radius &&
        Math.abs(tileComparison[0].width - tileComparison[1].width) <= 2 &&
        tileComparison[0].swatchBg === "rgb(0, 0, 0)" &&
        tileComparison[0].labelFg === tileComparison[1].labelFg &&
        tileComparison[0].labelFontSize === tileComparison[1].labelFontSize,
      tileComparison
    );
    await page
      .getByRole("dialog")
      .screenshot({ path: `${output}/03-dialogo-colori-${scenario.name}.png` });
    await page.locator('[data-slot="dialog-close"]').click();
    await page.getByRole("dialog").waitFor({ state: "detached" });

    // 7) Tre pulsanti marroni, compatti, centrati e con il simbolo della penna ACCANTO a SCRIVI LA TRADUZIONE
    const actionBtns = [
      page.getByRole("button", { name: "SCRIVI LA TRADUZIONE" }),
      page.getByRole("button", { name: "MOSTRA TRADUZIONE" }),
      page.getByRole("button", { name: "SCARICA IL PDF" }),
    ];
    const btnDetails = await Promise.all(
      actionBtns.map((b) =>
        b.evaluate((el) => {
          const s = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          const svg = el.querySelector("svg")!.getBoundingClientRect();
          const textNode = [...el.childNodes].find(
            (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()
          )!;
          const range = document.createRange();
          range.selectNodeContents(textNode);
          const tr = range.getBoundingClientRect();
          return {
            label: el.textContent?.trim(),
            bg: s.backgroundColor,
            fg: s.color,
            width: r.width,
            height: r.height,
            left: r.left,
            right: r.right,
            iconRight: svg.right,
            textLeft: tr.left,
            iconCenterY: (svg.top + svg.bottom) / 2,
            textCenterY: (tr.top + tr.bottom) / 2,
          };
        })
      )
    );
    const minLeft = Math.min(...btnDetails.map((b) => b.left));
    const maxRight = Math.max(...btnDetails.map((b) => b.right));
    check(
      `${scenario.name}: tre pulsanti marroni, compatti, uguali, centrati e con icone affiancate al testo`,
      Math.abs((minLeft + maxRight) / 2 - scenario.width / 2) <= 3 &&
        btnDetails.every(
          (b) =>
            b.bg === "rgb(116, 63, 42)" &&
            b.fg === "rgb(255, 255, 255)" &&
            b.height <= 42 &&
            Math.abs(b.width - btnDetails[0].width) <= 1 &&
            Math.abs(b.height - btnDetails[0].height) <= 1 &&
            b.iconRight <= b.textLeft + 2 &&
            Math.abs(b.iconCenterY - b.textCenterY) <= 3
        ),
      btnDetails
    );

    // Mostra la traduzione e verifica che gli aiuti (= respingono) NON entrino nella frase italiana
    await page.getByRole("button", { name: "MOSTRA TRADUZIONE" }).click();
    await page.getByText("Traduzione in italiano", { exact: true }).waitFor();
    await page.waitForFunction(
      () => !document.body.innerText.includes("Traduzione in corso"),
      undefined,
      { timeout: 25000 }
    );
    const transPanel = await page
      .getByText("Traduzione in italiano", { exact: true })
      .locator("..")
      .locator("..")
      .textContent();
    check(
      `${scenario.name}: la traduzione italiana non contiene '(= ' né parentesi spurie`,
      Boolean(transPanel && !transPanel.includes("(=")),
      transPanel
    );
    await page.screenshot({ path: `${output}/04-risultato-completo-${scenario.name}.png`, fullPage: true });

    // 8) Scarica il PDF e verifica numerazione 1..4, esclusione frasi italiane, aiuti neri e nuova nota
    const pendingDownload = page.waitForEvent("download");
    await page.getByRole("button", { name: "SCARICA IL PDF" }).click();
    const dl = await pendingDownload;
    const pdfPath = `${output}/scheda-${scenario.name}.pdf`;
    await dl.saveAs(pdfPath);
    const pdfBytes = await fs.readFile(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pdfRawText = execFileSync("pdftotext", ["-raw", pdfPath, "-"], {
      encoding: "utf8",
    });
    check(
      `${scenario.name}: PDF contiene solo le 4 frasi latine numerate 1..4, gli aiuti italiani e la nuova nota`,
      pdfDoc.getPageCount() >= 1 &&
        pdfRawText.includes("1.") &&
        pdfRawText.includes("2.") &&
        pdfRawText.includes("3.") &&
        pdfRawText.includes("4.") &&
        !pdfRawText.includes("5.") &&
        !pdfRawText.includes("operosità") &&
        !pdfRawText.includes("ricama") &&
        pdfRawText.includes("respingono") &&
        pdfRawText.includes("lodano") &&
        pdfRawText.includes("fila") &&
        pdfRawText.includes("ottiene") &&
        pdfRawText.includes("OPPURE PAROLE CHE NON SONO IN LATINO") &&
        pdfRawText.includes("SONO CONTRASSEGNATE DAL COLORE NERO"),
      { pages: pdfDoc.getPageCount() }
    );

    const noOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1
    );
    check(`${scenario.name}: nessun overflow orizzontale né errori JS`, noOverflow && errors.length === 0, {
      noOverflow,
      errors,
    });

    await context.close();
  }
} finally {
  await fs.writeFile(`${output}/results.json`, JSON.stringify(checks, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ ok: true, totalChecks: checks.length }, null, 2));
