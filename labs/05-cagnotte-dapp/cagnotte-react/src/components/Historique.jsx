// Historique : un événement du contrat par ligne, du plus récent au plus ancien.
import { court, enEther } from "../utils/format.js";

export default function Historique({ historique, compte }) {
  return (
    <section className="carte historique">
      <h2>
        Historique des dons{" "}
        <span className="nombre">{historique.length}</span>
      </h2>
      {historique.length === 0 && (
        <p className="vide">Aucun don pour l'instant.</p>
      )}
      <ul>
        {historique.map((e) => {
          const versement = e.evenement === "CollecteVersee";
          const moi = compte && e.adresse.toLowerCase() === compte.toLowerCase();
          return (
            <li
              key={e.hash + e.evenement}
              className={versement ? "versement" : ""}
            >
              <span className="pastille">Ξ</span>
              <div>
                <strong>
                  {versement ? "Versement à " : "Don de "}
                  {court(e.adresse)}
                </strong>
                {moi && <em> (vous)</em>}
                <small>
                  bloc n° {e.bloc}, transaction {court(e.hash)}
                </small>
              </div>
              <span className="montant">
                {versement ? "-" : "+"} {enEther(e.montant)} ether
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
