import { useEffect, useState } from "react";
import { useLocation } from "wouter";

/** Formatta la data di oggi in formato italiano gg/mm/aaaa */
function getOggi(): string {
  const oggi = new Date();
  const gg = String(oggi.getDate()).padStart(2, "0");
  const mm = String(oggi.getMonth() + 1).padStart(2, "0");
  const aaaa = oggi.getFullYear();
  return `${gg}/${mm}/${aaaa}`;
}

/**
 * Prima pagina dell'app: card di ingresso esteticamente identica a quella di
 * «Widget metacognitivo per il calcolo di equazioni» (stessi colori #FAF8F5 /
 * #E5E0D8 / #8B3A1A / #98644E, stessa icona libro, stessi campi e pulsante
 * ENTRA rettangolare arrotondato a 10px, con adattamento a una colonna su
 * schermi stretti quando il font supera il 130%).
 */
export default function WelcomePage() {
  const [, navigate] = useLocation();

  useEffect(() => {
    if (window.self === window.top) {
      document.documentElement.classList.add("lf-welcome-top");
      return () => document.documentElement.classList.remove("lf-welcome-top");
    }
  }, []);

  const [cognome, setCognome] = useState("");
  const [nome, setNome] = useState("");
  const [data, setData] = useState(getOggi());
  const [classe, setClasse] = useState("");

  useEffect(() => {
    try {
      const salvato = localStorage.getItem("latino-facile-studente");
      if (!salvato) return;
      const parsed = JSON.parse(salvato) as {
        cognome?: string;
        nome?: string;
        data?: string;
        classe?: string;
      };
      if (parsed.cognome) setCognome(parsed.cognome);
      if (parsed.nome) setNome(parsed.nome);
      if (parsed.data) setData(parsed.data);
      if (parsed.classe) setClasse(parsed.classe);
    } catch {
      /* storage non disponibile */
    }
  }, []);

  const entra = () => {
    const params = new URLSearchParams();
    if (cognome.trim()) params.set("cognome", cognome.trim());
    if (nome.trim()) params.set("nome", nome.trim());
    if (data.trim()) params.set("data", data.trim());
    if (classe.trim()) params.set("classe", classe.trim());
    try {
      localStorage.setItem(
        "latino-facile-studente",
        JSON.stringify({
          cognome: cognome.trim(),
          nome: nome.trim(),
          data: data.trim(),
          classe: classe.trim(),
        })
      );
    } catch {
      /* storage non disponibile: la query string basta */
    }
    navigate(`/app?${params.toString()}`);
  };

  const canEnter = Boolean(nome.trim() && cognome.trim());

  return (
    <div className="lf-welcome">
      <div className="clone-welcome-inner">
        <section className="clone-welcome-card">
          {/* Icona libro — identica al Widget metacognitivo per il calcolo di equazioni */}
          <div className="clone-book" aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#8B3A1A"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <line x1="12" y1="6" x2="12" y2="18" />
            </svg>
          </div>

          <h1>LATINO FACILE</h1>
          <p className="clone-welcome-sub">
            COLORA LE TUE FRASI <strong>PAROLA PER PAROLA</strong>
          </p>

          <form
            className="w-full"
            onSubmit={(e) => {
              e.preventDefault();
              if (canEnter) entra();
            }}
          >
            <div className="clone-welcome-grid">
              <input
                data-student-field="cognome"
                value={cognome}
                onChange={(e) => setCognome(e.target.value)}
                placeholder="Cognome"
                aria-label="Cognome"
                autoComplete="family-name"
              />
              <input
                data-student-field="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome"
                aria-label="Nome"
                autoComplete="given-name"
              />
              <input
                data-student-field="data"
                value={data}
                onChange={(e) => setData(e.target.value)}
                placeholder="Data (es. 31/07/2026)"
                aria-label="Data"
              />
              <input
                data-student-field="classe"
                value={classe}
                onChange={(e) => setClasse(e.target.value)}
                placeholder="Classe (es. 2A)"
                aria-label="Classe"
              />
            </div>

            <button
              type="submit"
              disabled={!canEnter}
              aria-label="Entra nell'app Latino Facile"
              className="clone-enter"
            >
              ENTRA
            </button>
          </form>

          <details className="clone-privacy">
            <summary>PRIVACY E IA</summary>
            <p>
              Le foto, le frasi e le traduzioni possono essere inviate all’IA
              per la trascrizione, la colorazione o la traduzione. Non includere
              dati personali nel testo o nelle immagini. Il nome e la classe
              restano nella sessione del browser.
            </p>
          </details>
        </section>
      </div>
    </div>
  );
}
