# Exercice 1: Coffee Vending Machine (`Distributeur`)

Solidity (`^0.8.20`) smart contract implementing a coffee vending machine in [`Distributeur.sol`](./Distributeur.sol). The deployer acts as the manager (`gerant`) who sets the unit price and withdraws revenue, while buyers pay in Ether and receive exact change on overpayment.

## State Variables

| Variable | Type | Visibility | Role |
| :--- | :--- | :--- | :--- |
| `gerant` | `address` | `public` | Set to `msg.sender` at deployment; sole caller allowed to update price or withdraw funds. |
| `prix` | `uint` | `private` | Unit price of one coffee in wei, exposed via `getPrix()`. |
| `ventes` | `uint` | `private` | Total number of coffees sold, used by `getRecettes()`. |

## Interface

- `setPrix(uint newPrix)`: Manager-only (`"Gerant seulement"`). Updates `prix` in wei.
- `getPrix() -> uint`: Returns the current unit price.
- `acheter()` (`external payable`): Requires `prix > 0` (`"Prix non defini"`) and `msg.value >= prix` (`"Montant insuffisant"`). Increments `ventes` and refunds `msg.value - prix` via `.call` if overpaid (`"Remboursement echoue"` on failure).
- `getRecettes() -> uint`: Returns `ventes * prix`.
- `retirer()` (`external payable`): Manager-only (`"gerant seulement"`). Transfers `address(this).balance` to `gerant` via `.call` (`"Transfer annule"` on failure).

## Remix VM Walkthrough

Compile [`Distributeur.sol`](./Distributeur.sol) with Solidity `0.8.20` on Remix VM (Cancun):

1. **Deploy and configure (Account 1 — `gerant`):** Deploy the contract, call `setPrix(1000000000000000000)` (1 ETH), and confirm `getPrix()` returns `1000000000000000000`.
2. **Purchase (Account 2 — buyer):** Send `1 Ether` (or more to test change refund) to `acheter()`. Reset Value to `0` and confirm `getRecettes()` returns `1000000000000000000`.
3. **Unauthorized access check (Account 3):** Call `setPrix(0)` and confirm it reverts with `Gerant seulement`.
4. **Withdraw revenue (Account 1 — `gerant`):** Call `retirer()` and verify the contract balance drops to `0` while Account 1 receives the 1 ETH.
