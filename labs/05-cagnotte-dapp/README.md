# Lab 05: Full-Stack Ethereum dApp (Cagnotte)

This laboratory builds a full-stack decentralized collective savings application (`Cagnotte`) on Ethereum. It combines a Hardhat 3 smart contract workspace deployed via Hardhat Ignition with a React 19 and Vite web frontend connected to MetaMask through `ethers.js v6`.

---

## Lab Structure

The laboratory is organized into the following layout:

```text
05-cagnotte-dapp/
├── README.md                          # Laboratory documentation and execution guide
├── launch.sh                          # Automated launcher for local Hardhat node, Ignition deploy, and Vite
├── launch.bash                        # Bash copy of the automated local launcher
├── cagnotte-hardhat/                  # Hardhat 3 smart contract workspace
│   ├── contracts/
│   │   └── Cagnotte.sol               # Capped treasury contract with donations, completion, and payout
│   ├── ignition/
│   │   └── modules/
│   │       └── Cagnotte.ts            # Hardhat Ignition deployment module
│   ├── test/
│   │   └── Cagnotte.ts                # Viem automated test suite
│   ├── hardhat.config.ts              # Hardhat 3 configuration
│   ├── package.json                   # Backend workspace dependencies
│   └── tsconfig.json                  # TypeScript configuration
├── cagnotte-react/                    # React 19 + Vite web frontend
│   ├── src/
│   │   ├── App.jsx                    # Root dApp component
│   │   ├── components/                # UI components (Collecte, Contrat, EnTete, FormulaireDon, Historique, Message, MonCompte, Tresorier)
│   │   ├── contrat/config.js          # Contract address and ABI configuration
│   │   ├── hooks/useCagnotte.js       # Wallet connection and contract interaction hook
│   │   └── utils/format.js            # Address and ETH formatting helpers
│   ├── index.html                     # Application entry point
│   ├── package.json                   # Frontend dependencies and scripts
│   └── vite.config.js                 # Vite configuration
└── docs/
    ├── TP05.pdf                       # Official laboratory assignment
    ├── rapport_05_blockchain.pdf      # Illustrated engineering report
    └── screenshots/                   # Step-by-step execution captures
```

---

## Execution Instructions

### Prerequisites

- Node.js 20 or higher and `npm`
- MetaMask browser extension configured for local RPC (`http://127.0.0.1:8545`, Chain ID `1337`)

### Manual Execution

1. Install dependencies, run tests, and start the local Hardhat node:
   ```bash
   cd labs/05-cagnotte-dapp/cagnotte-hardhat
   npm install
   npx hardhat test
   npx hardhat node --chain-id 1337
   ```

2. In a second terminal, deploy `Cagnotte.sol` via Hardhat Ignition and launch the Vite development server:
   ```bash
   cd labs/05-cagnotte-dapp/cagnotte-hardhat
   npx hardhat ignition deploy ignition/modules/Cagnotte.ts --network localhost

   cd ../cagnotte-react
   npm install
   npm run dev
   ```

### Automated Launcher

After installing dependencies in both `cagnotte-hardhat/` and `cagnotte-react/`, you can start the local node, deploy the contract, and serve the frontend in a single command:

```bash
./labs/05-cagnotte-dapp/launch.sh
```

---

## Technology Stack

- **Smart Contracts:** Solidity (`^0.8.24`), Hardhat 3, Hardhat Ignition, Viem
- **Frontend:** React 19, Vite 6, `ethers.js v6`
- **Wallet Integration:** MetaMask (JSON-RPC local node)

---

## Author

- **Author:** Youssef Fellah ([ind4x_](https://github.com/ind4x))
- **Institution:** Mundiapolis University, Engineering Cycle
