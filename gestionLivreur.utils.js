export function obtenirLangueGestionLivreur(languageContext, translations) {
  const language = languageContext?.language || languageContext?.lang;

  if (translations[language]) {
    return language;
  }

  try {
    const savedLanguage =
      localStorage.getItem("language") ||
      localStorage.getItem("delivery_admin_language");

    if (translations[savedLanguage]) {
      return savedLanguage;
    }
  } catch {
    return "fr";
  }

  return "fr";
}

export function analyserDisponibilite(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (
    value === true ||
    value === 1 ||
    value === "1" ||
    String(value).toLowerCase() === "true" ||
    String(value).toLowerCase() === "disponible" ||
    String(value).toLowerCase() === "available"
  ) {
    return true;
  }

  if (
    value === false ||
    value === 0 ||
    value === "0" ||
    String(value).toLowerCase() === "false" ||
    String(value).toLowerCase() === "indisponible" ||
    String(value).toLowerCase() === "unavailable"
  ) {
    return false;
  }

  return null;
}

export function normaliserLivreur(item) {
  const id =
    item?.idutilisateur ??
    item?.idUtilisateur ??
    item?.id_utilisateur ??
    item?.id_livreur ??
    item?.idLivreur ??
    item?.id ??
    "";

  const nom = item?.nom ?? item?.name ?? item?.lastName ?? "";
  const prenom = item?.prenom ?? item?.firstName ?? item?.firstname ?? "";

  return {
    id,
    nom: String(nom || "").trim(),
    prenom: String(prenom || "").trim(),
    email: String(item?.email || "").trim(),
    role: item?.role || "livreur",
    disponible: analyserDisponibilite(item?.disponible ?? item?.available),
  };
}

export function normaliserLivraisonSansLivreur(item) {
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
    priorite: item?.priorite ?? null,
    typeVehicule: item?.typeVehicule ?? item?.type_vehicule ?? "",
    datePrevueLivraison:
      item?.datePrevueLivraison ??
      item?.date_prevue_livraison ??
      item?.datePrevue ??
      "",
    description: item?.description ?? "",
    statut: item?.statut ?? "",
  };
}

export function obtenirNomCompletLivreur(livreur, t) {
  const fullName = `${livreur?.nom || ""} ${livreur?.prenom || ""}`.trim();
  return fullName || t.unknown;
}

export function obtenirLibelleStatutLivreur(disponible, t) {
  if (disponible === true) return t.available;
  if (disponible === false) return t.unavailable;

  return t.unknown;
}

export function obtenirIconeStatutLivreur(disponible) {
  if (disponible === true) return "check";
  if (disponible === false) return "x";

  return "help";
}

export function obtenirClasseStatutLivreur(disponible) {
  if (disponible === true) return "available";
  if (disponible === false) return "unavailable";

  return "unknown";
}

export function filtrerEtTrierLivreurs(livreurs, recherche, t) {
  const keyword = recherche.trim().toLowerCase();

  return livreurs
    .filter((livreur) => {
      if (!keyword) return true;

      return (
        String(livreur.nom).toLowerCase().includes(keyword) ||
        String(livreur.prenom).toLowerCase().includes(keyword) ||
        String(livreur.email).toLowerCase().includes(keyword)
      );
    })
    .sort((a, b) => {
      const statusA =
        a.disponible === true ? 0 : a.disponible === false ? 1 : 2;

      const statusB =
        b.disponible === true ? 0 : b.disponible === false ? 1 : 2;

      return (
        statusA - statusB ||
        obtenirNomCompletLivreur(a, t).localeCompare(
          obtenirNomCompletLivreur(b, t)
        )
      );
    });
}

export function calculerStatistiquesLivreurs(livreurs) {
  return {
    total: livreurs.length,
    available: livreurs.filter((item) => item.disponible === true).length,
    unavailable: livreurs.filter((item) => item.disponible === false).length,
    unknown: livreurs.filter((item) => item.disponible === null).length,
  };
}

export function formaterDateSimple(value) {
  if (!value || value === "0000-00-00 00:00:00") return "—";

  const date = new Date(String(value).replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("fr-FR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}