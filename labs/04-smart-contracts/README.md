# Smart Contract Engineering in Solidity

Four standalone Solidity contracts (`^0.8.20` and `^0.8.24`) exploring EVM state machines, role-based access control, overpayment handling, time-bounded subscriptions, and all-or-nothing escrow patterns.

## Exercises

| Exercise | Contract | Pragma | Focus |
| :--- | :--- | :--- | :--- |
| [Exercice 1](./exercice-1) | [`Distributeur.sol`](./exercice-1/Distributeur.sol) | `^0.8.20` | Coffee vending machine with manager-only pricing/withdrawal and automatic overpayment refund. |
| [Exercice 2](./exercice-2) | [`Cagnotte.sol`](./exercice-2/Cagnotte.sol) | `^0.8.20` | Capped crowdfunding pool with surplus refund, automatic closure at target, and single-payout latch. |
| [Exercice 3](./exercice-3) | [`Licence.sol`](./exercice-3/Licence.sol) | `^0.8.24` | `block.timestamp`-based software licensing (`Licences`) with distinct purchase/renewal paths and cumulative extensions. |
| [Exercice 4](./exercice-4) | [`Financement.sol`](./exercice-4/Financement.sol) | `^0.8.24` | Deadline-gated all-or-nothing crowdfunding escrow with creator payout on success and pull-based refunds on failure. |

Reference materials are in [`docs/TP05_SmartContract.pdf`](./docs/TP05_SmartContract.pdf) and [`docs/rapport_04_blockchain.pdf`](./docs/rapport_04_blockchain.pdf).

## Security Patterns Applied

- **Checks-Effects-Interactions (CEI):** State mutations (`verse = true`, `recettes = 0`, `retire = true`, `contributions[msg.sender] = 0`) happen before external Ether transfers to prevent reentrancy.
- **Low-level `.call` transfers:** All Ether payouts and refunds use `recipient.call{value: amount}("")` with return-value checks instead of `.transfer()` or `.send()`.
- **Pull-over-push refunds:** In [`Financement.sol`](./exercice-4/Financement.sol), contributors claim refunds individually via `rembourser()` rather than iterating over a donor array.
- **Solidity 0.8+ checked arithmetic:** Built-in overflow/underflow checks guard all balance and timestamp calculations.

## Running in Remix IDE

All four contracts are designed to be compiled and tested in [Remix IDE](https://remix.ethereum.org) using **Remix VM (Cancun)**:

1. Import the exercise folders into a Remix workspace.
2. Select compiler `0.8.20` (`exercice-1`, `exercice-2`) or `0.8.24` (`exercice-3`, `exercice-4`).
3. Use separate Remix accounts for the deployer/owner role, primary/secondary participants, and beneficiary.

See each exercise's `README.md` for state layouts, function details, and step-by-step test scenarios.
