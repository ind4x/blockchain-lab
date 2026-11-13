// Collecte : la somme réunie, la jauge de l'objectif et le statut.
import { enEther } from "../utils/format.js";

export default function Collecte({ etat }) {
  const part =
    etat && etat.objectif > 0n
      ? Number((etat.collecte * 100n) / etat.objectif)
      : 0;
  const statut = !etat
    ? "—"
    : etat.verse
      ? "versée à l'association"
      : etat.fermee
        ? "fermée, objectif atteint"
        : "ouverte";

  return (
    <section className="carte collecte">
      <h2>Collecte</h2>
      <p className="chiffres">
        <strong>{etat ? enEther(etat.collecte) : "—"}</strong> /{" "}
        {etat ? enEther(etat.objectif) : "—"} ether
      </p>
      <div className="jauge">
        <div className="remplissage" style={{ width: `${part}%` }}></div>
      </div>
      <p className="statut">
        {part} % de l'objectif. Statut : <strong>{statut}</strong>
      </p>
    </section>
  );
}
