# Lab 03: Hardhat 3, Viem & Smart Contract Tooling

This laboratory introduces the Hardhat 3 development workflow for Ethereum smart contracts. It covers Solidity compilation, Foundry-compatible Solidity unit tests (`forge-std`), TypeScript integration tests with `node:test` and `viem`, Hardhat Ignition deployment modules, and transaction scripting.

---

## Lab Structure

The laboratory is organized into the following layout:

```text
03-hardhat-viem/
├── README.md                          # Laboratory documentation and usage instructions
├── codebase/
│   ├── contracts/
│   │   ├── Counter.sol                # Counter smart contract with Increment event
│   │   └── Counter.t.sol              # Foundry-compatible Solidity unit tests
│   ├── ignition/
│   │   └── modules/
│   │       └── Counter.ts             # Hardhat Ignition deployment module
│   ├── scripts/
│   │   └── send-op-tx.ts              # Script sending a transaction on simulated OP mainnet
│   ├── test/
│   │   └── Counter.ts                 # TypeScript integration tests using node:test and viem
│   ├── hardhat.config.ts              # Hardhat 3 configuration (Solidity 0.8.34, EDR networks, Sepolia)
│   ├── package.json                   # Project dependencies and module configuration
│   └── tsconfig.json                  # TypeScript compiler configuration
└── docs/
    └── TP03.pdf                       # Official laboratory assignment and guidelines
```

---

## Execution Instructions

### Prerequisites

- Node.js 20 or higher and `npm`

### Build and Test

Install dependencies, compile contracts, and run both Solidity and TypeScript test suites from `labs/03-hardhat-viem/codebase`:

```bash
cd labs/03-hardhat-viem/codebase
npm install
npx hardhat build
npx hardhat test
```

You can also run each test suite independently:

```bash
npx hardhat test solidity
npx hardhat test nodejs
```

### Deployment and Scripting

Deploy the `Counter` module to a local simulated chain or run the OP mainnet transaction script:

```bash
npx hardhat ignition deploy ignition/modules/Counter.ts
npx hardhat run scripts/send-op-tx.ts
```

---

## Technology Stack

- **Smart Contracts:** Solidity (`^0.8.34`)
- **Framework & Tooling:** Hardhat 3, Hardhat Ignition, `forge-std`
- **Client & Testing:** TypeScript, `viem`, Node.js `node:test`

---

## Author

- **Author:** Youssef Fellah ([ind4x_](https://github.com/ind4x))
- **Institution:** Mundiapolis University, Engineering Cycle
