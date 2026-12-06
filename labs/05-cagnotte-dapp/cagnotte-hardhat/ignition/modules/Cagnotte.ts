import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

// Déploie la cagnotte : le compte qui déploie devient le trésorier.
export default buildModule("CagnotteModule", (m) => {
  const objectifEnEther = m.getParameter("objectifEnEther", 10n);
  const cagnotte = m.contract("Cagnotte", [objectifEnEther]);

  return { cagnotte };
});
