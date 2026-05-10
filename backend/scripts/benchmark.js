const HashTable = require("../src/utils/hashTable");
const PriorityQueue = require("../src/utils/priorityQueue");
const { calculatePriorityScore } = require("../src/services/priority.service");

function benchmarkProduits() {
  const produitsDb = [];
  const produitsCommande = [];

  for (let i = 1; i <= 1000; i++) {
    produitsDb.push({
      idProduit: i,
      poids: Math.floor(Math.random() * 20) + 1,
    });

    produitsCommande.push({
      idProduit: i,
      quantite: Math.floor(Math.random() * 5) + 1,
    });
  }

  console.log("\n--- Benchmark Recherche Produit ---");
  console.log("Dataset: 1000 produits");

  console.time("Baseline find");
  let totalFind = 0;

  produitsCommande.forEach((p) => {
    const produit = produitsDb.find((item) => item.idProduit === p.idProduit);
    if (produit) totalFind += produit.poids * p.quantite;
  });

  console.timeEnd("Baseline find");

  console.time("HashTable");
  const table = new HashTable(2003);

  produitsDb.forEach((produit) => {
    table.set(produit.idProduit, produit.poids);
  });

  let totalHash = 0;

  produitsCommande.forEach((p) => {
    const poids = table.get(p.idProduit);
    if (poids !== undefined) totalHash += poids * p.quantite;
  });

  console.timeEnd("HashTable");

  console.log("Total baseline:", totalFind);
  console.log("Total HashTable:", totalHash);
}

function benchmarkLivraisons() {
  const livraisons = [];

  for (let i = 1; i <= 10000; i++) {
    const daysOffset = Math.floor(Math.random() * 10) - 3;

    livraisons.push({
      idlivraison: i,
      priorite: Math.floor(Math.random() * 5) + 1,
      datePrevueLivraison: new Date(
        Date.now() + daysOffset * 24 * 60 * 60 * 1000
      ),
    });
  }

  console.log("\n--- Benchmark Livraison Prioritaire ---");
  console.log("Dataset: 10000 livraisons");

  console.time("Sort complet");
  const sorted = [...livraisons]
    .map((livraison) => ({
      ...livraison,
      score: calculatePriorityScore(
        livraison.priorite,
        livraison.datePrevueLivraison
      ),
    }))
    .sort((a, b) => b.score - a.score);

  const bestBySort = sorted[0];
  console.timeEnd("Sort complet");

  console.time("PriorityQueue");
  const queue = new PriorityQueue();

  livraisons.forEach((livraison) => {
    queue.insert({
      ...livraison,
      score: calculatePriorityScore(
        livraison.priorite,
        livraison.datePrevueLivraison
      ),
    });
  });

  const bestByQueue = queue.extractMax();
  console.timeEnd("PriorityQueue");

  console.log("Best sort:", {
    idlivraison: bestBySort.idlivraison,
    score: bestBySort.score,
  });

  console.log("Best queue:", {
    idlivraison: bestByQueue.idlivraison,
    score: bestByQueue.score,
  });
}

benchmarkProduits();
benchmarkLivraisons();