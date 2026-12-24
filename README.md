# blockchain-lab

Six progressive blockchain labs from the Blockchain Engineering course at Mundiapolis University: hashing and Proof of Work, a Flask-based Proof of Stake network, Hardhat 3 with Viem, four Solidity contracts, a React Cagnotte dApp, and an ERC-20 Dirham Numérique dApp. The final project lives in a separate repository.

## Contents

| Laboratory | Domain & Topic | Core Methodology | Primary Deliverables | Reference |
| :--- | :--- | :--- | :--- | :--- |
| **[01 - Proof of Work](./labs/01-proof-of-work)** | Cryptographic Primitives & Proof of Work | SHA-256 digest properties, block chaining, PoW mining loops, exponential difficulty scaling, tampering cost analysis | Immutability validation, avalanche demonstration | [README](./labs/01-proof-of-work/README.md)<br>[Notebook](./labs/01-proof-of-work/main.ipynb) |
| **[02 - Proof of Stake](./labs/02-proof-of-stake)** | Proof of Stake & Network Slashing | Flask REST client-server architecture, stake-weighted proposer selection ($R_1-R_7$), compounding staking rewards, statistical fraud detection, slashing | Multi-node simulation, stress test suite | [README](./labs/02-proof-of-stake/README.md)<br>[Runner](./labs/02-proof-of-stake/main.py) |
| **[03 - Hardhat & Viem](./labs/03-hardhat-viem)** | Hardhat 3, Viem & Smart Contract Tooling | Hardhat 3 local workspace initialization, Solidity (`Counter.sol`) compilation, dual Solidity (`forge-std`) and TypeScript (`viem`) testing, Ignition deployment modules, transaction scripting | Hardhat 3 codebase, Solidity and Viem test suites | [README](./labs/03-hardhat-viem/README.md)<br>[Codebase](./labs/03-hardhat-viem/codebase) |
| **[04 - Smart Contracts](./labs/04-smart-contracts)** | Smart Contract Engineering & EVM State Machines | Solidity state machines, Checks-Effects-Interactions (CEI), target-bounded treasury pools, time-locked licensing, conditional crowdfunding escrow | 4 Solidity contracts, verification suites | [README](./labs/04-smart-contracts/README.md)<br>[Report](./labs/04-smart-contracts/docs/rapport_04_blockchain.pdf) |
| **[05 - Cagnotte dApp](./labs/05-cagnotte-dapp)** | Full-Stack Ethereum dApp (`Cagnotte`) | Hardhat 3 + Ignition deployment of `Cagnotte.sol` on local node, Viem automated test suite, React 19 + Vite + `ethers.js v6` web frontend connected to MetaMask with multi-account donation and treasurer payout workflows | Hardhat project, React dApp, launcher scripts, illustrated report | [README](./labs/05-cagnotte-dapp/README.md)<br>[Report](./labs/05-cagnotte-dapp/docs/rapport_05_blockchain.pdf) |
| **[06 - Dirham Numérique](./labs/06-dirham-numerique)** | ERC-20 CBDC Prototype (`eDH`) & Sepolia dApp | OpenZeppelin `ERC20` (2 decimals) and `Ownable` bank mint/withdraw control (`DirhamNumerique.sol`), fixed `1 ETH = 10 eDH` purchase flow, burn redemption, Hardhat Ignition local and Sepolia deployment, React 19 + Vite + `ethers.js v6` frontend with live event ledger | Hardhat project, 8 Viem tests, React dApp, Sepolia deployment (`0x6dC6...3b3F`), launcher script | [README](./labs/06-dirham-numerique/README.md)<br>[Lab PDF](./labs/06-dirham-numerique/docs/TP_Dirham_Numerique.pdf) |
| **[Final Project](https://github.com/ind4x/notarial-crowdfunding)** | Hybrid Notarial Crowdfunding dApp (Ethereum + IPFS) | Multi-campaign factory isolation, salted-hash on-chain KYC, EIP-712 legal consent, milestone governance & slashing, KYC-gated ERC-1155 shares, `O(1)` ERC-2222 dividends, P2P secondary market, client-side AES-256-GCM/RSA-OAEP IPFS bundles | Hardhat Solidity `0.8.24` suite, 53 automated tests, architecture specs | [Repository](https://github.com/ind4x/notarial-crowdfunding)<br>[Design Spec](https://github.com/ind4x/notarial-crowdfunding/blob/main/docs/conception.md) |

## Layout

```text
labs/
  01-proof-of-work/    main.ipynb
  02-proof-of-stake/   Server.py, run_server.py, main.py, main.ipynb, participants/
  03-hardhat-viem/     codebase/ (contracts, ignition, scripts, test)
  04-smart-contracts/  exercice-1..4 (Distributeur, Cagnotte, Licence, Financement)
  05-cagnotte-dapp/    cagnotte-hardhat, cagnotte-react, launch.sh
  06-dirham-numerique/ dirham_dapp/ (dirham-hardhat, dirham-react), start.sh
```

## Running the labs

Requirements: Python 3.10+, Node.js 20+ with npm, Git, and MetaMask for labs 05 and 06.

### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ind4x/blockchain-lab.git
   cd blockchain-lab
   ```

2. **Create and activate a Python virtual environment (for labs 01 and 02):**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   pip install jupyter flask requests
   ```

### Lab 01 (Proof of Work)
Launch Jupyter from the repository root:
```bash
jupyter notebook labs/01-proof-of-work/main.ipynb
```

### Lab 02 (Proof of Stake Simulation)
- **Automated execution:**
  ```bash
  cd labs/02-proof-of-stake
  python3 main.py
  ```
- **Interactive execution:**
  In one terminal, start the PoS server:
  ```bash
  python3 labs/02-proof-of-stake/run_server.py
  ```
  In a second terminal, open the notebook:
  ```bash
  jupyter notebook labs/02-proof-of-stake/main.ipynb
  ```

### Lab 03 (Hardhat 3 & Viem Fundamentals)
Install dependencies and run the Solidity and Viem test suites from `labs/03-hardhat-viem/codebase`:
```bash
cd labs/03-hardhat-viem/codebase
npm install
npx hardhat build
npx hardhat test
```

### Lab 04 (Solidity Smart Contracts)
Deploy and test the contracts in [Remix Ethereum IDE](https://remix.ethereum.org) using the **Remix VM (Cancun)**:
- **Exercice 1:** `labs/04-smart-contracts/exercice-1/Distributeur.sol` (Vending Machine & Access Control)
- **Exercice 2:** `labs/04-smart-contracts/exercice-2/Cagnotte.sol` (Capped Treasury & CEI Payout)
- **Exercice 3:** `labs/04-smart-contracts/exercice-3/Licence.sol` (Temporal Software Licensing)
- **Exercice 4:** `labs/04-smart-contracts/exercice-4/Financement.sol` (All-or-Nothing Crowdfunding Escrow)

### Lab 05 (Full-Stack Cagnotte dApp)
Start the local Hardhat node, deploy `Cagnotte.sol` with Ignition, and launch the React frontend:
```bash
cd labs/05-cagnotte-dapp/cagnotte-hardhat
npm install
npx hardhat test
npx hardhat node --chain-id 1337
```
In a second terminal, deploy the contract and start the Vite development server:
```bash
cd labs/05-cagnotte-dapp/cagnotte-hardhat
npx hardhat ignition deploy ignition/modules/Cagnotte.ts --network localhost

cd ../cagnotte-react
npm install
npm run dev
```
Alternatively, run `./labs/05-cagnotte-dapp/launch.sh` to start the local workflow automatically.

### Lab 06 (Dirham Numérique ERC-20 dApp)
Install dependencies and run the Viem test suite, then start the local Hardhat node:
```bash
cd labs/06-dirham-numerique/dirham_dapp/dirham-hardhat
npm install
npx hardhat test
npx hardhat node --chain-id 1337
```
In a second terminal, deploy `DirhamNumerique.sol` with Ignition and start the Vite development server:
```bash
cd labs/06-dirham-numerique/dirham_dapp/dirham-hardhat
npx hardhat ignition deploy ignition/modules/Dirham.ts --network localhost

cd ../dirham-react
npm install
npm run dev
```
Alternatively, run `./labs/06-dirham-numerique/start.sh` to automate the local workflow (chain ID `1337`). To target the Sepolia deployment (`0x6dC638f87eC76830e63830c8ee64Be2F84F03b3F`, chain ID `11155111`), run `npm run dev:sepolia` inside `dirham-react`.


## Tooling

The laboratories in this repository rely on the following languages, frameworks, and tools:

- **Languages:** Python 3, Solidity (`^0.8.20`, `^0.8.24`, `^0.8.34`), TypeScript, JavaScript (JSX)
- **Blockchain & Tooling:** Ethereum Virtual Machine (EVM), Hardhat 3, Hardhat Ignition, OpenZeppelin Contracts v5 (`ERC20`, `Ownable`), Viem, `ethers.js v6`, Remix VM, MetaMask
- **Frontend:** React 19, Vite 6
- **Backend & Network (PoS Simulation):** Flask, Werkzeug, Requests
- **Cryptography & Data:** `hashlib`, `json`, `math`, `random`
- **Interactive Development:** Jupyter Notebook, Remix IDE, VS Code

## License

MIT. See [LICENSE](LICENSE).

## Author

Youssef Fellah - https://github.com/ind4x

## Collaborators

None. This is a solo repository. Issues and pull requests are welcome.
