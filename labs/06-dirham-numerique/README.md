# Dirham Numérique ERC-20 dApp

Full-stack Ethereum application implementing a digital dirham (`eDH`) ERC-20 token
prototype. It pairs a Hardhat 3 workspace (`DirhamNumerique.sol`, Solidity
`^0.8.24`, OpenZeppelin Contracts `^5.6.1`, Hardhat Ignition, Viem) with a
React 19 + Vite 6 frontend connected to MetaMask through `ethers.js v6`.

## Workspace components

The project splits contract tooling, frontend UI, startup automation, and lab
documentation into separate folders.

- [`dirham_dapp/dirham-hardhat/`](./dirham_dapp/dirham-hardhat): Smart contract
  workspace containing
  [`contracts/DirhamNumerique.sol`](./dirham_dapp/dirham-hardhat/contracts/DirhamNumerique.sol),
  Ignition module
  [`ignition/modules/Dirham.ts`](./dirham_dapp/dirham-hardhat/ignition/modules/Dirham.ts),
  and 8 Viem integration tests in
  [`test/DirhamNumerique.ts`](./dirham_dapp/dirham-hardhat/test/DirhamNumerique.ts).
- [`dirham_dapp/dirham-react/`](./dirham_dapp/dirham-react): React 19 + Vite
  frontend with `src/App.jsx`, components under `src/components/`, contract
  and network config in `src/contrat/config.js`, wallet/token hook in
  `src/hooks/useDirham.js`, and helpers under `src/utils/` (`format.js`,
  `guichets.js`).
- [`start.sh`](./start.sh): Automated launcher that starts a local Hardhat node
  on port `8545` (chain ID `1337`), deploys `DirhamNumerique` through Ignition,
  and starts Vite.
- [`docs/TP_Dirham_Numerique.pdf`](./docs/TP_Dirham_Numerique.pdf): Lab
  assignment specification.

## Contract summary

`DirhamNumerique` inherits OpenZeppelin `ERC20` (`"Dirham numerique"`, symbol
`"eDH"`) and `Ownable`. The deployer acts as the bank (`owner()`).

| Item | Detail |
| :--- | :--- |
| Decimals | `2` (`1 eDH = 100` centimes) |
| Initial supply | `10,000 eDH` (`1_000_000` centimes), minted to the bank in the constructor |
| Exchange rate | `TAUX = 10` (`1 ETH = 10 eDH`) |
| `emettre(address client, uint256 montant)` | `onlyOwner` minting directly to a client account |
| `detruire(uint256 montant)` | Burns `eDH` from `msg.sender` |
| `acheter()` | `payable` purchase transferring `eDH` from `owner()` to `msg.sender` and emitting `Achat(client, prix, montant)` |
| `retirer()` | `onlyOwner` withdrawal of accumulated ETH using `.call` |

## Deployments

Ignition records deployments per chain ID, and the React app reads the matching
`deployed_addresses.json` and `journal.jsonl` files automatically.

| Network | Chain ID | Contract address |
| :--- | :--- | :--- |
| Local Hardhat | `1337` | Generated on deploy by Ignition |
| Sepolia | `11155111` | `0x6dC638f87eC76830e63830c8ee64Be2F84F03b3F` |

## Running locally

Ensure Node.js 20+, `npm`, and MetaMask are available before starting the local
stack.

### Prerequisites

- Node.js 20+ and `npm`
- MetaMask configured for local JSON-RPC (`http://127.0.0.1:8545`, chain ID
  `1337`) or Sepolia (chain ID `11155111`)

### Quick start (launcher script)

Install dependencies in both packages first:

```bash
(cd dirham_dapp/dirham-hardhat && npm install)
(cd dirham_dapp/dirham-react && npm install)
```

Run the launcher from this directory:

```bash
./start.sh
```

Press `Ctrl+C` to stop the Hardhat node.

### Manual startup

In Terminal 1, run the test suite and start the local chain:

```bash
cd dirham_dapp/dirham-hardhat
npx hardhat test
npx hardhat node --chain-id 1337
```

In Terminal 2, deploy the contract and start the frontend:

```bash
cd dirham_dapp/dirham-hardhat
npx hardhat ignition deploy ignition/modules/Dirham.ts --network localhost

cd ../dirham-react
npm run dev
```

### Connecting to Sepolia

To point the frontend at the recorded Sepolia deployment instead of the local
node, run the Sepolia dev script from `dirham_dapp/dirham-react`:

```bash
npm run dev:sepolia
```

To redeploy to Sepolia, set the `SEPOLIA_RPC_URL` and `SEPOLIA_PRIVATE_KEY`
Hardhat config variables (for example with `npx hardhat keystore set`) and run:

```bash
cd dirham_dapp/dirham-hardhat
npx hardhat ignition deploy ignition/modules/Dirham.ts --network sepolia
```
