const livraisonModel = require("../models/livraison.model");
const produitModel = require("../models/produit.model");
const ligneModel = require("../models/ligneLivraison.model");
const userModel = require("../models/utilisateur.model");

const { normalizePriorite, calculatePriorityScore } = require("./priority.service");
const { choixTransport } = require("./transport.service");


const db = require("../config/db");

// CALCUL POIDS TOTAL (IMPORTANT)
const calculateTotalPoids = (produits, callback) => {
  const ids = produits.map(p => p.idProduit);

  const sql = `
    SELECT idProduit, poids 
    FROM produit 
    WHERE idProduit IN (?)
  `;

  db.query(sql, [ids], (err, results) => {
    if (err) return callback(err);

    let poidsTotal = 0;

    produits.forEach(p => {
      const prod = results.find(r => r.idProduit === p.idProduit);

      if (prod) {
        poidsTotal += prod.poids * p.quantite;
      }
    });

    callback(null, poidsTotal);
  });
};

// =======================
// CREATE LIVRAISON + PRODUITS
// =======================
const createLivraison = (data, callback) => {

  const priorite = normalizePriorite(data.priorite);

  const score = calculatePriorityScore(
    priorite,
    data.datePrevueLivraison
  );

  // 🔥 ETO no miantso azy
  calculateTotalPoids(data.produits, (err, poidsTotal) => {
    if (err) return callback(err);

    const typeVehicule = choixTransport(poidsTotal);

    const livraisonData = {
      ...data,
      priorite,
      score,
      poids: poidsTotal,
      typeVehicule
    };

    livraisonModel.createLivraison(livraisonData, (err, result) => {
      if (err) return callback(err);

      const idLivraison = result.insertId;

      let completed = 0;

      data.produits.forEach(prod => {
        ligneModel.createLigne({
          idLivraison,
          idProduit: prod.idProduit,
          quantite: prod.quantite
        }, (err2) => {
          if (err2) return callback(err2);

          completed++;

          if (completed === data.produits.length) {
            callback(null, result);
          }
        });
      });

    });
  });
};



// =======================
// UPDATE STATUT (SMART)
// =======================
const updateStatut = (id, statut, callback) => {

  livraisonModel.getLivraisonById(id, (err, results) => {
    if (err) return callback(err);

    const livraison = results[0];

    if (!livraison.idLivreur) {
      return callback(new Error("Livraison tsy mbola assignée"));
    }

    // 🔄 UPDATE STATUT
    livraisonModel.updateStatut(id, statut, (err, result) => {
      if (err) return callback(err);

      // ✅ RAHA LIVRÉ
      if (statut === "livre") {

        livraisonModel.countRemainingLivraisons(
          livraison.idLivreur,
          (err2, hasRemaining) => {
            if (err2) return callback(err2);

            if (!hasRemaining) {
              // ✔ vita daholo
              userModel.setDisponible(livraison.idLivreur, 1, () => {});
            } else {
              // ✔ mbola misy
              userModel.setDisponible(livraison.idLivreur, 0, () => {});
            }

            return callback(null, result);
          }
        );

      } else {
        // 👉 raha tsy "livre"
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
// AUTRES (simple pass-through)
// =======================
const getNextLivraison = (cb) => livraisonModel.getNextLivraison(cb);
const getHistoriqueLivraisons = (cb) => livraisonModel.getHistoriqueLivraisons(cb);
const getStatsLivraisons = (cb) => livraisonModel.getStatsLivraisons(cb);
const getTodayLivraisons = (cb) => livraisonModel.getTodayLivraisons(cb);
const getLivraisonsByDate = (date, cb) => livraisonModel.getLivraisonsByDate(date, cb);


// 4. calcul poids total (multi produits)
let poidsTotal = 0;

const calculPoidsProduits = (produits, callback) => {
  let done = 0;

  produits.forEach(p => {
    produitModel.getById(p.idProduit, (err, produit) => {
      if (err) return callback(err);

      if (!produit) {
        return callback(new Error("Produit introuvable"));
      }

      poidsTotal += produit.poids * p.quantite;

      done++;
      if (done === produits.length) {
        callback(null);
      }
    });
  });
};

const getHistoriqueByLivreur = (idLivreur, cb) => {
  livraisonModel.getHistoriqueByLivreur(idLivreur, cb);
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
  getHistoriqueByLivreur,
};