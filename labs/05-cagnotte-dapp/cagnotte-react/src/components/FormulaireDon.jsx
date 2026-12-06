// Donner : un montant en ether, puis donner() ou completer().
import { useState } from "react";

export default function FormulaireDon({ onDonner, onCompleter }) {
  const [montant, setMontant] = useState("1");

  return (
    <section className="carte">
      <h2>Donner</h2>
      <label>
        Montant en ether
        <input
          id="montant"
          type="number"
          min="0"
          step="any"
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
        />
      </label>
      <div className="boutons">
        <button
          id="donner"
          className="bouton"
          onClick={() => onDonner(montant)}
        >
          Donner
        </button>
        <button
          id="completer"
          className="bouton secondaire"
          onClick={() => onCompleter(montant)}
        >
          Compléter
        </button>
      </div>
    </section>
  );
}
