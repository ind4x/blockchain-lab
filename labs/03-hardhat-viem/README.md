# Hardhat 3, Viem, and Smart Contract Tooling

Introductory Hardhat 3 project demonstrating Solidity `0.8.34` compilation, Foundry-compatible Solidity unit tests (`forge-std`), TypeScript integration tests (`node:test` + `viem`), Hardhat Ignition deployment, and transaction scripting on simulated L1 and OP networks.

## Directory Layout

- [`codebase/`](./codebase): Hardhat 3 workspace.
  - [`contracts/Counter.sol`](./codebase/contracts/Counter.sol): `Counter` contract with `Increment` event.
  - [`contracts/Counter.t.sol`](./codebase/contracts/Counter.t.sol): Foundry-style Solidity unit tests.
  - [`test/Counter.ts`](./codebase/test/Counter.ts): TypeScript integration tests using `node:test` and `viem`.
  - [`ignition/modules/Counter.ts`](./codebase/ignition/modules/Counter.ts): Hardhat Ignition deployment module.
  - [`scripts/send-op-tx.ts`](./codebase/scripts/send-op-tx.ts): Sample transaction script targeting simulated OP mainnet (`hardhatOp`).
  - [`hardhat.config.ts`](./codebase/hardhat.config.ts): Hardhat 3 config (`solidity 0.8.34`, `hardhatMainnet`, `hardhatOp`, and `sepolia`).
- [`docs/TP03.pdf`](./docs/TP03.pdf): Lab assignment and guidelines.

## Build, Test, and Deploy

Requires Node.js 20+ and `npm`. Run commands from [`codebase/`](./codebase):

```bash
cd codebase
npm install
npx hardhat build
npx hardhat test
```

Run individual test suites:

```bash
npx hardhat test solidity
npx hardhat test nodejs
```

Deploy `Counter` to a local simulated chain or run the OP transaction script:

```bash
npx hardhat ignition deploy ignition/modules/Counter.ts
npx hardhat run scripts/send-op-tx.ts
```
