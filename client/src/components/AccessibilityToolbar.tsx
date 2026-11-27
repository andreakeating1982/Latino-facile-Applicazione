import { useEffect, useState } from "react";
import { AlignJustify, Contrast, Ruler, Type, Volume2 } from "lucide-react";
import { useLocation } from "wouter";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { useReadAloud } from "@/hooks/useReadAloud";

/**
 * Barra di accessibilità — 5 moduli: FONT, INTERLINEA, RIGHELLO, MODALITÀ, ASCOLTO.
 *
 * Identica a quella di «Widget metacognitivo per il calcolo di equazioni»:
 *   - barra:        bianco caldo #fdfbf8, bordo #dedbd6, ombra morbida
 *   - capsule:      crema #f5f0e6, SENZA bordo
 *   - pulsanti:     trasparenti sulla capsula con bordo sottile #dedbd6 e testo #2e2118
 *   - mobile:       disposizione 2-2-1 (FONT + INTERLINEA, RIGHELLO + MODALITÀ, ASCOLTO centrato)
 *   - anello focus: #b71c1c
 */
export function AccessibilityToolbar() {
  const acc = useAccessibility();
  const readAloud = useReadAloud();
  const [location] = useLocation();
  const [annuncio, setAnnuncio] = useState("");

  // Interrompe la lettura vocale al cambio di schermata.
  useEffect(() => {
    readAloud.stop();
  }, [location, readAloud.stop]);

  useEffect(() => {
    const t = setTimeout(() => {
      setAnnuncio(
        "Barra di accessibilità disponibile. Usa il pulsante Ascolto per la lettura ad alta voce del testo."
      );
    }, 800);
    return () => clearTimeout(t);
  }, []);

  const groupCls =
    "flex items-center gap-[4px] whitespace-nowrap rounded-[8px] bg-[#f5f0e6] px-[8px] py-[4px]";
  const labelCls =
    "clone-toolbar-label flex items-center gap-[4px] text-[10px] font-bold uppercase tracking-[0.06em] text-[#2e2118]";
  const btnCls =
    "grid h-[24px] min-w-[24px] place-items-center rounded-[6px] border border-[#dedbd6] bg-transparent px-[5px] text-[11px] font-bold text-[#2e2118] transition-colors hover:bg-white/40 focus-visible:outline-3 focus-visible:outline-[#b71c1c]";
  const activeBtnCls =
    "grid h-[24px] min-w-[24px] place-items-center rounded-[6px] border border-[#dedbd6] bg-transparent px-[5px] text-[11px] font-bold text-[#2e2118] transition-colors hover:bg-white/40 focus-visible:outline-3 focus-visible:outline-[#b71c1c]";

  return (
    <>
      <span className="sr-only">
        Barra di accessibilità: comandi per Font, Interlinea, Righello,
        Modalità e Ascolto. Il pulsante Ascolto legge il testo ad alta voce.
      </span>

      <div
        role="toolbar"
        aria-label="Barra di accessibilità: font, interlinea, righello, modalità e ascolto"
        className="clone-access-toolbar relative z-10 mx-auto mb-[4px] mt-[8px] flex w-fit max-w-[calc(100%-16px)] flex-wrap items-center justify-center gap-[6px] rounded-[16px] border border-[#dedbd6] bg-[#fdfbf8] px-[10px] py-[8px] shadow-lg"
      >
        <div className="clone-toolbar-row">
          {/* FONT: dimensione del testo */}
          <div role="group" aria-label="Font: dimensione del testo" className={groupCls}>
            <span className={labelCls}>
              <Type className="h-[12px] w-[12px]" aria-hidden="true" />
              Font
            </span>
            <button
              type="button"
              onClick={() => acc.setFontScale(acc.fontScale - 0.1)}
              className={btnCls}
              aria-label="Riduci la dimensione del testo"
              title="Riduci il testo"
            >
              A−
            </button>
            <span
              className="clone-toolbar-percent min-w-[38px] text-center text-[11px] font-bold text-[#2e2118]"
              aria-live="polite"
            >
              {Math.round(acc.fontScale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => acc.setFontScale(acc.fontScale + 0.1)}
              className={btnCls}
              aria-label="Aumenta la dimensione del testo"
              title="Ingrandisci il testo"
            >
              A+
            </button>
          </div>

          {/* INTERLINEA */}
          <div role="group" aria-label="Interlinea: spazio tra le righe" className={groupCls}>
            <span className={labelCls}>
              <AlignJustify className="h-[12px] w-[12px]" aria-hidden="true" />
              Interlinea
            </span>
            <button
              type="button"
              onClick={acc.cycleLineHeight}
              className={btnCls}
              aria-label="Cambia l'interlinea del testo"
              title="Cambia l'interlinea"
            >
              {acc.lineHeight.toFixed(1).replace(".", ",")}
            </button>
          </div>
        </div>

        <div className="clone-toolbar-row">
          {/* RIGHELLO: banda di lettura che segue il mouse */}
          <div role="group" aria-label="Righello: guida di lettura" className={groupCls}>
            <span className={labelCls}>
              <Ruler className="h-[12px] w-[12px]" aria-hidden="true" />
              Righello
            </span>
            <button
              type="button"
              onClick={acc.toggleRuler}
              className={acc.ruler ? activeBtnCls : btnCls}
              aria-pressed={acc.ruler}
              aria-label="Attiva o disattiva il righello di lettura"
              title="Righello di lettura"
            >
              {acc.ruler ? "ON" : "OFF"}
            </button>
          </div>

          {/* MODALITÀ: normale / alto contrasto */}
          <div role="group" aria-label="Modalità: normale o alto contrasto" className={groupCls}>
            <span className={labelCls}>
              <Contrast className="h-[12px] w-[12px]" aria-hidden="true" />
              Modalità
            </span>
            <button
              type="button"
              onClick={acc.cycleMode}
              className={acc.mode === "contrasto" ? activeBtnCls : btnCls}
              aria-pressed={acc.mode === "contrasto"}
              aria-label="Cambia la modalità di lettura"
              title="Modalità di lettura"
            >
              {acc.mode === "contrasto" ? "Contrasto" : "Normale"}
            </button>
          </div>
        </div>

        <div className="clone-toolbar-row clone-toolbar-listen-row">
          {/* ASCOLTO: lettura ad alta voce (text-to-speech) per DSA */}
          <div role="group" aria-label="Ascolto: lettura ad alta voce" className={groupCls}>
            <span className={labelCls}>
              <Volume2 className="h-[12px] w-[12px]" aria-hidden="true" />
              Ascolto
            </span>
            <button
              type="button"
              onClick={readAloud.toggle}
              className={readAloud.speaking ? activeBtnCls : btnCls}
              aria-pressed={readAloud.speaking}
              aria-label={
                readAloud.speaking
                  ? "Ascolto: interrompi la lettura ad alta voce"
                  : "Ascolto: leggi il testo ad alta voce"
              }
              title={readAloud.speaking ? "Interrompi la lettura" : "Leggi ad alta voce"}
            >
              {readAloud.speaking ? "Stop" : "Leggi"}
            </button>
          </div>
        </div>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {annuncio}
      </span>
    </>
  );
}
