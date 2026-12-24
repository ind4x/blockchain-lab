// Un guichet par fonction du token : son titre, une aide et ses champs.
import { IS_SEPOLIA } from "../contrat/config.js";

const COMPTE_2 = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";

export const GUICHETS = {
  payer: {
    titre: "Payer",
    aide: "Envoyer des eDH à un autre compte.",
    champs: [
      { nom: "client", texte: "Destinataire", defaut: COMPTE_2 },
      { nom: "montant", texte: "Montant en eDH", defaut: 120 },
    ],
  },
  acheter: {
    titre: "Acheter",
    aide: "1 ether donne 10 eDH, pris sur le stock de la Banque.",
    champs: [{ nom: "ether", texte: "Montant en ether", defaut: IS_SEPOLIA ? 0.01 : 5 }],
  },
  rendre: {
    titre: "Rendre",
    aide: "Les eDH rendus au guichet sont détruits.",
    champs: [{ nom: "montant", texte: "Montant en eDH", defaut: 20 }],
  },
  emettre: {
    titre: "Émettre",
    aide: "La Banque crée des eDH pour un client.",
    champs: [
      { nom: "client", texte: "Client", defaut: COMPTE_2 },
      { nom: "montant", texte: "Montant en eDH", defaut: 300 },
    ],
  },
  retirer: {
    titre: "Retirer",
    aide: "La Banque retire les ether des ventes.",
    champs: [],
  },
};
