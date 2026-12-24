// Mise en forme des montants, des adresses et des refus du contrat.
import { formatUnits, parseUnits } from "ethers";
import { CONTACTS } from "../contrat/config.js";

// 1 eDH = 100 centimes : 2 décimales, comme decimals() du contrat.
export const DECIMALES = 2;

// 12000n centimes -> "120,00"
export const enEdh = (centimes) =>
  Number(formatUnits(centimes, DECIMALES)).toLocaleString("fr-FR", { minimumFractionDigits: 2 });

// "120" -> 12000n centimes
export const enCentimes = (texte) => parseUnits(texte || "0", DECIMALES);

// 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 -> "0x7099...79C8"
export const court = (adresse) => adresse.slice(0, 6) + "..." + adresse.slice(-4);

// L'adresse d'un contact donne son nom, une autre reste en abrégé.
export const nomDe = (adresse) => CONTACTS[adresse] || court(adresse);

// Un refus du contrat -> une phrase : les erreurs nommées viennent d'OpenZeppelin.
export function enClair(e) {
  const erreur = e.revert;
  if (erreur?.name === "ERC20InsufficientBalance") {
    const [compte, solde, demande] = erreur.args;
    return `${nomDe(compte)} a ${enEdh(solde)} eDH, il en faut ${enEdh(demande)}.`;
  }
  if (erreur?.name === "OwnableUnauthorizedAccount") {
    return `réservé à la Banque, ${nomDe(erreur.args[0])} n'est pas propriétaire.`;
  }
  return e.reason || e.shortMessage || e.message;
}
