# Exercice 02: Cagnotte Participative Capped (Target-Bounded Crowdfunding Pot)

This module implements a target-bounded collective crowdfunding pool (`Cagnotte`) on the
Ethereum Virtual Machine. Designed for communal fundraising campaigns (such as equipping a computer
lab), the contract strictly enforces a maximum capital ceiling (`objectif`), terminates incoming
contributions upon reaching that ceiling, automatically computes and refunds surplus Ether, and
secures fund disbursement to a designated beneficiary using the Checks-Effects-Interactions (CEI) pattern.

---

## Lab Structure

```text
exercice-2/
├── README.md                          # Technical specification and verification guide
└── Cagnotte.sol                       # Solidity implementation of the bounded treasury pool
```

### File Responsibilities

- **`Cagnotte.sol`**: Contains the full contract definition including immutable parameter declarations (`tresorier`, `objectif`), contribution tracking (`dons`), state transition flags (`fermee`, `verse`), and interfaces for standard donations, capped completions, and beneficiary payouts.

---

## Contract Anatomy & State Layout

### State Variables

| Variable | Type | Visibility | Description |
| :--- | :--- | :--- | :--- |
| `tresorier` | `address` | `public immutable` | Address of the campaign administrator, initialized at deployment to `msg.sender`. Marked `immutable` to prevent modification and reduce gas costs. |
| `objectif` | `uint256` | `public immutable` | Funding goal in **wei**, initialized in constructor as `objectifEnEther * 1 ether`. Marked `immutable`. |
| `fermee` | `bool` | `public` | Boolean flag indicating whether the funding target has been fulfilled (`true`) or is still accepting donations (`false`). |
| `verse` | `bool` | `public` | Boolean latch preventing double disbursement of the treasury to the beneficiary. |
| `dons` | `mapping(address => uint256)` | `public` | Ledger mapping each donor's Ethereum address to their cumulative effective contribution in wei. |

---

## Function Specifications & Execution Logic

### 1. `constructor(uint256 objectifEnEther)`
- **Parameters:** `objectifEnEther` - Target amount expressed in whole Ether.
- **Initialization:**
  - `tresorier = msg.sender;`
  - `objectif = objectifEnEther * 1 ether;` (converts Ether to wei representation).

### 2. `donner() public payable`
- **Preconditions:**
  - `!fermee`: Campaign must still be open ("Cagnotte fermee").
  - `!verse`: Funds must not have already been paid out ("Deja verse").
  - `msg.value > 0`: Zero-value contributions are rejected ("Don nul").
- **State Effects & Accounting:**
  - Evaluates contract balance against `objectif`.
  - If incoming value pushes balance past `objectif`, the excess $\Delta = \text{address(this).balance} - \text{objectif}$ is deducted from effective donation:
    $$\text{donEffectif} = \text{msg.value} - \Delta$$
  - Records $\text{donEffectif}$ to `dons[msg.sender]`.
  - If effective total hits `objectif`, latches `fermee = true`.
- **Surplus Refund:**
  - If $\Delta > 0$, dispatches $\Delta$ back to `msg.sender` via `msg.sender.call{value: depassement}("")`.

### 3. `completer() public payable`
- **Preconditions:**
  - `!fermee` and `!verse`.
  - `msg.value >= montantRestant`: Caller must supply at least the remaining shortfall needed to reach `objectif` ("Montant insuffisant pour completer").
- **State Effects:**
  - Calculates $\text{montantRestant} = \text{objectif} - (\text{address(this).balance} - \text{msg.value})$.
  - Calculates $\Delta = \text{msg.value} - \text{montantRestant}$.
  - Credits `montantRestant` to `dons[msg.sender]`.
  - Latches `fermee = true`.
- **Surplus Refund:**
  - Returns $\Delta$ to donor via `.call{value: depassement}("")`.

### 4. `verser(address payable beneficiaire) public`
- **Access Control:** Restricted to `tresorier` ("Reserve au tresorier").
- **Preconditions:**
  - `fermee == true`: Goal must be achieved before release ("Objectif non atteint").
  - `!verse`: Can only be disbursed once ("Deja verse").
- **CEI Compliance:**
  - **Checks:** Validates caller, completion state, and unspent status.
  - **Effects:** Immediately latches `verse = true` **before** performing the external transfer.
  - **Interactions:** Dispatches `address(this).balance` to `beneficiaire` via `.call{value: solde}("")`.

### 5. `monDon() public view returns (uint256)`
- **Visibility:** `public view`
- **Purpose:** Convenience view returning `dons[msg.sender]`.

---

## State Transition Machine

```text
                    +--------------------+
                    |        OPEN        |
                    |  fermee: false     |
                    |  verse:  false     |
                    +--------------------+
                               │
               donner() /      │  balance == objectif
               completer()     │
                               ▼
                    +--------------------+
                    |       CLOSED       |
                    |  fermee: true      |
                    |  verse:  false     |
                    +--------------------+
                               │
               verser()        │  (tresorier only,
                               │   CEI: verse = true)
                               ▼
                    +--------------------+
                    |     DISBURSED      |
                    |  fermee: true      |
                    |  verse:  true      |
                    +--------------------+
```

---

## Security & Architectural Principles

1. **Checks-Effects-Interactions (CEI) Pattern:** In `verser()`, the state variable `verse = true` is updated strictly prior to the external invocation `beneficiaire.call{value: solde}("")`. This neutralizes reentrancy vulnerabilities.
2. **Surplus Reimbursement:** Unlike naive fundraising contracts that lock all transmitted value, `Cagnotte.sol` protects donors by capping the accepted deposit at the exact target and automatically returning excess funds.
3. **Immutable Parameters:** Setting `tresorier` and `objectif` as `immutable` reduces runtime SLOAD gas consumption to direct bytecode constants while guaranteeing immutability.

---

## Step-by-Step Simulation & Testing (Remix VM)

### Step 2.1: Deploy the Cagnotte
1. Select **Account 1 (Timan - tresorier)** (`0x5B38...`).
2. Compile `Cagnotte.sol` with compiler `0.8.20`.
3. In Deploy inputs, set `objectifEnEther = 10` (Target: 10 ETH). Click **Deploy**.
4. Read `objectif`: returns `10000000000000000000` (10 ETH in wei).
5. Read `fermee`: returns `false`.

### Step 2.2: Initial Contribution (6 ETH)
1. Switch to **Account 2 (Meryem)** (`0xAb84...`).
2. Set **Value** to `6 Ether`.
3. Call `donner()`.
4. Clear **Value** to `0`. Call `dons` with Account 2 address: returns `6000000000000000000` wei.
5. Verify `fermee` is still `false`.

### Step 2.3: Completing Contribution with Surplus (7 ETH Sent, 3 ETH Target, 4 ETH Refunded)
1. Switch to **Account 3 (Youssef)** (`0x4B20...`).
2. The pot needs 4 ETH to reach 10 ETH. Youssef sends **Value** = `7 Ether` via `completer()`.
3. Check `fermee`: now returns `true`.
4. Check `dons[Account 3]`: returns exactly `4000000000000000000` wei (4 ETH).
5. Check Account 3's balance: only 4 ETH was consumed; the 3 ETH excess was refunded.

### Step 2.4: Attempt Contribution After Closure
1. Switch back to **Account 2 (Meryem)**.
2. Set **Value** to `1 Ether` and call `donner()`.
3. **Result:** Reverts with error: `Cagnotte fermee`.

### Step 2.5: Treasury Disbursement to Beneficiary
1. Select **Account 4 (Moussa - beneficiaire)** (`0x7873...`). Record balance (100.0 ETH).
2. Switch to **Account 1 (Timan - tresorier)**.
3. Call `verser(0x7873...)`.
4. Verify Account 4's balance is now `110.0 ETH`.
5. Verify `verse` is now `true`.

### Step 2.6: Prevent Double Disbursement
1. As Account 1, attempt calling `verser(0x7873...)` again.
2. **Result:** Reverts with error: `Deja verse`.

---

## Technology Stack

- **Smart Contract Language:** Solidity (`^0.8.20`)
- **Execution Target:** Ethereum Virtual Machine (EVM)
- **Development Tooling:** Remix IDE, Remix VM (Cancun)

---

## Author

- **Author:** Youssef Fellah ([ind4x_](https://github.com/ind4x))
- **Institution:** Mundiapolis University, Engineering Cycle
