const userModel = require("../models/utilisateur.model");

const getLivreurs = (req, res) => {
  userModel.getLivreurs((err, result) => {
    if (err) {
      console.error("Erreur getLivreurs:", err);

      return res.status(500).json({
        message: "Erreur serveur lors du chargement des livreurs",
        error: err.message,
      });
    }

    res.json(result);
  });
};

const getLivreursDisponibles = (req, res) => {
  userModel.getLivreursDisponibles((err, result) => {
    if (err) {
      console.error("Erreur getLivreursDisponibles:", err);

      return res.status(500).json({
        message: "Erreur serveur lors du chargement des livreurs disponibles",
        error: err.message,
      });
    }

    res.json(result);
  });
};

module.exports = {
  getLivreurs,
  getLivreursDisponibles,
};