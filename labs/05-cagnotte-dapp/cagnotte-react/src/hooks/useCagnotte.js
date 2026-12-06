// Logique de la dApp : MetaMask, lectures du contrat, historique lu dans
// les événements, transactions. Les composants n'ont plus qu'à afficher.
import { useEffect, useState } from "react";
import { BrowserProvider, Contract, parseEther } from "ethers";
import { ADRESSE, ABI, CHAIN_ID, BLOC_DEPLOIEMENT } from "../contrat/config.js";
import { court } from "../utils/format.js";

export function useCagnotte() {
  const [compte, setCompte] = useState(null);
  const [contrat, setContrat] = useState(null);
  const [reseau, setReseau] = useState(null);
  const [etat, setEtat] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [message, setMessage] = useState(null);

  const afficher = (texte, type = "info") => setMessage({ texte, type });

  // Lectures : des appels (eth_call), sans transaction ni frais.
  async function lireEtat(c, adresse) {
    const [objectif, collecte, fermee, verse, tresorier, mesDons] =
      await Promise.all([
        c.objectif(),
        c.collecte(),
        c.fermee(),
        c.verse(),
        c.tresorier(),
        adresse ? c.dons(adresse) : 0n,
      ]);
    setEtat({ objectif, collecte, fermee, verse, tresorier, mesDons });
  }

  // Historique : les événements du contrat, lus dans les logs des blocs
  // (eth_getLogs), du plus récent au plus ancien.
  async function lireHistorique(c) {
    const dons = await c.queryFilter(c.filters.DonRecu(), BLOC_DEPLOIEMENT);
    const versements = await c.queryFilter(
      c.filters.CollecteVersee(),
      BLOC_DEPLOIEMENT,
    );
    const lignes = [...dons, ...versements].map((e) => ({
      evenement: e.eventName,
      adresse: e.args[0],
      montant: e.args[1],
      bloc: e.blockNumber,
      hash: e.transactionHash,
    }));
    setHistorique(lignes.sort((a, b) => b.bloc - a.bloc));
  }

  async function rafraichir(c, adresse) {
    await Promise.all([lireEtat(c, adresse), lireHistorique(c)]);
  }

  // MetaMask doit viser le nœud Hardhat (chain ID 1337). Sinon la page lui
  // demande de changer de réseau, ou de l'ajouter s'il ne le connaît pas (4902).
  async function verifierReseau(fournisseur) {
    const { chainId } = await fournisseur.getNetwork();
    setReseau(Number(chainId));
    if (Number(chainId) === CHAIN_ID) return true;

    const id = "0x" + CHAIN_ID.toString(16);
    afficher(
      `Choisir le réseau Sepolia (chain ID ${CHAIN_ID}) dans MetaMask.`,
      "erreur",
    );
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: id }],
      });
    } catch (e) {
      if (e.code !== 4902) throw e;
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: id,
            chainName: "Sepolia",
            rpcUrls: ["https://ethereum-sepolia-rpc.publicnode.com"],
            nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
            blockExplorerUrls: ["https://sepolia.etherscan.io"],
          },
        ],
      });
    }
    return false; // MetaMask change de réseau : chainChanged recharge la page
  }

  async function connecter(silencieux = false) {
    if (!window.ethereum) {
      afficher("MetaMask n'est pas installé dans ce navigateur.", "erreur");
      return;
    }
    // eth_accounts : comptes déjà autorisés, sans fenêtre.
    // eth_requestAccounts : demande de connexion dans MetaMask.
    const methode = silencieux ? "eth_accounts" : "eth_requestAccounts";
    const comptes = await window.ethereum.request({ method: methode });
    if (comptes.length === 0) return;

    const fournisseur = new BrowserProvider(window.ethereum);
    if (!(await verifierReseau(fournisseur))) return;

    const signataire = await fournisseur.getSigner();
    const adresse = await signataire.getAddress();
    const c = new Contract(ADRESSE, ABI, signataire);

    setCompte(adresse);
    setContrat(c);
    await rafraichir(c, adresse);
    afficher("Connecté à MetaMask.", "ok");
  }

  // Écriture : MetaMask fait confirmer la transaction, puis on attend le bloc.
  async function envoyer(action, libelle) {
    if (!contrat) {
      afficher("Connecter MetaMask d'abord.", "erreur");
      return;
    }
    try {
      afficher(`${libelle} : confirmer la transaction dans MetaMask...`);
      const tx = await action(contrat);
      afficher(
        `${libelle} : transaction ${court(tx.hash)} envoyée, en attente du bloc...`,
      );
      await tx.wait();
      await rafraichir(contrat, compte);
      afficher(`${libelle} : transaction confirmée.`, "ok");
    } catch (e) {
      afficher(
        `${libelle} refusé : ${e.reason || e.shortMessage || e.message}`,
        "erreur",
      );
    }
  }

  // Un changement de compte ou de réseau dans MetaMask recharge la page,
  // qui se reconnecte seule si le site est déjà autorisé.
  useEffect(() => {
    if (!window.ethereum) return;
    const recharger = () => window.location.reload();
    window.ethereum.on("accountsChanged", recharger);
    window.ethereum.on("chainChanged", recharger);
    connecter(true).catch(() => {});

    return () => {
      window.ethereum.removeListener("accountsChanged", recharger);
      window.ethereum.removeListener("chainChanged", recharger);
    };
  }, []);

  return {
    compte,
    reseau,
    etat,
    historique,
    message,
    connecter: () =>
      connecter().catch((e) => afficher(e.shortMessage || e.message, "erreur")),
    donner: (montant) =>
      envoyer((c) => c.donner({ value: parseEther(montant) }), "Don"),
    completer: (montant) =>
      envoyer((c) => c.completer({ value: parseEther(montant) }), "Complément"),
    verser: (beneficiaire) =>
      envoyer((c) => c.verser(beneficiaire), "Versement"),
  };
}
