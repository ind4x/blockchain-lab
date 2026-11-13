import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";
import { getAddress, parseEther } from "viem";

describe("Cagnotte", async function () {
  const { viem } = await network.create();

  // Comptes du nœud : Timan déploie (trésorier), Meryem et Youssef donnent,
  // Moussa reçoit la collecte pour l'association.
  const [timan, meryem, youssef, moussa] = await viem.getWalletClients();

  // Chaque test part d'une cagnotte neuve avec un objectif de 10 ether.
  async function deployer() {
    return viem.deployContract("Cagnotte", [10n]);
  }

  it("fixe l'objectif en wei", async function () {
    const cagnotte = await deployer();
    assert.equal(await cagnotte.read.objectif(), parseEther("10"));
    assert.equal(
      (await cagnotte.read.tresorier()).toLowerCase(),
      timan.account.address.toLowerCase(),
    );
  });

  it("enregistre un don", async function () {
    const cagnotte = await deployer();
    await cagnotte.write.donner({ value: parseEther("6"), account: meryem.account });
    assert.equal(await cagnotte.read.collecte(), parseEther("6"));
    assert.equal(await cagnotte.read.dons([meryem.account.address]), parseEther("6"));
  });

  it("émet DonRecu pour chaque don", async function () {
    const cagnotte = await deployer();
    await viem.assertions.emitWithArgs(
      cagnotte.write.donner({ value: parseEther("6"), account: meryem.account }),
      cagnotte,
      "DonRecu",
      [getAddress(meryem.account.address), parseEther("6")],
    );
  });

  it("refuse un don nul", async function () {
    const cagnotte = await deployer();
    await viem.assertions.revertWith(
      cagnotte.write.donner({ value: 0n, account: meryem.account }),
      "Don nul",
    );
  });

  it("refuse un don qui dépasse l'objectif", async function () {
    const cagnotte = await deployer();
    await viem.assertions.revertWith(
      cagnotte.write.donner({ value: parseEther("11"), account: meryem.account }),
      "Depasse l'objectif : completer",
    );
  });

  it("complète la cagnotte et rend l'excédent", async function () {
    const cagnotte = await deployer();
    await cagnotte.write.donner({ value: parseEther("6"), account: meryem.account });
    // Youssef envoie 7 ether : 4 restent dans la cagnotte, 3 lui reviennent.
    await viem.assertions.balancesHaveChanged(
      cagnotte.write.completer({ value: parseEther("7"), account: youssef.account }),
      [
        { address: youssef.account.address, amount: -parseEther("4") },
        { address: cagnotte.address, amount: parseEther("4") },
      ],
    );
    assert.equal(await cagnotte.read.fermee(), true);
  });

  it("refuse un don après la fermeture", async function () {
    const cagnotte = await deployer();
    await cagnotte.write.donner({ value: parseEther("10"), account: meryem.account });
    await viem.assertions.revertWith(
      cagnotte.write.donner({ value: parseEther("1"), account: meryem.account }),
      "Cagnotte fermee",
    );
  });

  it("réserve le versement au trésorier", async function () {
    const cagnotte = await deployer();
    await cagnotte.write.donner({ value: parseEther("10"), account: meryem.account });
    await viem.assertions.revertWith(
      cagnotte.write.verser([youssef.account.address], { account: youssef.account }),
      "Reserve au tresorier",
    );
  });

  it("refuse de verser avant l'objectif", async function () {
    const cagnotte = await deployer();
    await cagnotte.write.donner({ value: parseEther("6"), account: meryem.account });
    await viem.assertions.revertWith(
      cagnotte.write.verser([moussa.account.address]),
      "Objectif non atteint",
    );
  });

  it("verse la collecte une seule fois", async function () {
    const cagnotte = await deployer();
    await cagnotte.write.donner({ value: parseEther("10"), account: meryem.account });
    await viem.assertions.balancesHaveChanged(
      cagnotte.write.verser([moussa.account.address]),
      [{ address: moussa.account.address, amount: parseEther("10") }],
    );
    await viem.assertions.revertWith(
      cagnotte.write.verser([moussa.account.address]),
      "Deja verse",
    );
  });

  it("émet CollecteVersee au versement", async function () {
    const cagnotte = await deployer();
    await cagnotte.write.donner({ value: parseEther("10"), account: meryem.account });
    await viem.assertions.emitWithArgs(
      cagnotte.write.verser([moussa.account.address]),
      cagnotte,
      "CollecteVersee",
      [getAddress(moussa.account.address), parseEther("10")],
    );
  });
});
