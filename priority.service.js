// 🔹 Normaliser priorité (1 → 5)
const normalizePriorite = (priorite) => {
  if (!priorite || isNaN(priorite)) return 1;

  if (priorite < 1) return 1;
  if (priorite > 5) return 5;

  return priorite;
};

// 🔥 Calcul score avec priorité + date
const calculatePriorityScore = (priorite, datePrevueLivraison) => {
  const baseScore = priorite * 100;

  // Raha tsy misy date → priorité ihany
  if (!datePrevueLivraison) {
    return baseScore;
  }

  const now = new Date();
  const dateLivraison = new Date(datePrevueLivraison);

  // différence en heures
  const diffTime = dateLivraison - now;
  const diffHours = diffTime / (1000 * 60 * 60);

  let bonus = 0;

  if (diffHours <= 0) {
    bonus = 50; // retard → très urgent
  } else if (diffHours <= 24) {
    bonus = 40;
  } else if (diffHours <= 48) {
    bonus = 30;
  } else if (diffHours <= 72) {
    bonus = 20;
  } else {
    bonus = 10;
  }

  return baseScore + bonus;
};

module.exports = {
  normalizePriorite,
  calculatePriorityScore,
};