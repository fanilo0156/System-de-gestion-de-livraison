// Algorithme avancé : arbre de décision simple pour le choix automatique du véhicule

const choixTransport = (poids) => {
  const poidsTotal = Number(poids) || 0;

  if (poidsTotal <= 30) return "Moto";
  if (poidsTotal <= 200) return "Voiture";
  if (poidsTotal <= 1500) return "Camionnette";

  return "Hors gabarit";
};

module.exports = {
  choixTransport,
};