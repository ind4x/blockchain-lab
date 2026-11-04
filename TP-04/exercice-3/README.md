# Exercice 03: Licences Logicielles Temporelles (Time-Bounded Licensing Engine)

This module implements a temporal software licensing system (`Licences`) on the Ethereum Virtual
Machine. The contract models digital subscription management where validity is verified against
Unix epoch timestamps (`block.timestamp`), active subscriptions can be renewed cumulatively without
losing unused days, and the software publisher (`editeur`) can safely withdraw accumulated licensing fees.

---

## Lab Structure

```text
exercice-3/
├── README.md                          # Technical specification and verification guide
└── Licence.sol                        # Solidity implementation of the temporal licensing contract
```

### File Responsibilities

- **`Licence.sol`**: Contains the `Licences` contract definition managing software publisher rights, license pricing, duration intervals, client expiration tracking, subscription purchases, renewals, and revenue withdrawal.

---

## Contract Anatomy & State Layout

### State Variables

| Variable | Type | Visibility | Description |
| :--- | :--- | :--- | :--- |
| `editeur` | `address` | `public` | Software publisher address initialized to `msg.sender` at deployment. Sole party authorized to withdraw licensing revenues. |
| `prix` | `uint256` | `public` | Fixed subscription price initialized to `1 ether` ($10^{18}$ wei). |
| `duree` | `uint256` | `public` | Default duration period initialized to `30 days` ($30 \times 86400 = 2,592,000$ seconds). |
| `recettes` | `uint256` | `public` | Cumulative gross revenue earned from purchases and renewals awaiting withdrawal. |
| `expiration` | `mapping(address => uint256)` | `public` | Maps each client address to their Unix epoch expiration timestamp. |

---

## Function Specifications & Execution Logic

### 1. `estActive(address client) public view returns (bool)`
- **Visibility:** `public view`
- **Purpose:** Verifies whether a given client currently possesses an active license:
  $$\text{isActive}(c) \iff \text{block.timestamp} < \text{expiration}[c]$$
- **Returns:** `true` if current block time is strictly earlier than expiration, `false` otherwise.

### 2. `acheter() public payable`
- **Visibility:** `public payable`
- **Preconditions:**
  - `msg.value == prix`: Requires exact payment of 1 ETH ("Prix: 1 ether exactement").
  - `!estActive(msg.sender)`: Client must not already have an active license ("Licence active renouveler").
- **State Effects:**
  - `recettes += msg.value`
  - Sets expiration timestamp:
    $$\text{expiration}[\text{msg.sender}] = \text{block.timestamp} + \text{duree}$$

### 3. `renouveler() public payable`
- **Visibility:** `public payable`
- **Preconditions:**
  - `msg.value == prix`: Requires exact payment of 1 ETH ("Prix: 1 ether exactement").
  - `estActive(msg.sender)`: Client must have an active license to renew ("Licence expiree acheter").
- **State Effects:**
  - `recettes += msg.value`
  - Extends existing validity cumulatively:
    $$\text{expiration}[\text{msg.sender}] = \text{expiration}[\text{msg.sender}] + \text{duree}$$
  - **Invariant:** Existing remaining days are preserved; no time is lost by renewing early.

### 4. `retirer() public`
- **Visibility:** `public`
- **Access Control:** Restricted to `editeur` ("Reserve a l'editeur").
- **Preconditions:**
  - `recettes > 0`: Reverts if balance is zero ("Aucune recette").
- **CEI Compliance:**
  - **Checks:** Validates caller identity and positive balance.
  - **Effects:** Clears internal accounting `recettes = 0` before making the transfer.
  - **Interactions:** Transfers funds to `editeur` via `.call{value: montant}("")`.
  - **Failure Conditions:** Reverts with "Retrait echoue" if transfer fails.

---

## Temporal Lifecycle & State Timeline

```text
                  t0 (Purchase)                          t1 (Renewal)                  t2 (Expiration)
                      │                                      │                                │
                      ▼                                      ▼                                ▼
Timeline: ────────────┼──────────────────────────────────────┼────────────────────────────────┼──────────►
                      │ ◄────────── duree (30d) ───────────► │ ◄───────── duree (30d) ──────► │
                      │                                      │                                │
Status:     [ INACTIVE ]                 [ ACTIVE ]                              [ ACTIVE ]     [ EXPIRED ]
Actions:    acheter() allowed           renouveler() allowed                    renouveler()   acheter()
            renouveler() reverts        acheter() reverts                       allowed        allowed
```

---

## Security & Architecture Analysis

1. **Strict State Segregation (Buy vs Renew):** By rejecting `acheter()` when active and rejecting `renouveler()` when expired, the contract prevents accidental double-purchases that would reset an active subscription to `block.timestamp + duree`, protecting users from losing paid time.
2. **Cumulative Expiration Stacking:** `expiration[client] += duree` ensures seamless extension. If a user with 10 days remaining renews, their new expiration will be 40 days from the current timestamp, exactly preserving the remaining 10 days.
3. **Checks-Effects-Interactions (CEI):** In `retirer()`, zeroing `recettes` before invoking `editeur.call{value: montant}("")` guarantees immunity to reentrancy exploits.

---

## Step-by-Step Simulation & Testing (Remix VM)

### Step 3.1: Deploy Licensing Contract
1. Select **Account 1 (Aymen - editeur)** (`0x5B38...`).
2. Compile `Licence.sol` with compiler `0.8.24`.
3. Click **Deploy**.
4. Check `prix`: returns `1000000000000000000` wei (1 ETH).
5. Check `duree`: returns `2592000` seconds (30 days).

### Step 3.2: Purchase Initial License
1. Switch to **Account 2 (Idriss)** (`0xAb84...`).
2. Set **Value** to `1 Ether`.
3. Call `acheter()`.
4. Clear **Value** to `0`. Call `estActive(0xAb84...)`: returns `true`.
5. Call `expiration(0xAb84...)`: returns the Unix epoch timestamp ($t_{\text{deploy}} + 2,592,000$).

### Step 3.3: Attempt Duplicate Purchase While Active
1. With Account 2 selected, set **Value** to `1 Ether`.
2. Call `acheter()`.
3. **Result:** Reverts with error: `Licence active renouveler`.

### Step 3.4: Renew Active License
1. With Account 2 selected, set **Value** to `1 Ether`.
2. Call `renouveler()`.
3. Clear **Value** to `0`.
4. Read `expiration(0xAb84...)`: the timestamp has increased by exactly `2592000` seconds (60 days total from initial purchase).

### Step 3.5: Publisher Revenue Withdrawal
1. Switch to **Account 1 (Aymen)**.
2. Read `recettes`: returns `2000000000000000000` wei (2 ETH).
3. Call `retirer()`.
4. Check `recettes`: now `0`. Verify Account 1 balance received 2 ETH.

### Step 3.6: Fast-Forward Expiration Simulation
To observe expiration without waiting 30 days:
1. In `Licence.sol`, temporarily set `uint256 public duree = 2 minutes;`.
2. Deploy a new instance.
3. As Account 2, call `acheter()` with 1 ETH.
4. Immediately test `estActive`: returns `true`.
5. Wait 2 minutes in Remix VM.
6. Call `estActive`: returns `false`.
7. Attempt calling `renouveler()`: reverts with `Licence expiree acheter`.

---

## Technology Stack

- **Smart Contract Language:** Solidity (`^0.8.24`)
- **Execution Target:** Ethereum Virtual Machine (EVM)
- **Development Tooling:** Remix IDE, Remix VM (Cancun)

---

## Author

- **Author:** Youssef Fellah ([ind4x_](https://github.com/ind4x))
- **Institution:** Mundiapolis University, Engineering Cycle
