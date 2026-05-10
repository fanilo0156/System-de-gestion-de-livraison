const produitModel = require("../models/produit.model");

// CREATE PRODUIT
const createProduit = (req, res, next) => {
  const { nom, description, poids } = req.body;

  // validation
  if (!nom || !poids || poids <= 0) {
    return res.status(400).json({
      message: "Nom et poids (>0) requis"
    });
  }

  produitModel.createProduit({ nom, description, poids }, (err, result) => {
    if (err) return next(err);

    res.status(201).json({
      message: "Produit créé",
      idProduit: result.insertId
    });
  });
};

const getProduits = (req, res, next) => {
  produitModel.getAllProduits((err, results) => {
    if (err) return next(err);

    res.json(results);
  });
};

module.exports = {
  createProduit,
  getProduits,
};