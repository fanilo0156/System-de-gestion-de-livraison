import { normalizeStatus } from "../formatStatus";

export function normaliserProduits(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        const nom = item?.nom || item?.nomProduit || item?.name || "Produit";
        const quantite = item?.quantite ?? item?.quantity ?? "";

        return quantite ? `${nom} x${quantite}` : nom;
      })
      .join(", ");
  }

  if (typeof value === "string") {
    return value;
  }

  return "";
}

export function normaliserLivraisonMesLivreur(item) {
  const id =
    item?.idlivraison ??
    item?.idLivraison ??
    item?.id_livraison ??
    item?.id ??
    "";

  const datePrevueLivraison =
    item?.datePrevueLivraison ??
    item?.date_prevue_livraison ??
    item?.datePrevue ??
    item?.date ??
    "";

  return {
    id,

    nomLivraison:
      item?.nomLivraison ??
      item?.nom_livraison ??
      item?.nom ??
      item?.titre ??
      "",

    destination: item?.destination ?? "",
    description: item?.description ?? "",
    statut: item?.statut ?? "en_attente",
    priorite: item?.priorite ?? 3,

    typeVehicule:
      item?.typeVehicule ??
      item?.type_vehicule ??
      item?.vehicule ??
      item?.vehicle ??
      "",

    poids:
      item?.poids ??
      item?.poidsTotal ??
      item?.poids_total ??
      item?.weight ??
      "",

    quantite:
      item?.quantite ??
      item?.quantiteTotale ??
      item?.quantite_totale ??
      item?.quantity ??
      "",

    produits: normaliserProduits(
      item?.produits ?? item?.produit ?? item?.products ?? ""
    ),

    datePrevueLivraison,
  };
}

export function obtenirDateValideLivreur(value) {
  if (!value || value === "0000-00-00 00:00:00") return null;

  const date = new Date(String(value).replace(" ", "T"));

  if (Number.isNaN(date.getTime())) return null;

  return date;
}

export function formaterDateMesLivraisons(value, language = "fr") {
  const date = obtenirDateValideLivreur(value);

  if (!date) return "—";

  return new Intl.DateTimeFormat(language === "en" ? "en-US" : "fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function estLivraisonAujourdhui(value) {
  const date = obtenirDateValideLivreur(value);

  if (!date) return false;

  const now = new Date();

  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export function estLivraisonActive(livraison) {
  const statut = normalizeStatus(livraison?.statut);

  return statut === "pending" || statut === "transit";
}

export function obtenirStatutSuivant(statut) {
  const normalized = normalizeStatus(statut);

  if (normalized === "pending") return "en_cours";
  if (normalized === "transit") return "livre";

  return null;
}

export function obtenirLibelleActionStatut(statut, t) {
  const normalized = normalizeStatus(statut);

  if (normalized === "pending") return t.start;
  if (normalized === "transit") return t.deliver;

  return "";
}

export function filtrerMesLivraisons(livraisons, recherche, filtre) {
  const keyword = recherche.trim().toLowerCase();

  return livraisons
    .filter(estLivraisonActive)
    .filter((livraison) => {
      const statut = normalizeStatus(livraison.statut);

      if (filtre === "today") {
        return estLivraisonAujourdhui(livraison.datePrevueLivraison);
      }

      if (filtre !== "all") {
        return statut === filtre;
      }

      return true;
    })
    .filter((livraison) => {
      if (!keyword) return true;

      return (
        String(livraison.id).toLowerCase().includes(keyword) ||
        String(livraison.nomLivraison).toLowerCase().includes(keyword) ||
        String(livraison.destination).toLowerCase().includes(keyword) ||
        String(livraison.typeVehicule).toLowerCase().includes(keyword) ||
        String(livraison.produits).toLowerCase().includes(keyword)
      );
    })
    .sort((a, b) => {
      const priorityDiff = Number(b.priorite || 0) - Number(a.priorite || 0);

      if (priorityDiff !== 0) return priorityDiff;

      const dateA =
        obtenirDateValideLivreur(a.datePrevueLivraison)?.getTime() || 0;
      const dateB =
        obtenirDateValideLivreur(b.datePrevueLivraison)?.getTime() || 0;

      return dateA - dateB;
    });
}

export function calculerStatsMesLivraisons(livraisons) {
  const actives = livraisons.filter(estLivraisonActive);

  return {
    total: actives.length,
    pending: actives.filter((item) => normalizeStatus(item.statut) === "pending")
      .length,
    transit: actives.filter((item) => normalizeStatus(item.statut) === "transit")
      .length,
    today: actives.filter((item) =>
      estLivraisonAujourdhui(item.datePrevueLivraison)
    ).length,
  };
}