// Logique de la dApp : MetaMask, lectures du token, relevé, transactions.
import { useEffect, useState } from "react";
import { BrowserProvider, Contract, ZeroAddress, parseEther } from "ethers";
import { ADRESSE, ABI, CHAIN_ID, DEPLOY_BLOCK, RESEAU } from "../contrat/config.js";
import { DECIMALES, court, enCentimes, enClair } from "../utils/format.js";

export function useDirham() {
  const [compte, setCompte] = useState(null);
  const [token, setToken] = useState(null);
  const [etat, setEtat] = useState(null);
  const [releve, setReleve] = useState([]);
  const [message, setMessage] = useState(null);

  const afficher = (texte, type = "info") => setMessage({ texte, type });

  // Lectures du token (eth_call) : sans transaction, sans frais.
  async function lireEtat(t, adresse) {
    const [solde, total, ether] = await Promise.all([
      t.balanceOf(adresse),
      t.totalSupply(),
      t.runner.provider.getBalance(ADRESSE),
    ]);
    setEtat({ solde, total, ether });
  }

  // Relevé : chaque Transfer du token, lu dans les logs (eth_getLogs).
  async function lireReleve(t, jusqua) {
    const achats = await t.queryFilter(t.filters.Achat(), DEPLOY_BLOCK, jusqua);
    const vendus = achats.map((a) => a.transactionHash);
    const transferts = await t.queryFilter(t.filters.Transfer(), DEPLOY_BLOCK, jusqua);
    setReleve(
      transferts.reverse().map((e) => ({
        nature: nature(e, vendus),
        de: e.args.from,
        vers: e.args.to,
        montant: e.args.value,
        bloc: e.blockNumber,
        hash: e.transactionHash,
      }))
    );
  }

  // Créé : vient de l'adresse zéro. Détruit : part vers l'adresse zéro.
  function nature(e, vendus) {
    if (e.args.from === ZeroAddress) return "Émission";
    if (e.args.to === ZeroAddress) return "Destruction";
    return vendus.includes(e.transactionHash) ? "Achat" : "Paiement";
  }

  async function rafraichir(t, adresse, jusqua = "latest") {
    await Promise.all([lireEtat(t, adresse), lireReleve(t, jusqua)]);
  }

  // MetaMask doit viser le réseau configuré (Hardhat 1337 ou Sepolia 11155111).
  async function verifierReseau(fournisseur) {
    const { chainId } = await fournisseur.getNetwork();
    if (Number(chainId) === CHAIN_ID) return true;
    afficher(`Choisir le réseau ${RESEAU} (chain ID ${CHAIN_ID}) dans MetaMask.`, "erreur");
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0x" + CHAIN_ID.toString(16) }],
    });
    return false; // MetaMask change de réseau : chainChanged recharge la page
  }

  async function connecter(silencieux = false) {
    if (!ADRESSE) {
      afficher(`Contrat non déployé sur ${RESEAU} (chain ID ${CHAIN_ID}).`, "erreur");
      return;
    }
    if (!window.ethereum) {
      afficher("MetaMask n'est pas installé dans ce navigateur.", "erreur");
      return;
    }
    // eth_accounts : comptes déjà autorisés. eth_requestAccounts : demande.
    const methode = silencieux ? "eth_accounts" : "eth_requestAccounts";
    const comptes = await window.ethereum.request({ method: methode });
    if (comptes.length === 0) return;
    const fournisseur = new BrowserProvider(window.ethereum);
    if (!(await verifierReseau(fournisseur))) return;
    const signataire = await fournisseur.getSigner();
    const adresse = await signataire.getAddress();
    const t = new Contract(ADRESSE, ABI, signataire);
    setCompte(adresse);
    setToken(t);
    await rafraichir(t, adresse);
    afficher("Connecté à MetaMask.", "ok");
  }

  // Écriture : la fonction est simulée (staticCall, gratuit), puis envoyée.
  // Un refus du contrat arrive pendant la simulation, sans frais.
  async function envoyer(fonction, args, libelle) {
    if (!token) {
      afficher("Connecter MetaMask d'abord.", "erreur");
      return;
    }
    try {
      await token[fonction].staticCall(...args);
      afficher(`${libelle} : confirmer la transaction dans MetaMask...`);
      const tx = await token[fonction](...args);
      afficher(`${libelle} : transaction ${court(tx.hash)} envoyée...`);
      const recu = await tx.wait();
      await rafraichir(token, compte, recu.blockNumber);
      afficher(`${libelle} : transaction confirmée.`, "ok");
    } catch (e) {
      afficher(`${libelle} : refus, ${enClair(e)}`, "erreur");
    }
  }

  // Ajoute eDH à la liste des tokens de MetaMask.
  async function ajouterToken() {
    await window.ethereum.request({
      method: "wallet_watchAsset",
      params: { type: "ERC20", options: { address: ADRESSE, symbol: "eDH", decimals: DECIMALES } },
    });
    afficher("eDH ajouté à MetaMask.", "ok");
  }

  // Un changement de compte ou de réseau recharge la page, qui se
  // reconnecte seule si le site est déjà autorisé.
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
    etat,
    releve,
    message,
    connecter: () => connecter().catch((e) => afficher(e.shortMessage || e.message, "erreur")),
    ajouterToken: () => ajouterToken().catch((e) => afficher(e.message, "erreur")),
    payer: (vers, montant) => envoyer("transfer", [vers, enCentimes(montant)], "Paiement"),
    acheter: (ether) => envoyer("acheter", [{ value: parseEther(ether || "0") }], "Achat"),
    rendre: (montant) => envoyer("detruire", [enCentimes(montant)], "Destruction"),
    emettre: (client, montant) => envoyer("emettre", [client, enCentimes(montant)], "Émission"),
    retirer: () => envoyer("retirer", [], "Retrait"),
  };
}
