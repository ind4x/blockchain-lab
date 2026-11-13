#!/usr/bin/env bash

# ==============================================================================
# Script de lancement automatique pour la soutenance / démonstration du TP 05
# dApp Cagnotte Décentralisée (Hardhat + React + Ethers.js)
# ==============================================================================

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HARDHAT_DIR="$ROOT_DIR/cagnotte-hardhat"
REACT_DIR="$ROOT_DIR/cagnotte-react"

RPC_PORT=8545
VITE_PORT=5173

# Nettoyage des processus enfants à l'arrêt du script (Ctrl+C)
cleanup() {
    echo ""
    echo "[!] Arrêt des services en cours..."
    if [[ -n "${HARDHAT_PID:-}" ]] && kill -0 "$HARDHAT_PID" 2>/dev/null; then
        kill "$HARDHAT_PID" 2>/dev/null || true
    fi
    if [[ -n "${VITE_PID:-}" ]] && kill -0 "$VITE_PID" 2>/dev/null; then
        kill "$VITE_PID" 2>/dev/null || true
    fi
    # Libération forcée des ports si nécessaire
    fuser -k "${RPC_PORT}/tcp" 2>/dev/null || true
    fuser -k "${VITE_PORT}/tcp" 2>/dev/null || true
    echo "[+] Tous les services ont été arrêtés proprement."
    exit 0
}

trap cleanup SIGINT SIGTERM EXIT

echo "================================================================="
echo "   Lancement automatique de la dApp Cagnotte (TP 05)"
echo "================================================================="

# 1. Vérification des ports et nettoyage préventif
echo "[1/4] Vérification des ports ${RPC_PORT} et ${VITE_PORT}..."
fuser -k "${RPC_PORT}/tcp" 2>/dev/null || true
fuser -k "${VITE_PORT}/tcp" 2>/dev/null || true

# 2. Démarrage du nœud local Hardhat
echo "[2/4] Démarrage du nœud local Hardhat (Chain ID 1337)..."
cd "$HARDHAT_DIR"
npx hardhat node --chain-id 1337 > /tmp/hardhat_node.log 2>&1 &
HARDHAT_PID=$!

# Attente de la disponibilité effective du nœud JSON-RPC
echo "      En attente du nœud RPC sur http://127.0.0.1:${RPC_PORT}..."
while ! curl -s -X POST -H "Content-Type: application/json" \
    --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
    "http://127.0.0.1:${RPC_PORT}" >/dev/null 2>&1; do
    sleep 0.5
done
echo "      [OK] Nœud Hardhat opérationnel."

# 3. Déploiement propre du smart contract Cagnotte
echo "[3/4] Déploiement du contrat Cagnotte via Hardhat Ignition..."
# Suppression de l'état précédent pour forcer un déploiement déterministe sur le nouveau nœud
rm -rf "$HARDHAT_DIR/ignition/deployments/chain-1337"
echo "y" | npx hardhat ignition deploy ignition/modules/Cagnotte.ts --network localhost > /tmp/hardhat_deploy.log 2>&1

DEPLOYED_ADDRESS=$(grep -o "0x[a-fA-F0-9]\{40\}" /tmp/hardhat_deploy.log | tail -n 1 || echo "0x5FbDB2315678afecb367f032d93F642f64180aa3")
echo "      [OK] Contrat déployé à l'adresse : ${DEPLOYED_ADDRESS}"

# 4. Démarrage du serveur frontend Vite
echo "[4/4] Démarrage du frontend React (Vite)..."
cd "$REACT_DIR"
npm run dev -- --host 127.0.0.1 --port "$VITE_PORT" > /tmp/vite_dev.log 2>&1 &
VITE_PID=$!

echo "      En attente de l'application sur http://localhost:${VITE_PORT}..."
while ! curl -s -I "http://127.0.0.1:${VITE_PORT}" >/dev/null 2>&1; do
    sleep 0.5
done
echo "      [OK] Application React opérationnelle."

# Affichage du récapitulatif complet pour la soutenance
cat << "EOF"

=================================================================
                      ENVIRONNEMENT PRÊT
=================================================================
URL de l'application : http://localhost:5173
Nœud RPC Hardhat     : http://127.0.0.1:8545 (Chain ID : 1337)
Adresse du contrat   : 0x5FbDB2315678afecb367f032d93F642f64180aa3

-----------------------------------------------------------------
Comptes de test à importer dans MetaMask :
-----------------------------------------------------------------
1. Trésorier (Account #0) :
   Adresse : 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
   Clé     : 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

2. Meryem (Account #1) :
   Adresse : 0x70997970C51812dc3A010C7d01b50e0d17dc79c8
   Clé     : 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d

3. Youssef (Account #2) :
   Adresse : 0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc
   Clé     : 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a

4. Moussa (Bénéficiaire, Account #3) :
   Adresse : 0x90F79bf6EB2c4f870365E785982E1f101E93b906
=================================================================
Appuyez sur [Ctrl + C] dans ce terminal pour tout arrêter.
EOF

# Maintien du script actif et affichage en continu des logs de transactions du nœud
echo ""
echo "--- Logs en direct des transactions du nœud Hardhat ---"
tail -f /tmp/hardhat_node.log
