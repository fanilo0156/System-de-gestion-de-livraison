const validateLivraison = (data) => {
  const errors = [];

  // destination obligatoire
  if (!data.destination || data.destination.trim() === "") {
    errors.push("La destination est obligatoire");
  }

  //  priorité valide (1 à 5)
  if (!data.priorite || data.priorite < 1 || data.priorite > 5) {
    errors.push("La priorité doit être entre 1 et 5");
  }

  return errors;
};

module.exports = validateLivraison;