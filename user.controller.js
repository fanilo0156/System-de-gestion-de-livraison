const userModel = require("../models/utilisateur.model");
const getLivreursDisponibles = (req, res) => {
  userModel.getLivreursDisponibles((err, result) => {
    res.json(result);
  });
};

module.exports = {
  getLivreursDisponibles,
};