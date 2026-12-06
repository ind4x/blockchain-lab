// Le contrat déployé par Hardhat Ignition sur Sepolia :
// l'adresse vient du déploiement, l'ABI de la compilation.
import adresses from "../../../cagnotte-hardhat/ignition/deployments/chain-11155111/deployed_addresses.json";
import artefact from "../../../cagnotte-hardhat/artifacts/contracts/Cagnotte.sol/Cagnotte.json";

export const ADRESSE = adresses["CagnotteModule#Cagnotte"];
export const ABI = artefact.abi;
export const CHAIN_ID = 11155111;
export const BLOC_DEPLOIEMENT = 12256033;
