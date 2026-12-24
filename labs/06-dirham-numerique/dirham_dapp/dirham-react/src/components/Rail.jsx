// Rail : un onglet par guichet, la connexion à MetaMask en bas.
import { GUICHETS } from "../utils/guichets.js";
import { nomDe } from "../utils/format.js";

export default function Rail({ guichet, onChoisir, compte, onConnecter }) {
  return (
    <nav className="rail">
      <span className="piece">eDH</span>
      {Object.entries(GUICHETS).map(([cle, g]) => (
        <button
          key={cle}
          id={"onglet-" + cle}
          onClick={() => onChoisir(cle)}
          className={cle === guichet ? "onglet actif" : "onglet"}
        >
          {g.titre}
        </button>
      ))}
      <button id="connecter" className="connexion" onClick={onConnecter}>
        {compte ? nomDe(compte) : "Connecter MetaMask"}
      </button>
    </nav>
  );
}
