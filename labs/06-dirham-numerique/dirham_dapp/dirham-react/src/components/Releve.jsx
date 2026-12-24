// Relevé : une ligne par Transfer du token, de la plus récente à la plus ancienne.
import { enEdh, nomDe } from "../utils/format.js";

export default function Releve({ releve, compte }) {
  return (
    <section className="releve">
      <h2>Relevé</h2>
      {releve.length === 0 && <p className="vide">Connecter MetaMask pour lire le relevé.</p>}
      <ul>
        {releve.map((l) => {
          const entree = l.vers === compte;
          const sortie = l.de === compte;
          const gens = { "Émission": nomDe(l.vers), "Destruction": nomDe(l.de) };
          return (
            <li key={l.hash} className={entree ? "entree" : sortie ? "sortie" : ""}>
              <span className="nature">{l.nature}</span>
              <span className="gens">
                {gens[l.nature] || nomDe(l.de) + " vers " + nomDe(l.vers)}
              </span>
              <span className="bloc">bloc {l.bloc}</span>
              <strong>{(entree ? "+ " : sortie ? "- " : "") + enEdh(l.montant)}</strong>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
