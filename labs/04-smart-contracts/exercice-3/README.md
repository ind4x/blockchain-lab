# Exercice 3: Time-Bounded Software Licensing (`Licences`)

Solidity (`^0.8.24`) smart contract in [`Licence.sol`](./Licence.sol) managing time-limited software subscriptions using `block.timestamp`. Active licenses extend cumulatively on renewal without losing remaining time, and the publisher (`editeur`) withdraws accumulated revenue under the Checks-Effects-Interactions (CEI) pattern.

## State Variables

| Variable | Type | Visibility | Role |
| :--- | :--- | :--- | :--- |
| `editeur` | `address` | `public` | Deployer address authorized to withdraw fees. |
| `prix` | `uint256` | `public` | Fixed subscription fee (`1 ether`). |
| `duree` | `uint256` | `public` | License validity period (`30 days` = `2,592,000` seconds). |
| `recettes` | `uint256` | `public` | Accumulated revenue awaiting withdrawal. |
| `expiration` | `mapping(address => uint256)` | `public` | Unix expiration timestamp per client address. |

## Interface

- `estActive(address client) -> bool`: Returns `block.timestamp < expiration[client]`.
- `acheter()` (`public payable`): Requires `msg.value == prix` (`"Prix: 1 ether exactement"`) and `!estActive(msg.sender)` (`"Licence active renouveler"`). Adds `msg.value` to `recettes` and sets `expiration[msg.sender] = block.timestamp + duree`.
- `renouveler()` (`public payable`): Requires `msg.value == prix` and `estActive(msg.sender)` (`"Licence expiree acheter"`). Adds `msg.value` to `recettes` and extends `expiration[msg.sender] += duree`, preserving unused time.
- `retirer()`: Restricted to `editeur` (`"Reserve a l'editeur"`) with `recettes > 0` (`"Aucune recette"`). Resets `recettes = 0` before transferring `montant` via `.call` (`"Retrait echoue"` on failure).

## Remix VM Walkthrough

Compile [`Licence.sol`](./Licence.sol) with Solidity `0.8.24` on Remix VM (Cancun):

1. **Deploy (Account 1 — `editeur`):** Deploy and check `prix` (`1000000000000000000` wei) and `duree` (`2592000` s).
2. **Purchase (Account 2):** Call `acheter()` with `1 Ether`. Verify `estActive(Account 2) == true`.
3. **Duplicate purchase guard (Account 2):** Calling `acheter()` again with `1 Ether` reverts with `Licence active renouveler`.
4. **Cumulative renewal (Account 2):** Call `renouveler()` with `1 Ether`. Verify `expiration(Account 2)` advances by `2592000` seconds.
5. **Withdraw revenue (Account 1 — `editeur`):** Verify `recettes == 2 ETH`, call `retirer()`, and confirm `recettes == 0` while Account 1 receives 2 ETH.
6. **Expiration check (optional):** Temporarily change `duree` to `2 minutes`, redeploy, buy a license, wait 2 minutes, and verify `estActive` becomes `false` and `renouveler()` reverts with `Licence expiree acheter`.
