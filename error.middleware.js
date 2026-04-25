// Gestion globale erreurs
const errorHandler = (err, req, res, next) => {
  console.error("ERROR:", err);

  res.status(500).json({
    message: "Erreur serveur",
    error: err.message,
  });
};

module.exports = errorHandler;