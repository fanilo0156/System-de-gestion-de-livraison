export function normalizeStatus(statut) {
  const value = String(statut || "").toLowerCase();

  if (
    ["livre", "livrée", "livree", "delivered", "termine", "terminé"].includes(value)
  ) {
    return "delivered";
  }

  if (
    ["en_cours", "en cours", "encours", "en_transit", "transit", "en livraison"].includes(value)
  ) {
    return "transit";
  }

  return "pending";
}

export function formatStatusLabel(statut) {
  const value = String(statut || "").toLowerCase();

  if (value === "en_cours") return "En cours";
  if (value === "en cours") return "En cours";
  if (value === "encours") return "En cours";
  if (value === "livre") return "Livré";
  if (value === "livree") return "Livré";
  if (value === "livrée") return "Livré";
  if (value === "en_attente") return "En attente";

  return statut || "-";
}