// Le contrat déployé par Hardhat Ignition, lu dans le projet voisin :
// l'adresse vient du déploiement, l'ABI de la compilation.
import adresses from "../../../cagnotte-hardhat/ignition/deployments/chain-1337/deployed_addresses.json";
import artefact from "../../../cagnotte-hardhat/artifacts/contracts/Cagnotte.sol/Cagnotte.json";

export const ADRESSE = adresses["CagnotteModule#Cagnotte"];
export const ABI = artefact.abi;
export const CHAIN_ID = 1337;
