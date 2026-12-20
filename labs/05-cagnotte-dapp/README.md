# Cagnotte Full-Stack Ethereum dApp

Full-stack decentralized collective savings application pairing a Hardhat 3 smart contract workspace (`Cagnotte.sol`, Solidity `^0.8.24`, Hardhat Ignition, Viem) with a React 19 + Vite 6 frontend connected to MetaMask via `ethers.js v6`.

## Workspace Components

- [`cagnotte-hardhat/`](./cagnotte-hardhat): Smart contract workspace containing [`contracts/Cagnotte.sol`](./cagnotte-hardhat/contracts/Cagnotte.sol), Ignition module [`ignition/modules/Cagnotte.ts`](./cagnotte-hardhat/ignition/modules/Cagnotte.ts), and Viem tests [`test/Cagnotte.ts`](./cagnotte-hardhat/test/Cagnotte.ts). See [`cagnotte-hardhat/README.md`](./cagnotte-hardhat/README.md) for contract and test details.
- [`cagnotte-react/`](./cagnotte-react): React 19 + Vite frontend (`App.jsx`, components under `src/components/`, contract config in `src/contrat/config.js`, wallet/contract hook in `src/hooks/useCagnotte.js`, and formatting helpers in `src/utils/format.js`).
- [`launch.sh`](./launch.sh) / [`launch.bash`](./launch.bash): Automated launcher that starts a local Hardhat node on port `8545` (Chain ID `1337`), deploys `Cagnotte` via Ignition, and starts Vite on `http://localhost:5173`.
- [`docs/`](./docs): Assignment PDF ([`TP05.pdf`](./docs/TP05.pdf)), report ([`rapport_05_blockchain.pdf`](./docs/rapport_05_blockchain.pdf)), and execution captures under [`docs/screenshots/`](./docs/screenshots).

## Running Locally

### Prerequisites

- Node.js 20+ and `npm`
- MetaMask configured for local JSON-RPC (`http://127.0.0.1:8545`, Chain ID `1337`)

### Quick Start (Launcher Script)

Install dependencies in both packages first:

```bash
(cd cagnotte-hardhat && npm install)
(cd cagnotte-react && npm install)
```

Then run the launcher from this directory:

```bash
./launch.sh
```

The script prints the deployed contract address and local Hardhat test accounts to import into MetaMask. Press `Ctrl+C` to stop both the Hardhat node and Vite server.

### Manual Startup

Terminal 1 — test and start the local chain:

```bash
cd cagnotte-hardhat
npx hardhat test
npx hardhat node --chain-id 1337
```

Terminal 2 — deploy the contract and start the frontend:

```bash
cd cagnotte-hardhat
npx hardhat ignition deploy ignition/modules/Cagnotte.ts --network localhost

cd ../cagnotte-react
npm run dev
```
