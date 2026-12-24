import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";
import { getAddress, parseEther, zeroAddress } from "viem";

describe("DirhamNumerique", async function () {
  const { viem } = await network.create();
  // Comptes du nœud : la Banque déploie, les comptes 1 et 2 sont clients.
  const [banque, compte1, compte2] = await viem.getWalletClients();

  // Chaque test part d'un token neuf. Les montants sont en centimes.
  async function deployer() {
    return viem.deployContract("DirhamNumerique");
  }

  it("crée 10 000 eDH pour la Banque, avec 2 décimales", async function () {
    const dirham = await deployer();
    assert.equal(await dirham.read.symbol(), "eDH");
    assert.equal(await dirham.read.decimals(), 2);
    assert.equal(await dirham.read.balanceOf([banque.account.address]), 1_000_000n);
  });

  it("paie 120 eDH du compte 1 au compte 2", async function () {
    const dirham = await deployer();
    await dirham.write.transfer([compte1.account.address, 50_000n]);
    await dirham.write.transfer([compte2.account.address, 12_000n], { account: compte1.account });
    assert.equal(await dirham.read.balanceOf([compte1.account.address]), 38_000n);
    assert.equal(await dirham.read.balanceOf([compte2.account.address]), 12_000n);
  });

  it("refuse un paiement plus grand que le solde", async function () {
    const dirham = await deployer();
    await dirham.write.transfer([compte1.account.address, 38_000n]);
    await viem.assertions.revertWithCustomErrorWithArgs(
      dirham.write.transfer([compte2.account.address, 100_000n], { account: compte1.account }),
      dirham,
      "ERC20InsufficientBalance",
      [getAddress(compte1.account.address), 38_000n, 100_000n],
    );
  });

  it("émet 300 eDH pour le compte 2", async function () {
    const dirham = await deployer();
    await viem.assertions.emitWithArgs(
      dirham.write.emettre([compte2.account.address, 30_000n]),
      dirham,
      "Transfer",
      [zeroAddress, getAddress(compte2.account.address), 30_000n],
    );
    assert.equal(await dirham.read.totalSupply(), 1_030_000n);
  });

  it("réserve l'émission à la Banque", async function () {
    const dirham = await deployer();
    await viem.assertions.revertWithCustomErrorWithArgs(
      dirham.write.emettre([compte2.account.address, 30_000n], { account: compte2.account }),
      dirham,
      "OwnableUnauthorizedAccount",
      [getAddress(compte2.account.address)],
    );
  });

  it("détruit les eDH rendus", async function () {
    const dirham = await deployer();
    await dirham.write.transfer([compte1.account.address, 50_000n]);
    await dirham.write.detruire([20_000n], { account: compte1.account });
    assert.equal(await dirham.read.balanceOf([compte1.account.address]), 30_000n);
    assert.equal(await dirham.read.totalSupply(), 980_000n);
  });

  it("vend 50 eDH pour 5 ether et émet Achat", async function () {
    const dirham = await deployer();
    await viem.assertions.emitWithArgs(
      dirham.write.acheter({ value: parseEther("5"), account: compte1.account }),
      dirham,
      "Achat",
      [getAddress(compte1.account.address), parseEther("5"), 5_000n],
    );
    assert.equal(await dirham.read.balanceOf([compte1.account.address]), 5_000n);
    assert.equal(await dirham.read.balanceOf([banque.account.address]), 995_000n);
  });

  it("verse les ether des ventes à la Banque", async function () {
    const dirham = await deployer();
    await dirham.write.acheter({ value: parseEther("5"), account: compte1.account });
    await viem.assertions.balancesHaveChanged(dirham.write.retirer(), [
      { address: dirham.address, amount: -parseEther("5") },
    ]);
  });
});
