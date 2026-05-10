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

// =======================
// REGLES METIER CAPACITE LIVREUR
// =======================
// 1 livreur peut avoir au maximum 3 livraisons actives.
// Active = en_attente + en_cours.
// Mais il ne peut avoir qu'une seule livraison en_cours à la fois.
const MAX_ACTIVE_LIVRAISONS_PAR_LIVREUR = 3;
const MAX_EN_COURS_PAR_LIVREUR = 1;

// =======================
// LOGS DEV
// =======================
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
// ERREUR METIER
// =======================
const creerErreurMetier = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// =======================
// METTRE A JOUR DISPONIBILITE LIVREUR
// =======================
// disponible = 1 raha mbola latsaky ny 3 ny livraisons actives.
// disponible = 0 raha efa feno 3.
const mettreAJourDisponibiliteLivreur = (idLivreur, callback) => {
  if (!livraisonModel.countActiveLivraisonsByLivreur) {
    return callback(
      creerErreurMetier(
        "Méthode countActiveLivraisonsByLivreur manquante dans livraison.model.js",
        500
      )
    );
  }

  livraisonModel.countActiveLivraisonsByLivreur(idLivreur, (err, total) => {
    if (err) return callback(err);

    const disponible =
      total < MAX_ACTIVE_LIVRAISONS_PAR_LIVREUR ? 1 : 0;

    userModel.setDisponible(idLivreur, disponible, (errUpdate) => {
      if (errUpdate) return callback(errUpdate);

      callback(null, {
        totalActive: total,
        maxActive: MAX_ACTIVE_LIVRAISONS_PAR_LIVREUR,
        disponible,
      });
    });
  });
};

// =======================
// CALCUL POIDS TOTAL AVEC HASHTABLE
// =======================
const calculateTotalPoids = (produits, callback) => {
  if (!Array.isArray(produits) || produits.length === 0) {
    return callback(creerErreurMetier("Au moins un produit requis"));
  }

  const ids = [
    ...new Set(
      produits
        .map((p) => p.idProduit)
        .filter((id) => id !== undefined && id !== null)
    ),
  ];

  if (ids.length === 0) {
    return callback(creerErreurMetier("Aucun idProduit valide"));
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
        creerErreurMetier(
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
      let alreadyReturned = false;

      data.produits.forEach((prod) => {
        ligneModel.createLigne(
          {
            idLivraison,
            idProduit: prod.idProduit,
            quantite: prod.quantite,
          },
          (errLine) => {
            if (alreadyReturned) return;

            if (errLine) {
              alreadyReturned = true;
              return callback(errLine);
            }

            completed++;

            if (completed === data.produits.length) {
              alreadyReturned = true;
              return callback(null, result);
            }
          }
        );
      });
    });
  });
};

// =======================
// ASSIGN LIVREUR AVEC CAPACITE
// =======================
// Règle:
// - max 3 livraisons actives par livreur
// - active = en_attente + en_cours
// - rehefa mahatratra 3 izy dia lasa indisponible
const assignLivreur = (id, idLivreur, callback) => {
  if (!livraisonModel.countActiveLivraisonsByLivreur) {
    return callback(
      creerErreurMetier(
        "Méthode countActiveLivraisonsByLivreur manquante dans livraison.model.js",
        500
      )
    );
  }

  livraisonModel.countActiveLivraisonsByLivreur(
    idLivreur,
    (errCount, totalActive) => {
      if (errCount) return callback(errCount);

      if (totalActive >= MAX_ACTIVE_LIVRAISONS_PAR_LIVREUR) {
        return callback(
          creerErreurMetier(
            "Ce livreur a déjà atteint le nombre maximum de livraisons actives."
          )
        );
      }

      livraisonModel.assignLivreur(id, idLivreur, (errAssign, result) => {
        if (errAssign) return callback(errAssign);

        mettreAJourDisponibiliteLivreur(
          idLivreur,
          (errDisponibilite, info) => {
            if (errDisponibilite) return callback(errDisponibilite);

            return callback(null, {
              result,
              capacite: {
                avantAssignation: totalActive,
                apresAssignation: info.totalActive,
                maxActive: MAX_ACTIVE_LIVRAISONS_PAR_LIVREUR,
                disponible: info.disponible,
              },
            });
          }
        );
      });
    }
  );
};

// =======================
// UPDATE STATUT AVEC REGLE 1 EN_COURS MAX
// =======================
// Règle:
// - un livreur ne peut avoir qu'une seule livraison en_cours.
// - il peut avoir 3 livraisons actives maximum.
// - rehefa livré ny livraison iray dia havaozina ny disponibilité.
const updateStatut = (id, statut, callback) => {
  livraisonModel.getLivraisonById(id, (err, results) => {
    if (err) return callback(err);

    const livraison = results[0];

    if (!livraison) {
      return callback(creerErreurMetier("Livraison introuvable", 404));
    }

    if (!livraison.idLivreur) {
      return callback(creerErreurMetier("Livraison tsy mbola assignée"));
    }

    const continuerUpdate = () => {
      livraisonModel.updateStatut(id, statut, (errUpdate, result) => {
        if (errUpdate) return callback(errUpdate);

        mettreAJourDisponibiliteLivreur(
          livraison.idLivreur,
          (errDisponibilite, info) => {
            if (errDisponibilite) return callback(errDisponibilite);

            return callback(null, {
              result,
              capacite: {
                totalActive: info.totalActive,
                maxActive: MAX_ACTIVE_LIVRAISONS_PAR_LIVREUR,
                disponible: info.disponible,
              },
            });
          }
        );
      });
    };

    if (statut === "en_cours") {
      if (!livraisonModel.countEnCoursLivraisonsByLivreur) {
        return callback(
          creerErreurMetier(
            "Méthode countEnCoursLivraisonsByLivreur manquante dans livraison.model.js",
            500
          )
        );
      }

      return livraisonModel.countEnCoursLivraisonsByLivreur(
        livraison.idLivreur,
        id,
        (errCount, totalEnCours) => {
          if (errCount) return callback(errCount);

          if (totalEnCours >= MAX_EN_COURS_PAR_LIVREUR) {
            return callback(
              creerErreurMetier(
                "Ce livreur a déjà une livraison en cours. Il doit la terminer avant d’en commencer une autre."
              )
            );
          }

          continuerUpdate();
        }
      );
    }

    continuerUpdate();
  });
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
      creerErreurMetier(
        "Méthode getActiveLivraisons manquante dans livraison.model.js",
        500
      )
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
  getHistoriqueByLivreur,

  calculPoidsProduits,
  calculateTotalPoids,
  searchLivraisonsByTrie,

  MAX_ACTIVE_LIVRAISONS_PAR_LIVREUR,
  MAX_EN_COURS_PAR_LIVREUR,
};