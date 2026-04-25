const choixTransport = (poids) => {
  if (poids <= 30) return "Moto";
  if (poids <= 200) return "Voiture";
  if (poids <= 1500) return "Camionnette";
  return "Hors gabarit";
};

module.exports = {
  choixTransport,
};