# Blockchain Laboratory Portfolio

This repository hosts practical implementations, consensus algorithms, and
architectural models developed for the Blockchain Engineering curriculum at
Mundiapolis University.

---

## Laboratory Overview

| Laboratory | Domain & Topic | Core Methodology | Primary Deliverables | Reference |
| :--- | :--- | :--- | :--- | :--- |
| **[TP-01](./TP-01)** | Cryptographic Primitives & Proof of Work | SHA-256 digest properties, block chaining, PoW mining loops, exponential difficulty scaling, tampering cost analysis | Immutability validation, avalanche demonstration | [Notebook](./TP-01/main.ipynb) |
| **[TP-02](./TP-02)** | Proof of Stake & Network Slashing | Flask REST client-server architecture, stake-weighted proposer selection ($R_1-R_7$), compounding staking rewards, statistical fraud detection, slashing | Multi-node simulation, stress test suite | [Notebook](./TP-02/main.ipynb)<br>[Runner](./TP-02/main.py) |
| **[TP-04](./TP-04)** | Smart Contract Engineering & EVM State Machines | Solidity state machines, Checks-Effects-Interactions (CEI), target-bounded treasury pools, time-locked licensing, conditional crowdfunding escrow | 4 Solidity contracts, verification suites | [Lab Root](./TP-04/README.md)<br>[Report](./TP-04/docs/rapport_04_blockchain.pdf) |
| **[Final Project](https://github.com/ind4x/notarial-crowdfunding)** | Hybrid Notarial Crowdfunding dApp (Ethereum + IPFS) | Multi-campaign factory isolation, salted-hash on-chain KYC, EIP-712 legal consent, milestone governance & slashing, KYC-gated ERC-1155 shares, `O(1)` ERC-2222 dividends, P2P secondary market, client-side AES-256-GCM/RSA-OAEP IPFS bundles | Hardhat Solidity `0.8.24` suite, 53 automated tests, architecture specs | [Repository](https://github.com/ind4x/notarial-crowdfunding)<br>[Design Spec](https://github.com/ind4x/notarial-crowdfunding/blob/main/docs/conception.md) |

---

## General Running Instructions

### Prerequisites

- **Python:** 3.10 or higher
- **Git**
- **Virtual Environment Tooling:** `venv`

### Setup and Environment

1. **Clone the repository:**
   ```bash
   git clone git@github.com:ind4x/blockchain-lab.git
   cd blockchain-lab
   ```

2. **Create and activate a virtual environment:**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install jupyter flask requests
   ```

### Executing Laboratories

#### Running TP-01 (Proof of Work)
Launch Jupyter from the repository root:
```bash
jupyter notebook TP-01/main.ipynb
```

#### Running TP-02 (Proof of Stake Simulation)
* **Automated execution:**
  ```bash
  cd TP-02
  python3 main.py
  ```
* **Interactive execution:**
  In one terminal, start the PoS server:
  ```bash
  python3 TP-02/run_server.py
  ```
  In a second terminal, open the notebook:
  ```bash
  jupyter notebook TP-02/main.ipynb
  ```

#### Running TP-04 (Solidity Smart Contracts)
Deploy and test the contracts in [Remix Ethereum IDE](https://remix.ethereum.org) using the **Remix VM (Cancun)**:
- **Exercice 1:** `TP-04/exercice-1/Distributeur.sol` (Vending Machine & Access Control)
- **Exercice 2:** `TP-04/exercice-2/Cagnotte.sol` (Capped Treasury & CEI Payout)
- **Exercice 3:** `TP-04/exercice-3/Licence.sol` (Temporal Software Licensing)
- **Exercice 4:** `TP-04/exercice-4/Financement.sol` (All-or-Nothing Crowdfunding Escrow)

---

## Technology Stack

- **Languages:** Python 3, Solidity (`^0.8.20`, `^0.8.24`)
- **Blockchain & VM:** Ethereum Virtual Machine (EVM), Remix VM
- **Network Framework:** Flask, Werkzeug
- **HTTP Client:** Requests
- **Cryptography & Data:** `hashlib`, `json`, `math`, `random`
- **Interactive Development:** Jupyter Notebook, Remix IDE, VS Code

---

## Author

- **Author:** Youssef Fellah ([ind4x_](https://github.com/ind4x))
- **Institution:** Mundiapolis University, Engineering Cycle
