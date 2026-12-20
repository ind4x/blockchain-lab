# Proof of Stake Consensus and Slashing

Simulated Proof of Stake (PoS) consensus network built on a Flask HTTP node, covering validator staking, stake-weighted proposer selection, verifiable draws, compounding rewards, fraud detection, and slashing.

## Files

| Path | Role |
| :--- | :--- |
| [`Server.py`](./Server.py) | Flask server defining network state (`validateurs`, `chaine`), constants (`MISE_MINIMALE = 10`, `GRAINE = 2`), and REST endpoints (`/rejoindre`, `/validateurs`, `/chaine`, `/produire_bloc`, `/verifier`, `/falsifier`, `/sanctionner`). |
| [`run_server.py`](./run_server.py) | Server launcher injecting consensus implementations (proposer selection, rewards, verification, slashing) into `Server.py`. |
| [`main.py`](./main.py) | Headless end-to-end simulation running protocol rules R1–R7 and verification scenarios (starts the server automatically if not already running). |
| [`main.ipynb`](./main.ipynb) | Interactive walkthrough of the consensus rules with summary tables and convergence plots. |
| [`participants/`](./participants) | Four client notebooks (`Participant-1.ipynb` through `Participant-4.ipynb`) representing validator nodes Idriss (40 ETH), Nada (30 ETH), Ayoub (20 ETH), and Youssef (10 ETH). |
| [`docs/TP02_PoS_new.pdf`](./docs/TP02_PoS_new.pdf) | Assignment specification and protocol rules. |
| [`docs/rapport_02_blockchain.pdf`](./docs/rapport_02_blockchain.pdf) | Experimental report and analysis. |

## Consensus Rules (R1–R7)

- **R1 — Minimum Stake:** Validators must deposit $m_i \ge 10\text{ ETH}$ to join; lower stakes return HTTP 400.
- **R2 — Stake-Weighted Selection:** With total stake $M = \sum_j m_j$, each validator owns an interval $[S_{i-1}, S_i] \subseteq [0, M]$ proportional to $m_i$. A draw $T \in [0, M]$ elects $i^*$ where $S_{i^*-1} < T \le S_{i^*}$.
- **R3 — Single Proposer:** Each block is proposed by the single validator elected under R2.
- **R4 — Deterministic Verification:** Every block records the stake snapshot `mises` and draw `tirage`, allowing any node to replay `choisir_proposant(mises, tirage)`.
- **R5 — Compounding Rewards:** Producing a valid block increments the proposer's block count and compounds their stake: $m_i \leftarrow m_i \cdot (1 + \tau)$.
- **R6 — Fraud Detection:** Verification checks both deterministic proposer equality (`bloc["proposant"] == choisir_proposant(bloc["mises"], bloc["tirage"])`) and statistical deviation ($\frac{\text{Blocks}_i}{|\text{Chain}|} - \frac{m_i}{M} > 0.03$).
- **R7 — Slashing and Exclusion:** `/sanctionner` confiscates $\alpha = 0.5$ of a malicious validator's stake and sets `exclu = True`, barring them from future draws.

## Running the Simulation

Install Python dependencies (`flask` and `requests`):

```bash
pip install flask requests
```

### Headless Run

```bash
python3 main.py
```

### Interactive Run (Server + Notebooks)

Start the node in one terminal:

```bash
python3 run_server.py
```

Then open [`main.ipynb`](./main.ipynb) and the client notebooks under [`participants/`](./participants) in Jupyter:

```bash
jupyter notebook main.ipynb
```
