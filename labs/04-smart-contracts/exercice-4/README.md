# Exercice 04: Financement Participatif sous Condition Suspensive (All-or-Nothing Crowdfunding Escrow)

This module implements a decentralized, conditional crowdfunding escrow contract (`Financement`)
on the Ethereum Virtual Machine. Built on the all-or-nothing (Kickstarter) model, the contract
safeguards both project creators and contributors: capital is locked during a defined funding window,
and depending on whether the cumulative capital reaches the financial threshold upon maturity,
the contract deterministically releases total proceeds to the project creator or unlocks full refunds
for every contributor via an isolated pull-payment mechanism.

---

## Lab Structure

```text
exercice-4/
├── README.md                          # Technical specification and verification guide
└── Financement.sol                    # Solidity implementation of the crowdfunding escrow
```

### File Responsibilities

- **`Financement.sol`**: Contains the full contract definition including campaign parameters (`porteur`, `objectif`, `echeance`), live accounting variables (`collecte`, `retire`, `contributions`), and public interfaces for contributing, creator withdrawal, and contributor refund claims.

---

## Contract Anatomy & State Layout

### State Variables

| Variable | Type | Visibility | Description |
| :--- | :--- | :--- | :--- |
| `porteur` | `address` | `public` | Campaign creator and beneficiary address set to `msg.sender` at deployment. Sole party authorized to claim successful proceeds. |
| `objectif` | `uint256` | `public` | Funding target expressed in **wei**, initialized as `objectifEnEther * 1 ether`. |
| `echeance` | `uint256` | `public` | Strict Unix epoch deadline timestamp marking the end of the contribution window. |
| `collecte` | `uint256` | `public` | Total cumulative Ether deposited by all contributors. |
| `retire` | `bool` | `public` | Boolean latch ensuring campaign proceeds can only be withdrawn once by the creator. |
| `contributions` | `mapping(address => uint256)` | `public` | Ledger recording the exact deposit made by each individual contributor. |

---

## Function Specifications & Execution Logic

### 1. `constructor(uint256 objectifEnEther, uint256 dureeEnMinutes)`
- **Parameters:**
  - `objectifEnEther`: Financial goal in whole Ether.
  - `dureeEnMinutes`: Duration of the funding window in minutes.
- **Initialization:**
  - `porteur = msg.sender;`
  - `objectif = objectifEnEther * 1 ether;`
  - `echeance = block.timestamp + (dureeEnMinutes * 1 minutes);`

### 2. `contribuer() public payable`
- **Visibility:** `public payable`
- **Preconditions:**
  - `block.timestamp < echeance`: Must be executed before the deadline ("Campagne terminee").
  - `msg.value > 0`: Non-zero contribution required ("Contribution nulle").
- **State Effects:**
  - Increments `contributions[msg.sender]` by `msg.value`.
  - Increments global total `collecte` by `msg.value`.

### 3. `retirer() public`
- **Visibility:** `public`
- **Access Control:** Restricted to `porteur` ("Reserve au porteur").
- **Preconditions:**
  - `block.timestamp >= echeance`: Cannot withdraw while campaign is ongoing ("Campagne en cours").
  - `collecte >= objectif`: Goal must be met or exceeded ("Objectif non atteint").
  - `!retire`: Funds cannot be withdrawn multiple times ("Deja retire").
- **CEI Compliance:**
  - **Effects:** Latches `retire = true` before dispatching funds.
  - **Interactions:** Transfers `address(this).balance` to `porteur` via `.call{value: balance}("")`.
  - **Failure Conditions:** Reverts with "Echec de l'envoi" if transfer fails.

### 4. `rembourser() public`
- **Visibility:** `public` (Pull payment model)
- **Preconditions:**
  - `block.timestamp >= echeance`: Cannot claim refund before the campaign concludes ("Campagne en cours").
  - `collecte < objectif`: Goal must have failed ("Objectif atteint").
  - `contributions[msg.sender] > 0`: Caller must have an active balance ("Rien a rembourser").
- **CEI Compliance:**
  - **Effects:** Reads `montant = contributions[msg.sender]` and sets `contributions[msg.sender] = 0` **before** dispatching the transfer.
  - **Interactions:** Returns `montant` to `msg.sender` via `.call{value: montant}("")`.
  - **Failure Conditions:** Reverts with "Remboursement echoue" if transfer fails.

---

## Escrow State Machine & Dual Branching

```text
                        +----------------------------+
                        |     CONTRIBUTION PHASE     |
                        |  t < echeance              |
                        |  contribuer() active       |
                        +----------------------------+
                                      │
                                      ▼  t >= echeance
                        +----------------------------+
                        |      EVALUATE TARGET       |
                        +----------------------------+
                               /              \
         collecte >= objectif /                \ collecte < objectif
                             ▼                  ▼
              +----------------------+  +----------------------+
              |   SUCCESS TERMINAL   |  |   FAILURE TERMINAL   |
              |                      |  |                      |
              | porteur calls:       |  | contributors call:   |
              | retirer()            |  | rembourser()         |
              | -> receives total    |  | -> 100% refund       |
              +----------------------+  +----------------------+
```

---

## Security & Game-Theoretic Guarantees

1. **Elimination of Counterparty Risk:** Neither the project creator nor contributors can unilaterally breach the agreement. If the goal is not met, the creator cannot touch the funds. If the goal is met, contributors cannot recall their pledges.
2. **Pull-Payment Refund Pattern:** Instead of a single function looping over all contributors (push pattern), each backer claims their own refund individually. This prevents:
   - Denial of Service (DoS) attacks where a malicious backer's contract always reverts on receipt of Ether.
   - Out-of-gas failures caused by unbounded dynamic arrays exceeding EVM block gas limits.
3. **Checks-Effects-Interactions (CEI):** In `rembourser()`, `contributions[msg.sender] = 0` occurs prior to the low-level call. Any attempt by a malicious contract backer to reenter `rembourser()` will find their recorded contribution at `0` and revert with `"Rien a rembourser"`.

---

## Step-by-Step Simulation & Testing (Remix VM)

### Scenario A: Successful Campaign (Goal Achieved)

#### Step 4.1: Deploy Campaign
1. Select **Account 1 (Ayoub - porteur)** (`0x5B38...`).
2. Set constructor parameters: `objectifEnEther = 5` (5 ETH), `dureeEnMinutes = 1` (1 minute).
3. Click **Deploy**. Check `echeance`: returns the exact Unix epoch deadline.

#### Step 4.2: Funding Contributions
1. Switch to **Account 2 (Meryem)** (`0xAb84...`).
2. Set **Value** to `3 Ether`. Call `contribuer()`.
3. Switch to **Account 3 (Youssef)** (`0x4B20...`).
4. Set **Value** to `2 Ether`. Call `contribuer()`.
5. Clear **Value** to `0`. Call `collecte`: returns `5000000000000000000` wei (5 ETH).

#### Step 4.3: Premature Withdrawal Rejection
1. Switch back to **Account 1 (Ayoub)**.
2. Call `retirer()` immediately (before the 1 minute expires).
3. **Result:** Reverts with error: `Campagne en cours`.

#### Step 4.4: Mature Payout Execution
1. Wait for 1 minute (or advance the block timestamp in Remix VM).
2. As Account 1, call `retirer()`.
3. Check `retire`: returns `true`.
4. Verify Account 1 balance has received the 5 ETH pool.

---

### Scenario B: Failed Campaign & Refund Execution

#### Step 4.5: Deploy Second Campaign
1. Deploy a new instance of `Financement` with `objectifEnEther = 5` and `dureeEnMinutes = 1` from Account 1.
2. Switch to **Account 2 (Meryem)**. Set **Value** to `2 Ether`. Call `contribuer()`.
3. Wait 1 minute for the deadline to expire. Total collected is only 2 ETH (Goal of 5 ETH missed).

#### Step 4.6: Rejection of Creator Claim
1. Switch to **Account 1 (Ayoub)**. Call `retirer()`.
2. **Result:** Reverts with error: `Objectif non atteint`.

#### Step 4.7: Contributor Refund Claim
1. Switch to **Account 2 (Meryem)**.
2. Call `rembourser()`.
3. Verify that `contributions(0xAb84...)` is now `0`.
4. Verify that Account 2 received back the 2 ETH deposit.
5. Attempt calling `rembourser()` a second time: reverts with `Rien a rembourser`.

---

## Technology Stack

- **Smart Contract Language:** Solidity (`^0.8.24`)
- **Execution Target:** Ethereum Virtual Machine (EVM)
- **Development Tooling:** Remix IDE, Remix VM (Cancun)

---

## Author

- **Author:** Youssef Fellah ([ind4x_](https://github.com/ind4x))
- **Institution:** Mundiapolis University, Engineering Cycle
