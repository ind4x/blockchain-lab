#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
HARDHAT_DIR="$SCRIPT_DIR/dirham_dapp/dirham-hardhat"
REACT_DIR="$SCRIPT_DIR/dirham_dapp/dirham-react"
NODE_PID=""

cleanup() {
  if [ -n "$NODE_PID" ] && kill -0 "$NODE_PID" 2>/dev/null; then
    echo ""
    echo "Arrêt du nœud Hardhat (PID $NODE_PID)..."
    kill "$NODE_PID" 2>/dev/null || true
    wait "$NODE_PID" 2>/dev/null || true
  fi
}

trap cleanup INT TERM EXIT

echo "[1/3] Démarrage du nœud Hardhat local (chain-id 1337)..."
cd "$HARDHAT_DIR"
npx hardhat node --chain-id 1337 &
NODE_PID=$!

# Attendre que le nœud réponde en JSON-RPC sur le port 8545
echo "Attente du nœud sur http://127.0.0.1:8545..."
for _ in $(seq 1 30); do
  if curl -s -X POST -H "Content-Type: application/json" \
    --data '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' \
    http://127.0.0.1:8545 >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

echo "[2/3] Déploiement de DirhamNumerique via Hardhat Ignition..."
rm -rf "$HARDHAT_DIR/ignition/deployments/chain-1337"
echo y | npx hardhat ignition deploy ignition/modules/Dirham.ts --network localhost

echo "[3/3] Démarrage du serveur React (Vite)..."
cd "$REACT_DIR"
npm run dev
