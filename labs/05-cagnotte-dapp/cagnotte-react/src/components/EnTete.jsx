// En-tête : titre de la dApp, réseau de MetaMask et bouton de connexion.
import { court } from "../utils/format.js";

export default function EnTete({ compte, reseau, onConnecter }) {
  return (
    <header className="entete">
      <div className="marque">
        <span className="logo">Ξ</span>
        <div>
          <h1>Cagnotte de l'association</h1>
          <p>Dons en ether pour équiper la salle informatique</p>
        </div>
      </div>
      <div className="actions">
        {reseau && <span className="puce-reseau">chain ID {reseau}</span>}
        <button id="connecter" className="bouton clair" onClick={onConnecter}>
          {compte ? court(compte) : "Connecter MetaMask"}
        </button>
      </div>
    </header>
  );
}
