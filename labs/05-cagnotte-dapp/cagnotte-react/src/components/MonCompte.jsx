// Mon compte : le compte choisi dans MetaMask, son réseau et ses dons.
import { enEther } from "../utils/format.js";

export default function MonCompte({ compte, reseau, etat }) {
  return (
    <section className="carte">
      <h2>Mon compte</h2>
      <dl>
        <dt>Adresse</dt>
        <dd>
          <code id="compte">{compte ?? "non connecté"}</code>
        </dd>
        <dt>Réseau</dt>
        <dd>{reseau ? `chain ID ${reseau}` : "—"}</dd>
        <dt>Mes dons</dt>
        <dd>{etat ? enEther(etat.mesDons) : "—"} ether</dd>
      </dl>
    </section>
  );
}
