# Exercice 01: Distributeur de Café (Vending Machine Smart Contract)

This module implements an automated beverage distribution service (`Distributeur`) deployed
on the Ethereum Virtual Machine. The contract models a decentralized vending terminal where
the operator controls pricing, buyers purchase items using native Ether with automated change
reimbursement, and unauthorized administrative alterations are cryptographically rejected.

---

## Lab Structure

```text
exercice-1/
├── README.md                          # Technical specification and verification guide
└── Distributeur.sol                   # Solidity implementation of the vending state machine
```

### File Responsibilities

- **`Distributeur.sol`**: Contains the full contract definition including state storage for operator address (`gerant`), coffee unit price (`prix`), aggregate sales count (`ventes`), and external interfaces for purchasing, pricing, and revenue extraction.

---

## Contract Anatomy & State Layout

### State Variables

| Variable | Type | Visibility | Description |
| :--- | :--- | :--- | :--- |
| `gerant` | `address` | `public` | Contract administrator set at deployment to `msg.sender`. Holds exclusive rights to configure price and withdraw funds. |
| `prix` | `uint256` | `private` | Current unit price of one cup of coffee expressed in **wei**. Private to prevent raw unverified mutations; exposed via `getPrix()`. |
| `ventes` | `uint256` | `private` | Cumulative counter recording the number of successfully completed beverage sales. Exposed via `getRecettes()`. |

---

## Function Specifications & Execution Logic

### 1. `setPrix(uint newPrix)`
- **Visibility:** `public`
- **Access Control:** Restricted to `gerant` via `require(msg.sender == gerant, "Gerant seulement")`.
- **Purpose:** Updates the coffee price `prix` to `newPrix` (in wei).
- **Failure Conditions:** Reverts if invoked by any address other than `gerant`.

### 2. `getPrix() external view returns (uint)`
- **Visibility:** `public view`
- **Purpose:** Returns the current unit price `prix` in wei without consuming gas on external calls.

### 3. `acheter() external payable`
- **Visibility:** `external payable`
- **Preconditions:**
  - `prix > 0`: The manager must have initialized a valid price ("Prix non defini").
  - `msg.value >= prix`: The buyer must supply at least the required coffee price ("Montant insuffisant").
- **State Effects:**
  - Increments `ventes` by 1.
- **Overpayment Handling:**
  - If `msg.value > prix`, the excess amount $\Delta = \text{msg.value} - \text{prix}$ is calculated.
  - The excess is immediately refunded to the buyer using `msg.sender.call{value: reste}("")`.
  - Reverts with "Remboursement echoue" if the refund call fails.

### 4. `getRecettes() public view returns (uint)`
- **Visibility:** `public view`
- **Purpose:** Computes the theoretical aggregate gross revenue:
  $$\text{Recettes} = \text{ventes} \times \text{prix}$$

### 5. `retirer() external payable`
- **Visibility:** `external payable`
- **Access Control:** Restricted to `gerant` via `require(msg.sender == gerant, "gerant seulement")`.
- **Interactions:**
  - Queries `address(this).balance` for all accumulated contract funds.
  - Transfers the entire balance to `gerant` using low-level `.call{value: balance}("")`.
- **Failure Conditions:** Reverts with "Transfer annule" if the native transfer fails.

---

## Architecture & Execution Workflow

```text
       +-------------------------------------------------------------+
       |                     Distributeur.sol                        |
       |  - gerant: 0x5B38... (Account 1)                            |
       |  - prix: 1 ether (1e18 wei)                                 |
       |  - ventes: N                                                |
       +-------------------------------------------------------------+
                 ▲                                  ▲
  setPrix /      │                                  │ acheter{value: 1.5 ETH}
  retirer        │                                  │
                 │                                  │
  [ Account 1: Ayoub (gerant) ]          [ Account 2: Meryem (buyer) ]
  - Deploys contract                     - Sends 1.5 ETH
  - Sets price = 1 ETH                   - Receives 1 coffee (ventes++)
  - Withdraws accumulated balance        - Contract refunds 0.5 ETH excess
```

---

## Security & Design Considerations

1. **Explicit Role-Based Access Control:** Critical administrative endpoints (`setPrix`, `retirer`) validate `msg.sender == gerant`. Any caller failing this requirement has their transaction reverted before any state mutation or gas-heavy computations take place.
2. **Safe Overpayment Protection:** The contract does not lock excess Ether inadvertently transmitted by buyers. By computing $\Delta = \text{msg.value} - \text{prix}$ and returning $\Delta$ via low-level call, user funds are safeguarded against accidental loss.
3. **Low-Level Call Transfer Pattern:** Funds are transferred to the manager and refunded to buyers using `.call{value: ...}("")` rather than `.transfer()`, preventing out-of-gas exceptions if the recipient is a contract wallet.

---

## Step-by-Step Simulation & Testing (Remix VM)

### Step 1.1: Deploy the Contract and Define Price
1. Select **Account 1 (Ayoub)** (`0x5B38...`) in Remix IDE.
2. Compile `Distributeur.sol` with compiler version `0.8.20`.
3. Click **Deploy**. Verify that `gerant` matches Account 1.
4. Call `setPrix` with input `1000000000000000000` (1 ETH in wei).
5. Call `getPrix`: returns `1000000000000000000`.

### Step 1.2: Purchase Coffee as Customer
1. Switch to **Account 2 (Meryem)** (`0xAb84...`).
2. Set the transaction **Value** field to `1 Ether`.
3. Execute `acheter()`.
4. Clear the **Value** field back to `0`.
5. Call `getRecettes()`: returns `1000000000000000000`.
6. Verify Account 2's balance has decreased by ~1 ETH (plus transaction gas).

### Step 1.3: Unauthorized Access Attempt
1. Switch to **Account 3 (Youssef)** (`0x4B20...`).
2. Attempt calling `setPrix(0)`.
3. **Result:** The transaction immediately reverts. The Remix console displays:
   ```text
   transact to Distributeur.setPrix errored: VM error: revert.
   revert: Gerant seulement
   ```

### Step 1.4: Manager Revenue Withdrawal
1. Switch back to **Account 1 (Ayoub)**.
2. Execute `retirer()`.
3. Verify that `address(this).balance` is now `0`.
4. Verify that Account 1 has received the accumulated 1 ETH minus minimal execution gas costs.

---

## Technology Stack

- **Smart Contract Language:** Solidity (`^0.8.20`)
- **Execution Target:** Ethereum Virtual Machine (EVM)
- **Development Tooling:** Remix IDE, Remix VM (Cancun)

---

## Author

- **Author:** Youssef Fellah ([ind4x_](https://github.com/ind4x))
- **Institution:** Mundiapolis University, Engineering Cycle
