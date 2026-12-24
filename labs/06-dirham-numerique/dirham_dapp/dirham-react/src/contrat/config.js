// Le token déployé par Hardhat Ignition, lu dans le projet voisin :
// l'adresse et le bloc de déploiement viennent d'Ignition, l'ABI de la compilation.
import artefact from "../../../dirham-hardhat/artifacts/contracts/DirhamNumerique.sol/DirhamNumerique.json";

const deployments = import.meta.glob(
  "../../../dirham-hardhat/ignition/deployments/chain-*/deployed_addresses.json",
  { eager: true, import: "default" }
);

const journals = import.meta.glob(
  "../../../dirham-hardhat/ignition/deployments/chain-*/journal.jsonl",
  { eager: true, query: "?raw", import: "default" }
);

export const IS_SEPOLIA = import.meta.env.VITE_NETWORK === "sepolia";
export const CHAIN_ID = IS_SEPOLIA ? 11155111 : 1337;
export const RESEAU = IS_SEPOLIA ? "Sepolia" : "Hardhat";

const cleDeploiement = `../../../dirham-hardhat/ignition/deployments/chain-${CHAIN_ID}/deployed_addresses.json`;
const cleJournal = `../../../dirham-hardhat/ignition/deployments/chain-${CHAIN_ID}/journal.jsonl`;

function extraireBlocDeploiement(journal) {
  if (!journal) return 0;
  for (const ligne of journal.split("\n")) {
    if (!ligne.trim()) continue;
    try {
      const entree = JSON.parse(ligne);
      if (entree.type === "TRANSACTION_CONFIRM" && entree.receipt?.blockNumber != null) {
        return Number(entree.receipt.blockNumber);
      }
    } catch {
      // Ignorer les lignes non JSON
    }
  }
  return 0;
}

export const ADRESSE = deployments[cleDeploiement]?.["DirhamModule#DirhamNumerique"] || "";
export const DEPLOY_BLOCK = extraireBlocDeploiement(journals[cleJournal]);
export const ABI = artefact.abi;

// Comptes nommés selon le réseau actif.
export const CONTACTS = IS_SEPOLIA
  ? {
      "0xD9C23Ca73dCCB02DdD2EbeF9638d8484cFaADdb2": "Banque",
    }
  : {
      "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266": "Banque",
      "0x70997970C51812dc3A010C7d01b50e0d17dc79C8": "Compte 1",
      "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC": "Compte 2",
    };
