// Mise en forme des montants et des adresses pour l'affichage.
import { formatEther } from "ethers";

// 6000000000000000000 wei -> "6"
export const enEther = (wei) => formatEther(wei).replace(/\.0$/, "");

// 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 -> "0x7099...79C8"
export const court = (adresse) =>
  adresse ? adresse.slice(0, 6) + "..." + adresse.slice(-4) : "";
