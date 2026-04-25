const validateLivraison = require("../validators/livraison.validator");

const livraisonValidationMiddleware = (req, res, next) => {
  const errors = validateLivraison(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      message: "Validation échouée",
      errors: errors,
    });
  }

  if (!req.body.nomLivraison) {
  return res.status(400).json({
    message: "nomLivraison obligatoire",
  });
}

  next();
};

module.exports = livraisonValidationMiddleware;