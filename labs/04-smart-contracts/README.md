# TP 04: Smart Contract Engineering with Solidity & EVM State Machines

This laboratory explores the design, formal state transitions, and security primitives
of decentralized applications deployed on the Ethereum Virtual Machine (EVM). Through
four progressively complex smart contracts written in Solidity (`^0.8.20` and `^0.8.24`),
this laboratory addresses access control, bounded treasury pools, time-locked licensing,
and conditional crowdfunding escrow architectures.

---

## Lab Structure

```text
04-smart-contracts/
├── README.md                          # Root laboratory documentation and EVM architectural specification
├── docs/
│   ├── TP05_SmartContract.pdf         # Course syllabus and official laboratory requirements
│   └── rapport_04_blockchain.pdf      # Detailed analytical report and experimental synthesis
├── exercice-1/
│   ├── README.md                      # Technical documentation: Coffee Vending Machine contract
│   └── Distributeur.sol               # Access-controlled state machine with overpayment refund logic
├── exercice-2/
│   ├── README.md                      # Technical documentation: Capped Crowdfunding Pot contract
│   └── Cagnotte.sol                   # Bounded treasury pool with excess refund and CEI payout pattern
├── exercice-3/
│   ├── README.md                      # Technical documentation: Temporal Software Licensing contract
│   └── Licence.sol                    # Subscription engine managing block.timestamp-based validity windows
└── exercice-4/
    ├── README.md                      # Technical documentation: All-or-Nothing Crowdfunding Escrow
    └── Financement.sol                # Two-phase escrow with conditional creator release and contributor refunds
```

### File & Contract Responsibilities

- **`docs/TP05_SmartContract.pdf`**: Course specification defining requirements, state transitions, and contract scenarios.
- **`docs/rapport_04_blockchain.pdf`**: Formal engineering report synthesizing EVM architecture, testing methodology, and security evaluations.
- **`exercice-1/Distributeur.sol`**: Implements a beverage dispensing state machine. Models role-restricted administrative price adjustment (`gerant`), buyer transaction handling with dynamic overpayment calculation, and manager revenue withdrawal.
- **`exercice-2/Cagnotte.sol`**: Implements a target-bounded collective savings pool. Enforces strict upper capital limits, automatically calculates and returns surplus contributions to the donor, and executes safe treasury disbursement using the Checks-Effects-Interactions (CEI) pattern.
- **`exercice-3/Licence.sol`**: Implements a time-dependent software subscription engine. Uses EVM block timestamps to evaluate active versus expired entitlement, enables cumulative validity extensions on renewal, and separates license acquisition from re-activation.
- **`exercice-4/Financement.sol`**: Implements an all-or-nothing crowdfunding escrow contract with a strict block-based deadline. If the funding threshold is met upon maturity, funds are released to the project creator; if unmet, contributors claim a full refund via an isolated pull-payment pattern.

---

## Architectural Overview & Smart Contract Catalog

| Exercise | Contract | Compiler Version | Primary Design Pattern | Key Invariant / Guarantee | Security Mechanism |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **[Exercice 1](./exercice-1)** | `Distributeur` | `^0.8.20` | Access-Controlled Vending | $P > 0$, $\Delta = V_{\text{sent}} - P \ge 0$ | Role validation (`msg.sender == gerant`), exact change return |
| **[Exercice 2](./exercice-2)** | `Cagnotte` | `^0.8.20` | Capped Treasury Pool | $\sum \text{Balance} \le \text{Objectif}$ | Surplus deduction, CEI pattern, single disbursement latch |
| **[Exercice 3](./exercice-3)** | `Licences` | `^0.8.24` | Epoched Subscription Engine | $t_{\text{active}} \iff t < \text{expiration}$ | Cumulative epoch arithmetic, distinct purchase/renewal states |
| **[Exercice 4](./exercice-4)** | `Financement` | `^0.8.24` | All-or-Nothing Escrow | Goal met $\to$ creator claim; Goal unmet $\to$ refunds | Pull-payment refunds, CEI state zeroing, immutable time gates |

---

## Core EVM Design & Security Patterns

### 1. Checks-Effects-Interactions (CEI) Pattern

To prevent reentrancy attacks where an external contract hijacks execution flow via its `receive()` or `fallback()` function, state updates must precede any external asset transfer.

```text
[Incoming Transaction]
         │
         ▼
 1. CHECKS          Verify permissions, balance sufficiency, state invariants
         │          (require statements)
         ▼
 2. EFFECTS         Mutate contract internal state
         │          (e.g., zero balances, flip boolean latches)
         ▼
 3. INTERACTIONS    Dispatch external Ether transfers
                    (.call{value: amount}(""))
```

This pattern is strictly enforced across `Cagnotte.sol` (disbursement to beneficiary), `Licence.sol` (editor withdrawal), and `Financement.sol` (contributor refund claim).

### 2. Low-Level Call vs Deprecated Transfer

Modern Solidity best practices deprecate `.transfer()` and `.send()` due to their fixed 2,300 gas stipend, which breaks whenever the receiving account is a smart contract with non-trivial fallback logic (e.g., multi-signature wallets, proxy contracts, or account abstraction ERC-4337 wallets).

All contracts in this laboratory standardize on the low-level `.call` construct:

```solidity
(bool success, ) = recipient.call{value: amount}("");
require(success, "Transfer failed");
```

Reentrancy exposure introduced by forwarding all available gas is mitigated by combining this construct with strict CEI ordering and re-entrancy protection.

### 3. Pull Over Push Payment Architecture

In `Financement.sol`, rather than iterating over a dynamic array of contributors to return funds automatically when a campaign expires (a push architecture vulnerable to out-of-gas DoS or intentional revert attacks), each contributor individually triggers their own refund via `rembourser()` (a pull architecture). This isolates execution costs and eliminates systemic failure risks.

### 4. Arithmetic & Timestamp Safety

- **Solidity 0.8+ Built-in Overflow Checks:** All mathematical operations (`+`, `-`, `*`) automatically revert on integer underflow or overflow, removing the need for legacy `SafeMath` libraries.
- **EVM Timestamp Manipulation:** Time calculations rely on `block.timestamp`. While miners/validators hold minor influence over block timestamps within a bounded drift window (roughly 15 seconds), coarse-grained timeframes (such as 30 days or multi-minute campaign durations) remain secure against manipulation.

---

## Execution & Deployment Instructions

All smart contracts are designed to run within the **Remix IDE** environment utilizing the **Remix VM (Cancun or Shanghai)** simulated blockchain.

### 1. Environment Setup

1. Open [Remix Ethereum IDE](https://remix.ethereum.org).
2. Create an isolated workspace (e.g., `TP-04-Solidity`).
3. Import or recreate the contract hierarchy under corresponding exercise folders.
4. Set the Solidity Compiler version to match each file's pragma statement (`0.8.20` or `0.8.24`). Enable the EVM version **Cancun** or default.

### 2. Testing Profiles & Account Mappings

| Profile Name | Remix Account Role | Default Initial Balance | Purpose |
| :--- | :--- | :--- | :--- |
| **Account 1** | Owner / Deployer / Manager (`gerant`, `tresorier`, `editeur`, `porteur`) | 100 ETH | Administrative setup, parameter configuration, revenue collection |
| **Account 2** | Primary Participant (`Meryem`, `Idriss`) | 100 ETH | Purchases, standard contributions, subscription validation |
| **Account 3** | Secondary Participant (`Youssef`) | 100 ETH | Boundary testing, overpayments, unauthorized access attempts |
| **Account 4** | Third-Party Beneficiary (`Moussa`) | 100 ETH | Target recipient for external treasury disbursements |

Refer to the individual `README.md` files in each exercise directory for detailed, step-by-step transaction walkthroughs and assertion benchmarks.

---

## Technology Stack

- **Smart Contract Language:** Solidity (`^0.8.20`, `^0.8.24`)
- **Execution Target:** Ethereum Virtual Machine (EVM)
- **Development & Simulation Platform:** Remix IDE, Remix VM (Cancun)
- **Architecture Standards:** Checks-Effects-Interactions (CEI), Pull-Payment Pattern, Role-Based Access Control (RBAC)

---

## Author

- **Author:** Youssef Fellah ([ind4x_](https://github.com/ind4x))
- **Institution:** Mundiapolis University, Engineering Cycle
