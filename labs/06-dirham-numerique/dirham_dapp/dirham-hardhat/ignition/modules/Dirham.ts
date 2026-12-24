import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

// La Banque (compte n° 0 du nœud) déploie le token et reçoit 10 000 eDH.
export default buildModule("DirhamModule", (m) => {
  const dirham = m.contract("DirhamNumerique");
  return { dirham };
});
