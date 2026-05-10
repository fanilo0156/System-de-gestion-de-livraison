import { normalizeStatus } from "../formatStatus";

export function normaliserLivraisonLivreur(item) {
  const id =
    item?.idlivraison ??
    item?.idLivraison ??
    item?.id_livraison ??
    item?.id ??
    "";

  const datePrevueLivraison =
    item?.datePrevueLivraison ??
    item?.date_prevue_livraison ??
    item?.date_prevue ??
    item?.dateLivraisonPrevue ??
    item?.date_livraison_prevue ??
    item?.datePrevue ??
    item?.date ??
    "";

  const dateLivraison =
    item?.dateLivraison ??
    item?.date_livraison ??
    item?.dateLivree ??
    item?.date_livree ??
    item?.updatedAt ??
    item?.createdAt ??
    "";

  return {
    id,

    idLivreur:
      item?.idLivreur ??
      item?.id_livreur ??
      item?.livreurId ??
      item?.idutilisateur ??
      item?.idUtilisateur ??
      "",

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
    typeVehicule: item?.typeVehicule ?? item?.type_vehicule ?? "",
    produits: item?.produits ?? item?.produit ?? "",
    quantite: item?.quantite ?? item?.quantites ?? "",
    poids: item?.poids ?? item?.poidsTotal ?? item?.poids_total ?? "",
    datePrevueLivraison,
    dateLivraison,
  };
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

export function dateLocaleYYYYMMDD(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate()
  )}`;
}

export function extraireDateYYYYMMDD(value) {
  if (!value || value === "0000-00-00 00:00:00") return "";

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return dateLocaleYYYYMMDD(value);
  }

  const raw = String(value).trim();

  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  const frMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (frMatch) {
    return `${frMatch[3]}-${pad2(frMatch[2])}-${pad2(frMatch[1])}`;
  }

  const date = new Date(raw);

  if (Number.isNaN(date.getTime())) return "";

  return dateLocaleYYYYMMDD(date);
}

export function obtenirDateValide(value) {
  if (!value || value === "0000-00-00 00:00:00") return null;

  const raw = String(value).trim();
  const isoDate = extraireDateYYYYMMDD(raw);

  if (isoDate) {
    const date = new Date(`${isoDate}T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(raw);

  if (Number.isNaN(date.getTime())) return null;

  return date;
}

export function formaterDateLivreur(value, language = "fr") {
  const date = obtenirDateValide(value);

  if (!date) return "—";

  return new Intl.DateTimeFormat(language === "en" ? "en-US" : "fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formaterDateHeureLivreur(value, language = "fr") {
  const date = obtenirDateValide(value);

  if (!date) return "—";

  return new Intl.DateTimeFormat(language === "en" ? "en-US" : "fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function estAujourdHui(value) {
  const dateLivraison = extraireDateYYYYMMDD(value);
  const dateAujourdhui = dateLocaleYYYYMMDD(new Date());

  return Boolean(dateLivraison && dateLivraison === dateAujourdhui);
}

export function estDateAujourdhui(value) {
  return estAujourdHui(value);
}

export function estDateAvantAujourdhui(value) {
  const dateLivraison = extraireDateYYYYMMDD(value);
  const dateAujourdhui = dateLocaleYYYYMMDD(new Date());

  return Boolean(dateLivraison && dateLivraison < dateAujourdhui);
}

export function estLivraisonTerminee(livraison) {
  return normalizeStatus(livraison?.statut) === "delivered";
}

export function calculerStatistiquesLivreur(livraisons) {
  return {
    total: livraisons.length,

    pending: livraisons.filter(
      (item) => normalizeStatus(item.statut) === "pending"
    ).length,

    transit: livraisons.filter(
      (item) => normalizeStatus(item.statut) === "transit"
    ).length,

    delivered: livraisons.filter(
      (item) => normalizeStatus(item.statut) === "delivered"
    ).length,

    urgent: livraisons.filter((item) => Number(item.priorite) >= 4).length,
  };
}

export function obtenirLivraisonsDuJour(livraisons) {
  return livraisons
    .filter((item) => estAujourdHui(item.datePrevueLivraison))
    .sort((a, b) => {
      const dateA =
        obtenirDateValide(a.datePrevueLivraison)?.getTime() || 0;

      const dateB =
        obtenirDateValide(b.datePrevueLivraison)?.getTime() || 0;

      return dateA - dateB;
    });
}

export function obtenirDerniereLivraison(livraisons) {
  if (!livraisons.length) return null;

  return [...livraisons].sort((a, b) => {
    const dateA =
      obtenirDateValide(a.dateLivraison)?.getTime() ||
      obtenirDateValide(a.datePrevueLivraison)?.getTime() ||
      0;

    const dateB =
      obtenirDateValide(b.dateLivraison)?.getTime() ||
      obtenirDateValide(b.datePrevueLivraison)?.getTime() ||
      0;

    return dateB - dateA;
  })[0];
}

export function obtenirCleLivraisonsVues(user) {
  const idLivreur =
    user?.idLivreur ??
    user?.id_livreur ??
    user?.idutilisateur ??
    user?.idUtilisateur ??
    user?.id ??
    user?.email ??
    "livreur";

  return `livreur_seen_deliveries_${idLivreur}`;
}

export function lireIdsLivraisonsVues(user) {
  try {
    const key = obtenirCleLivraisonsVues(user);
    const saved = localStorage.getItem(key);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function marquerLivraisonsLivreurCommeVues(livraisons = [], user) {
  try {
    const key = obtenirCleLivraisonsVues(user);
    const anciensIds = lireIdsLivraisonsVues(user);

    const nouveauxIds = livraisons
      .map(normaliserLivraisonLivreur)
      .map((item) => item.id)
      .filter(Boolean)
      .map(String);

    const idsUniques = [...new Set([...anciensIds, ...nouveauxIds])];

    localStorage.setItem(key, JSON.stringify(idsUniques));

    window.dispatchEvent(new Event("livreur-deliveries-seen-updated"));
  } catch (error) {
    console.log("MARK LIVRAISONS SEEN ERROR:", error);
  }
}

export function creerAlertesDashboardLivreur(livraisons = [], user, t) {
  const idsVus = lireIdsLivraisonsVues(user);

  const livraisonsNonTerminees = livraisons.filter(
    (item) => !estLivraisonTerminee(item)
  );

  const nouvellesLivraisons = livraisonsNonTerminees.filter((item) => {
    if (!item.id) return false;
    return !idsVus.includes(String(item.id));
  });

  const livraisonsAujourdhuiNonTerminees = livraisonsNonTerminees.filter(
    (item) => estDateAujourdhui(item.datePrevueLivraison)
  );

  const livraisonsAnciennesNonTerminees = livraisonsNonTerminees.filter(
    (item) => estDateAvantAujourdhui(item.datePrevueLivraison)
  );

  const alertes = [];

  if (nouvellesLivraisons.length > 0) {
    alertes.push({
      type: "danger",
      message:
        nouvellesLivraisons.length === 1
          ? t.newDeliveryAlert || "1 nouvelle livraison vient d’être assignée."
          : `${nouvellesLivraisons.length} ${
              t.newDeliveriesAlert ||
              "nouvelles livraisons viennent d’être assignées."
            }`,
    });
  }

  if (livraisonsAujourdhuiNonTerminees.length > 0) {
    alertes.push({
      type: "danger",
      message:
        livraisonsAujourdhuiNonTerminees.length === 1
          ? t.todayUnfinishedDeliveryAlert ||
            "1 livraison prévue aujourd’hui n’est pas encore terminée."
          : `${livraisonsAujourdhuiNonTerminees.length} ${
              t.todayUnfinishedDeliveriesAlert ||
              "livraisons prévues aujourd’hui ne sont pas encore terminées."
            }`,
    });
  }

  if (livraisonsAnciennesNonTerminees.length > 0) {
    alertes.push({
      type: "danger",
      message:
        livraisonsAnciennesNonTerminees.length === 1
          ? t.oldUnfinishedDeliveryAlert ||
            "1 livraison d’une date précédente n’est pas encore terminée."
          : `${livraisonsAnciennesNonTerminees.length} ${
              t.oldUnfinishedDeliveriesAlert ||
              "livraisons de dates précédentes ne sont pas encore terminées."
            }`,
    });
  }

  return alertes;
}

export function estLivraisonEnRetard(livraison) {
  return (
    !estLivraisonTerminee(livraison) &&
    estDateAvantAujourdhui(livraison?.datePrevueLivraison)
  );
}