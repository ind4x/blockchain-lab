// Billet : le solde du compte connecté, écrit comme la valeur d'un billet.
import { formatEther } from "ethers";
import { enEdh, nomDe } from "../utils/format.js";

export default function Billet({ compte, etat, onAjouter }) {
  return (
    <section className="billet">
      <header>
        <h1>Dirham numérique</h1>
        {etat && (
          <p>
            En circulation : <b id="total">{enEdh(etat.total)}</b> eDH
          </p>
        )}
        {etat && (
          <p>
            Ventes : <b id="ventes">{formatEther(etat.ether)}</b> ether
          </p>
        )}
      </header>
      <p className="valeur">
        <strong id="solde">{etat ? enEdh(etat.solde) : "0,00"}</strong> eDH
      </p>
      <footer>
        <p>{compte ? nomDe(compte) : "Aucun compte connecté"}</p>
        <code id="compte">{compte}</code>
        <button id="ajouter" onClick={onAjouter} disabled={!compte}>
          Ajouter eDH à MetaMask
        </button>
      </footer>
    </section>
  );
}
