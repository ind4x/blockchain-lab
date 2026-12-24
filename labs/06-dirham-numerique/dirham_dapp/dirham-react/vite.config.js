import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // La page lit l'adresse et l'ABI dans le projet voisin, dirham-hardhat :
  // Vite doit pouvoir servir le dossier parent, dirham_dapp.
  server: { fs: { allow: ['..'] } },
})
