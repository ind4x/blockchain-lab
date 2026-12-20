# Exercice 2: Capped Crowdfunding Pool (`Cagnotte`)

Solidity (`^0.8.20`) smart contract in [`Cagnotte.sol`](./Cagnotte.sol) implementing a target-capped fundraising pool. Donations automatically cap at `objectif`, refund any surplus to the sender, close the pool once funded, and allow the treasurer (`tresorier`) to disburse the balance once to a beneficiary under the Checks-Effects-Interactions (CEI) pattern.

## State Variables

| Variable | Type | Visibility | Role |
| :--- | :--- | :--- | :--- |
| `tresorier` | `address` | `public immutable` | Deployer address authorized to trigger payout via `verser()`. |
| `objectif` | `uint256` | `public immutable` | Funding ceiling in wei (`objectifEnEther * 1 ether`). |
| `fermee` | `bool` | `public` | Latches to `true` once effective donations reach `objectif`. |
| `verse` | `bool` | `public` | Latches to `true` before payout to prevent double disbursement. |
| `dons` | `mapping(address => uint256)` | `public` | Effective wei donated by each address. |

## Interface and State Flow

`OPEN (fermee = false, verse = false)` -> `CLOSED (fermee = true, verse = false)` -> `DISBURSED (fermee = true, verse = true)`

- `constructor(uint256 objectifEnEther)`: Sets `tresorier = msg.sender` and `objectif = objectifEnEther * 1 ether`.
- `donner()` (`public payable`): Requires `!fermee`, `!verse`, and `msg.value > 0`. Credits effective contribution up to `objectif`, sets `fermee = true` if the goal is reached, and refunds any excess via `.call`.
- `completer()` (`public payable`): Requires `!fermee`, `!verse`, and `msg.value >= montantRestant`. Completes the remaining balance to `objectif`, sets `fermee = true`, and refunds any excess via `.call`.
- `verser(address payable beneficiaire)`: Restricted to `tresorier`; requires `fermee` and `!verse`. Sets `verse = true` before transferring `address(this).balance` via `.call`.
- `monDon() -> uint256`: Returns `dons[msg.sender]`.

## Remix VM Walkthrough

Compile [`Cagnotte.sol`](./Cagnotte.sol) with Solidity `0.8.20` on Remix VM (Cancun):

1. **Deploy (Account 1 — `tresorier`):** Deploy with `objectifEnEther = 10`. Verify `objectif == 10000000000000000000` and `fermee == false`.
2. **Initial donation (Account 2):** Call `donner()` with `6 Ether`. Confirm `dons[Account 2] == 6 ETH` and `fermee == false`.
3. **Complete with surplus (Account 3):** Call `completer()` with `7 Ether` (4 ETH needed). Confirm `fermee == true`, `dons[Account 3] == 4 ETH`, and 3 ETH refunded.
4. **Post-closure rejection (Account 2):** Calling `donner()` with `1 Ether` reverts with `Cagnotte fermee`.
5. **Disbursement (Account 1 -> Account 4):** Call `verser(Account 4)`. Confirm Account 4 gains 10 ETH, `verse == true`, and a second `verser()` call reverts with `Deja verse`.
