const db = require("../config/db");

// =======================
// AJOUT PRODUIT A UNE LIVRAISON
// =======================
const addProduitToLivraison = (data, callback) => {
  const sql = `
    INSERT INTO ligne_livraison (idLivraison, idProduit, quantite)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [
    data.idLivraison,
    data.idProduit,
    data.quantite
  ], callback);
};

// =======================
// GET PRODUITS D'UNE LIVRAISON
// =======================
const getProduitsByLivraison = (idLivraison, callback) => {
  const sql = `
    SELECT 
      l.idlivraison,
      l.nomLivraison,
      p.nom AS produit,
      ll.quantite
    FROM ligne_livraison ll
    JOIN livraison l ON ll.idLivraison = l.idlivraison
    JOIN produit p ON ll.idProduit = p.idProduit
    WHERE l.idlivraison = ?
  `;

  db.query(sql, [idLivraison], callback);
};

const createLigne = (data, callback) => {
  const sql = `
    INSERT INTO ligne_livraison (idLivraison, idProduit, quantite)
    VALUES (?, ?, ?)
  `;
  db.query(sql, [data.idLivraison, data.idProduit, data.quantite], callback);
};

module.exports = {
  addProduitToLivraison,
  getProduitsByLivraison,
  createLigne,
};