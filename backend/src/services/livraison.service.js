const livraisonModel = require("../models/livraison.model");
const ligneModel = require("../models/ligneLivraison.model");
const userModel = require("../models/utilisateur.model");

const PriorityQueue = require("../utils/priorityQueue");
const HashTable = require("../utils/hashTable");
const { Trie } = require("../utils/trie");

const {
  normalizePriorite,
  calculatePriorityScore,
} = require("./priority.service");

const { choixTransport } = require("./transport.service");

const db = require("../config/db");

const isDevelopment = () => process.env.NODE_ENV !== "production";

const devLog = (tag, message, data) => {
  if (!isDevelopment()) return;

  if (data !== undefined) {
    console.log(`${tag} ${message}`, data);
  } else {
    console.log(`${tag} ${message}`);
  }
};

// =======================
// CALCUL POIDS TOTAL AVEC HASHTABLE
// =======================
const calculateTotalPoids = (produits, callback) => {
  if (!Array.isArray(produits) || produits.length === 0) {
    return callback(new Error("Au moins un produit requis"));
  }

  const ids = [
    ...new Set(
      produits
        .map((p) => p.idProduit)
        .filter((id) => id !== undefined && id !== null)
    ),
  ];

  if (ids.length === 0) {
    return callback(new Error("Aucun idProduit valide"));
  }

  const sql = `
    SELECT idProduit, poids
    FROM produit
    WHERE idProduit IN (?)
  `;

  db.query(sql, [ids], (err, results) => {
    if (err) return callback(err);

    // Structure avancée : table de hachage avec gestion des collisions
    // Avant : results.find(...) dans une boucle => O(n × m)
    // Après : indexation idProduit -> poids => O(n + m) en moyenne
    const poidsParProduit = new HashTable(results.length * 2 + 1);

    results.forEach((produit) => {
      poidsParProduit.set(produit.idProduit, Number(produit.poids) || 0);
    });

    let poidsTotal = 0;
    const produitsIntrouvables = [];

    produits.forEach((produitDemande) => {
      const poidsProduit = poidsParProduit.get(produitDemande.idProduit);

      if (poidsProduit === undefined) {
        produitsIntrouvables.push(produitDemande.idProduit);
        return;
      }

      const quantite = Number(produitDemande.quantite) || 0;
      poidsTotal += poidsProduit * quantite;

      devLog("[HASH_TABLE]", "poids récupéré par idProduit", {
        idProduit: produitDemande.idProduit,
        poidsProduit,
        quantite,
      });
    });

    if (produitsIntrouvables.length > 0) {
      return callback(
        new Error(
          `Produit introuvable: ${produitsIntrouvables.join(", ")}`
        )
      );
    }

    return callback(null, poidsTotal);
  });
};

// =======================
// CREATE LIVRAISON + PRODUITS
// =======================
const createLivraison = (data, callback) => {
  const priorite = normalizePriorite(data.priorite);

  const score = calculatePriorityScore(priorite, data.datePrevueLivraison);

  devLog("[PRIORITY]", "score calculé", {
    priorite,
    datePrevueLivraison: data.datePrevueLivraison,
    score,
  });

  calculateTotalPoids(data.produits, (err, poidsTotal) => {
    if (err) return callback(err);

    const typeVehicule = choixTransport(poidsTotal);

    devLog("[TRANSPORT]", "poids total => véhicule", {
      poidsTotal,
      typeVehicule,
    });

    const livraisonData = {
      ...data,
      priorite,
      score,
      poids: poidsTotal,
      typeVehicule,
    };

    livraisonModel.createLivraison(livraisonData, (errCreate, result) => {
      if (errCreate) return callback(errCreate);

      const idLivraison = result.insertId;
      let completed = 0;

      data.produits.forEach((prod) => {
        ligneModel.createLigne(
          {
            idLivraison,
            idProduit: prod.idProduit,
            quantite: prod.quantite,
          },
          (errLine) => {
            if (errLine) return callback(errLine);

            completed++;

            if (completed === data.produits.length) {
              return callback(null, result);
            }
          }
        );
      });
    });
  });
};

// =======================
// UPDATE STATUT
// =======================
const updateStatut = (id, statut, callback) => {
  livraisonModel.getLivraisonById(id, (err, results) => {
    if (err) return callback(err);

    const livraison = results[0];

    if (!livraison) {
      return callback(new Error("Livraison introuvable"));
    }

    if (!livraison.idLivreur) {
      return callback(new Error("Livraison tsy mbola assignée"));
    }

    livraisonModel.updateStatut(id, statut, (errUpdate, result) => {
      if (errUpdate) return callback(errUpdate);

      if (statut === "livre") {
        livraisonModel.countRemainingLivraisons(
          livraison.idLivreur,
          (errCount, hasRemaining) => {
            if (errCount) return callback(errCount);

            if (!hasRemaining) {
              userModel.setDisponible(livraison.idLivreur, 1, () => {});
            } else {
              userModel.setDisponible(livraison.idLivreur, 0, () => {});
            }

            return callback(null, result);
          }
        );
      } else {
        return callback(null, result);
      }
    });
  });
};

// =======================
// ASSIGN LIVREUR
// =======================
const assignLivreur = (id, idLivreur, callback) => {
  livraisonModel.assignLivreur(id, idLivreur, callback);
};

// =======================
// PRIORITY QUEUE POUR PROCHAINE LIVRAISON
// Admin  : livraison prioritaire globale
// Livreur: livraison prioritaire du livreur connecté uniquement
// =======================
const getNextLivraison = (options, callback) => {
  const idLivreur = options?.idLivreur || null;

  if (!livraisonModel.getActiveLivraisons) {
    return callback(
      new Error("Méthode getActiveLivraisons manquante dans livraison.model.js")
    );
  }

  livraisonModel.getActiveLivraisons(idLivreur, (err, livraisons) => {
    if (err) return callback(err);

    if (!livraisons || livraisons.length === 0) {
      return callback(null, []);
    }

    const queue = new PriorityQueue();

    livraisons.forEach((livraison) => {
      const priorite = normalizePriorite(livraison.priorite);

      const score = calculatePriorityScore(
        priorite,
        livraison.datePrevueLivraison
      );

      queue.insert({
        ...livraison,
        priorite,
        score,
      });

      devLog("[QUEUE]", "livraison insérée dans PriorityQueue", {
        idlivraison: livraison.idlivraison,
        idLivreur: livraison.idLivreur,
        priorite,
        datePrevueLivraison: livraison.datePrevueLivraison,
        score,
      });
    });

    const livraisonPrioritaire = queue.extractMax();

    devLog("[QUEUE]", "livraison prioritaire extraite", {
      idlivraison: livraisonPrioritaire?.idlivraison,
      idLivreur: livraisonPrioritaire?.idLivreur,
      score: livraisonPrioritaire?.score,
    });

    return callback(null, livraisonPrioritaire ? [livraisonPrioritaire] : []);
  });
};

// =======================
// TRIE POUR RECHERCHE TEXTUELLE
// =======================
const insertSearchableText = (trie, text, payload) => {
  if (!text) return;

  const normalizedText = trie.normalizeText(text);

  trie.insert(normalizedText, payload);

  normalizedText
    .split(/\s+/)
    .filter(Boolean)
    .forEach((word) => {
      trie.insert(word, payload);
    });
};

const searchLivraisonsByTrie = (livraisons, keyword) => {
  const searchKeyword = String(keyword || "").trim();

  if (!searchKeyword) return livraisons || [];

  const trie = new Trie();

  (livraisons || []).forEach((livraison) => {
    insertSearchableText(trie, livraison.nomLivraison, livraison);
    insertSearchableText(trie, livraison.destination, livraison);
  });

  const results = trie.searchPrefix(searchKeyword);

  devLog("[TRIE]", "recherche keyword", {
    keyword: searchKeyword,
    count: results.length,
  });

  return results;
};

// =======================
// AUTRES SERVICES
// =======================
const getHistoriqueLivraisons = (cb) =>
  livraisonModel.getHistoriqueLivraisons(cb);

const getStatsLivraisons = (cb) => livraisonModel.getStatsLivraisons(cb);

const getTodayLivraisons = (cb) => livraisonModel.getTodayLivraisons(cb);

const getLivraisonsByDate = (date, cb) =>
  livraisonModel.getLivraisonsByDate(date, cb);

const getHistoriqueByLivreur = (idLivreur, cb) => {
  livraisonModel.getHistoriqueByLivreur(idLivreur, cb);
};

// Ancienne fonction conservée pour ne pas casser les imports existants
const calculPoidsProduits = (produits, callback) => {
  calculateTotalPoids(produits, callback);
};

module.exports = {
  createLivraison,
  updateStatut,
  assignLivreur,
  getNextLivraison,
  getHistoriqueLivraisons,
  getStatsLivraisons,
  getTodayLivraisons,
  getLivraisonsByDate,
  calculPoidsProduits,
  calculateTotalPoids,
  getHistoriqueByLivreur,
  searchLivraisonsByTrie,
};