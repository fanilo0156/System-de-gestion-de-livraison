export function normaliserDate(value) {
  if (!value || value === "0000-00-00 00:00:00") {
    return "";
  }

  return value;
}

export function normaliserProduits(value) {
  if (!value) return "";

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        const nom =
          item.nom ||
          item.nomProduit ||
          item.produit ||
          item.designation ||
          item.libelle ||
          "";

        const quantite = item.quantite || item.qty || item.quantity;

        return quantite ? `${nom} x${quantite}` : nom;
      })
      .filter(Boolean)
      .join(", ");
  }

  return String(value);
}

export function normaliserPoids(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const nombre = Number(value);

  if (Number.isNaN(nombre)) {
    return value;
  }

  return nombre;
}

export function normaliserLivraisonHistorique(item) {
  const typeVehicule =
    item?.typeVehicule ??
    item?.type_vehicule ??
    item?.typevehicule ??
    item?.vehicleType ??
    item?.vehicle_type ??
    item?.vehicule ??
    item?.vehiculeType ??
    item?.typeVehiculeLivraison ??
    item?.transport ??
    "";

  const poids =
    item?.poids ??
    item?.poidsTotal ??
    item?.poids_total ??
    item?.totalPoids ??
    item?.total_poids ??
    item?.weight ??
    item?.totalWeight ??
    item?.total_weight ??
    item?.poidsLivraison ??
    item?.poids_livraison ??
    null;

  return {
    id:
      item?.idlivraison ??
      item?.idLivraison ??
      item?.id_livraison ??
      item?.id ??
      "",

    nomLivraison:
      item?.nomLivraison ??
      item?.nom_livraison ??
      item?.nom ??
      "",

    destination: item?.destination ?? "",

    datePrevueLivraison: normaliserDate(
      item?.datePrevueLivraison ??
        item?.date_prevue_livraison ??
        item?.datePrevue ??
        item?.date_prevue
    ),

    dateHeureLivraison: normaliserDate(
      item?.dateHeureLivraison ??
        item?.date_heure_livraison ??
        item?.dateLivraison ??
        item?.date_livraison
    ),

    statut: item?.statut ?? "livre",

    typeVehicule,

    poids: normaliserPoids(poids),

    priorite: item?.priorite ?? null,
    description: item?.description ?? "",

    produits: normaliserProduits(
      item?.produits ??
        item?.produit ??
        item?.products ??
        item?.listeProduits ??
        item?.produitsLivraison
    ),

    quantite:
      item?.quantite ??
      item?.quantiteTotale ??
      item?.totalQuantite ??
      item?.quantity ??
      null,

    idLivreur:
      item?.idLivreur ??
      item?.id_livreur ??
      item?.idlivreur ??
      item?.livreurId ??
      null,

    livreurNom:
      item?.livreurNom ??
      item?.livreur_nom ??
      item?.nomLivreur ??
      item?.nom_livreur ??
      "",

    livreurPrenom:
      item?.livreurPrenom ??
      item?.livreur_prenom ??
      item?.prenomLivreur ??
      item?.prenom_livreur ??
      "",
  };
}

export function estStatutLivre(statut) {
  const value = String(statut || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return value === "livre" || value === "delivered" || value === "termine";
}

export function formaterDateHeure(value, language) {
  if (!value) return "—";

  const normalized = String(value).replace(" ", "T");
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(language === "mg" ? "fr-FR" : language, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formaterDate(value, language) {
  if (!value) return "—";

  const normalized = String(value).replace(" ", "T");
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(language === "mg" ? "fr-FR" : language, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function obtenirLibelleVehicule(typeVehicule, t = {}) {
  const original = String(typeVehicule || "").trim();

  if (!original) {
    return t.unknown || "Non renseigné";
  }

  const value = original.toLowerCase();

  if (value.includes("moto")) {
    return t.motorcycle || "Moto";
  }

  if (value.includes("camion") && !value.includes("camionnette")) {
    return t.truck || "Camion";
  }

  if (
    value.includes("camionnette") ||
    value.includes("fourgon") ||
    value.includes("van")
  ) {
    return t.van || "Camionnette";
  }

  if (value.includes("voiture") || value.includes("car")) {
    return t.car || "Voiture";
  }

  return original;
}

export function obtenirNomLivreur(item, t = {}) {
  const fullName = `${item.livreurNom || ""} ${item.livreurPrenom || ""}`.trim();

  if (fullName) return fullName;
  if (item.idLivreur) return `#${item.idLivreur}`;

  return t.unknown || "Non renseigné";
}

export function obtenirLibellePriorite(priority, language) {
  const value = Number(priority);

  const labels = {
    fr: {
      5: "Très urgent",
      4: "Urgent",
      3: "Normal",
      2: "Faible",
      1: "Très faible",
    },
    mg: {
      5: "Maika be",
      4: "Maika",
      3: "Mahazatra",
      2: "Ambany",
      1: "Ambany be",
    },
    en: {
      5: "Very urgent",
      4: "Urgent",
      3: "Normal",
      2: "Low",
      1: "Very low",
    },
  };

  return labels[language]?.[value] || priority || "—";
}

export function formaterPoids(poids, t = {}) {
  if (poids === null || poids === undefined || poids === "") {
    return t.unknown || "Non renseigné";
  }

  const unite = t.kg || "kg";

  return `${poids} ${unite}`;
}

export function trierHistoriqueParDate(history) {
  return [...history].sort((a, b) => {
    const dateA = new Date(
      String(a.dateHeureLivraison || "").replace(" ", "T")
    ).getTime();

    const dateB = new Date(
      String(b.dateHeureLivraison || "").replace(" ", "T")
    ).getTime();

    return (
      (Number.isNaN(dateB) ? 0 : dateB) -
      (Number.isNaN(dateA) ? 0 : dateA)
    );
  });
}