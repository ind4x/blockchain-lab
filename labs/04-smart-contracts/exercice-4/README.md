# Exercice 4: All-or-Nothing Crowdfunding Escrow (`Financement`)

Solidity (`^0.8.24`) smart contract in [`Financement.sol`](./Financement.sol) implementing a deadline-gated, all-or-nothing crowdfunding escrow. Funds remain locked until `echeance`: if `collecte >= objectif`, the creator (`porteur`) withdraws the pool; otherwise, contributors reclaim their deposits individually via a pull-payment refund.

## State Variables

| Variable | Type | Visibility | Role |
| :--- | :--- | :--- | :--- |
| `porteur` | `address` | `public` | Campaign creator (`msg.sender` at deployment). |
| `objectif` | `uint256` | `public` | Funding goal in wei (`objectifEnEther * 1 ether`). |
| `echeance` | `uint256` | `public` | Deadline timestamp (`block.timestamp + dureeEnMinutes * 1 minutes`). |
| `collecte` | `uint256` | `public` | Total wei contributed across all backers. |
| `retire` | `bool` | `public` | Prevents duplicate creator withdrawals. |
| `contributions` | `mapping(address => uint256)` | `public` | Wei pledged per contributor address. |

## Interface and Lifecycle

- `constructor(uint256 objectifEnEther, uint256 dureeEnMinutes)`: Initializes `objectif` and `echeance`.
- `contribuer()` (`public payable`): Open while `block.timestamp < echeance` (`"Campagne terminee"`) with `msg.value > 0` (`"Contribution nulle"`). Updates `contributions[msg.sender]` and `collecte`.
- `retirer()`: Restricted to `porteur` (`"Reserve au porteur"`). Requires `block.timestamp >= echeance` (`"Campagne en cours"`), `collecte >= objectif` (`"Objectif non atteint"`), and `!retire` (`"Deja retire"`). Sets `retire = true` before transferring `address(this).balance` via `.call`.
- `rembourser()`: Pull-based refund open when `block.timestamp >= echeance` and `collecte < objectif` (`"Objectif atteint"`), requiring `contributions[msg.sender] > 0` (`"Rien a rembourser"`). Zeroes `contributions[msg.sender]` before sending `montant` via `.call`.

## Remix VM Walkthrough

Compile [`Financement.sol`](./Financement.sol) with Solidity `0.8.24` on Remix VM (Cancun):

### Scenario A: Goal Met

1. Deploy from **Account 1 (`porteur`)** with `objectifEnEther = 5`, `dureeEnMinutes = 1`.
2. Contribute `3 Ether` from **Account 2** and `2 Ether` from **Account 3** via `contribuer()`. Confirm `collecte == 5 ETH`.
3. Before 1 minute elapses, calling `retirer()` from Account 1 reverts with `Campagne en cours`.
4. After 1 minute, Account 1 calls `retirer()`, receives 5 ETH, and `retire` becomes `true`.

### Scenario B: Goal Missed

1. Deploy a new instance with `objectifEnEther = 5`, `dureeEnMinutes = 1`.
2. Contribute `2 Ether` from **Account 2**, then wait 1 minute.
3. Account 1 calling `retirer()` reverts with `Objectif non atteint`.
4. Account 2 calls `rembourser()`, receives 2 ETH, and `contributions(Account 2)` drops to `0`. A second call reverts with `Rien a rembourser`.
