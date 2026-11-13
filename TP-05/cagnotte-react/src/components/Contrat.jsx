// Contrat : l'adresse du contrat déployé, son trésorier et le réseau attendu.
import { ADRESSE, CHAIN_ID } from "../contrat/config.js";

export default function Contrat({ etat }) {
  return (
    <section className="carte">
      <h2>Contrat</h2>
      <dl>
        <dt>Adresse</dt>
        <dd>
          <code>{ADRESSE}</code>
        </dd>
        <dt>Trésorier</dt>
        <dd>
          <code>{etat ? etat.tresorier : "—"}</code>
        </dd>
        <dt>Réseau attendu</dt>
        <dd>Hardhat, chain ID {CHAIN_ID}</dd>
      </dl>
    </section>
  );
}
