// Formulaire d'un guichet : des champs et un bouton. Chaque guichet le réutilise.
import { CONTACTS, IS_SEPOLIA } from "../contrat/config.js";

export default function Formulaire({ titre, aide, champs, onEnvoyer }) {
  function valider(e) {
    e.preventDefault();
    const saisie = new FormData(e.target);
    onEnvoyer(...champs.map((c) => saisie.get(c.nom)));
  }
  return (
    <form className="guichet" onSubmit={valider}>
      <h2>{titre}</h2>
      <p>{aide}</p>
      {champs.map((c) => (
        <label key={c.nom}>
          {c.texte}
          {c.nom === "client" ? (
            IS_SEPOLIA ? (
              <input name="client" type="text" placeholder="0x..." required />
            ) : (
              <select name="client" defaultValue={c.defaut}>
                {Object.entries(CONTACTS).map(([adresse, nom]) => (
                  <option key={adresse} value={adresse}>
                    {nom}
                  </option>
                ))}
              </select>
            )
          ) : (
            <input name={c.nom} type="number" min="0" step="0.01" defaultValue={c.defaut} />
          )}
        </label>
      ))}
      <button id="valider" className="valider">
        {titre}
      </button>
    </form>
  );
}
