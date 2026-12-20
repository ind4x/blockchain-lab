# Proof of Work and SHA-256 Block Chaining

Python notebook implementation exploring SHA-256 hashing, block chaining, difficulty-based Proof of Work (PoW) mining, ledger verification, and tamper-cost analysis.

## Contents

- [`main.ipynb`](./main.ipynb): Interactive notebook covering SHA-256 hashing properties, block modeling, genesis block creation, chaining, mining across increasing difficulty targets, ledger validation, and historical tampering experiments.
- [`docs/TP01.pdf`](./docs/TP01.pdf): Lab assignment and exercise specifications.
- [`docs/rapport_01_blockchain.pdf`](./docs/rapport_01_blockchain.pdf): Lab report analyzing mining difficulty curves and hash-chain integrity.

## Protocol Mechanics

### Block Structure

Each block $B_i$ binds its payload to the previous block's digest:

$$\text{Block}(i) = \{ i, \text{timestamp}, \text{data}, \text{nonce}, H(B_{i-1}), H(B_i) \}$$

### Mining Target

Mining searches for a `nonce` $\in \mathbb{N}$ such that the hexadecimal SHA-256 hash of the block begins with $k$ leading zeros:

$$\text{Prefix}(H(B_i), k) = \underbrace{\text{"00...0"}}_{k \text{ times}}$$

Under uniform hash output, the expected number of hashes per block scales as $\mathbb{E}[\text{hashes}] = 16^k$.

### Chain Validation and Tampering

Validation checks two invariants across every block $B_i$:
1. Recomputing $H(B_i)$ matches the stored hash and satisfies the difficulty prefix.
2. $B_i.\text{previous\_hash} = B_{i-1}.\text{hash}$.

Modifying any historical block $B_j$ invalidates all subsequent links $m \ge j$, requiring sequential re-mining of $n - j + 1$ blocks.

## Running the Notebook

Requires Python 3 and Jupyter (uses standard library modules `hashlib`, `time`, and `json`):

```bash
jupyter notebook main.ipynb
```

Run the cells sequentially to reproduce the hashing tests, difficulty 1–5 mining benchmarks, chain verification, and tampering simulation.
