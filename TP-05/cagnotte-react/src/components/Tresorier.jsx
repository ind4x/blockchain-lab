// Trésorier : verse la collecte à l'adresse de l'association.
import { useState } from "react";

export default function Tresorier({ onVerser }) {
  const [beneficiaire, setBeneficiaire] = useState("");

  return (
    <section className="carte">
      <h2>Trésorier</h2>
      <label>
        Adresse de l'association
        <input
          id="beneficiaire"
          type="text"
          placeholder="0x..."
          value={beneficiaire}
          onChange={(e) => setBeneficiaire(e.target.value)}
        />
      </label>
      <button
        id="verser"
        className="bouton ambre"
        onClick={() => onVerser(beneficiaire)}
      >
        Verser la collecte
      </button>
    </section>
  );
}
