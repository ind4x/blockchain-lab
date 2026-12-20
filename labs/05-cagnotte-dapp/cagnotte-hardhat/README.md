# Cagnotte Hardhat 3 Workspace

Smart contract package for the Cagnotte dApp, built with Hardhat 3, Solidity `0.8.34` (`pragma solidity ^0.8.24`), Hardhat Ignition, `node:test`, and `viem`.

## Files

- [`contracts/Cagnotte.sol`](./contracts/Cagnotte.sol): Capped crowdfunding contract with `DonRecu` and `CollecteVersee` events, treasurer role (`tresorier`), donations (`donner`), completion (`completer`), and payout (`verser`).
- [`ignition/modules/Cagnotte.ts`](./ignition/modules/Cagnotte.ts): `CagnotteModule` deploying `Cagnotte` with default parameter `objectifEnEther = 10n`.
- [`test/Cagnotte.ts`](./test/Cagnotte.ts): `node:test` + `viem` test suite covering goal setup, donations, event emissions, cap enforcement, and disbursement.
- [`hardhat.config.ts`](./hardhat.config.ts): Hardhat 3 config using `@nomicfoundation/hardhat-toolbox-viem` with Solidity `0.8.34` and `hardhatMainnet`, `hardhatOp`, and `sepolia` networks.

## Commands

Install dependencies:

```bash
npm install
```

Compile and run the test suite:

```bash
npx hardhat build
npx hardhat test
```

Start a local JSON-RPC node (Chain ID `1337`) and deploy `CagnotteModule`:

```bash
npx hardhat node --chain-id 1337
```

In another terminal:

```bash
npx hardhat ignition deploy ignition/modules/Cagnotte.ts --network localhost
```

To deploy to Sepolia instead, configure `SEPOLIA_RPC_URL` and `SEPOLIA_PRIVATE_KEY` (via environment variables or `npx hardhat keystore set`) and run:

```bash
npx hardhat ignition deploy ignition/modules/Cagnotte.ts --network sepolia
```
