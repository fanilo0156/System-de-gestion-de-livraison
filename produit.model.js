const db = require("../config/db");

const getAllProduits = (callback) => {
  db.query("SELECT * FROM produit", callback);
};

const getById = (id, callback) => {
  const sql = "SELECT * FROM produit WHERE idProduit = ?";
  db.query(sql, [id], (err, results) => {
    if (err) return callback(err);
    callback(null, results[0]);
  });
};

const createProduit = (data, callback) => {
  const sql = `
    INSERT INTO produit (nom, description, poids)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [data.nom, data.description, data.poids], callback);
};

module.exports = {
  createProduit,
  getAllProduits,
  getById,
};