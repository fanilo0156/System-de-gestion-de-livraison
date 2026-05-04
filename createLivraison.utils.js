export function createInitialForm() {
  return {
    nomLivraison: "",
    destination: "",
    priorite: 3,
    datePrevueLivraison: "",
    description: "",
  };
}

export function createInitialFeedback() {
  return {
    loading: false,
    success: false,
    error: false,
    message: "",
  };
}

export function createProductRow() {
  return {
    rowId: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    idProduit: "",
    quantite: 1,
  };
}

export function priorityOptions(t) {
  return [
    { value: 5, label: t.priorityVeryUrgent },
    { value: 4, label: t.priorityUrgent },
    { value: 3, label: t.priorityNormal },
    { value: 2, label: t.priorityLow },
    { value: 1, label: t.priorityVeryLow },
  ];
}

export function getIdLivraisonFromResponse(data) {
  return (
    data?.idLivraison ||
    data?.idlivraison ||
    data?.id ||
    data?.livraison?.idlivraison ||
    data?.livraison?.idLivraison ||
    data?.livraison?.id ||
    data?.data?.idlivraison ||
    data?.data?.idLivraison ||
    data?.data?.id
  );
}

export function isLivreurDisponible(livreur) {
  const disponible =
    livreur?.disponible ??
    livreur?.available ??
    livreur?.isDisponible;

  return (
    disponible === 1 ||
    disponible === "1" ||
    disponible === true ||
    String(disponible).toLowerCase() === "true" ||
    String(disponible).toLowerCase() === "disponible" ||
    String(disponible).toLowerCase() === "available"
  );
}

export function normalizeLivreur(livreur) {
  return {
    id:
      livreur?.idutilisateur ??
      livreur?.idUtilisateur ??
      livreur?.id_utilisateur ??
      livreur?.idLivreur ??
      livreur?.id_livreur ??
      livreur?.id ??
      "",

    nom: String(livreur?.nom ?? livreur?.name ?? "").trim(),

    prenom: String(
      livreur?.prenom ??
        livreur?.firstName ??
        livreur?.firstname ??
        ""
    ).trim(),

    email: String(livreur?.email ?? "").trim(),
    role: livreur?.role ?? "livreur",

    disponible:
      livreur?.disponible ??
      livreur?.available ??
      livreur?.isDisponible,
  };
}

export function normalizeProduit(produit) {
  return {
    id:
      produit?.idProduit ??
      produit?.idproduit ??
      produit?.id_produit ??
      produit?.id ??
      "",

    nom:
      produit?.nom ??
      produit?.nomProduit ??
      produit?.nom_produit ??
      produit?.libelle ??
      produit?.designation ??
      "",
  };
}

export function buildLivraisonPayload(form, productRows) {
  return {
    nomLivraison: form.nomLivraison.trim(),
    destination: form.destination.trim(),
    priorite: Number(form.priorite),
    datePrevueLivraison: form.datePrevueLivraison,
    description: form.description.trim(),
    produits: productRows.map((row) => ({
      idProduit: Number(row.idProduit),
      quantite: Number(row.quantite),
    })),
  };
}

export function validateCreateLivraisonForm({
  form,
  productRows,
  idLivreur,
  t,
}) {
  const errors = {};
  const productErrors = {};

  if (!form.nomLivraison.trim()) errors.nomLivraison = t.required;
  if (!form.destination.trim()) errors.destination = t.required;
  if (!form.datePrevueLivraison) errors.datePrevueLivraison = t.required;
  if (!form.priorite) errors.priorite = t.required;
  if (!idLivreur) errors.idLivreur = t.driverRequired;

  if (!productRows.length) {
    errors.products = t.atLeastOneProduct;
  }

  productRows.forEach((row) => {
    const rowErrors = {};

    if (!row.idProduit) rowErrors.idProduit = t.productRequired;

    if (!row.quantite || Number(row.quantite) <= 0) {
      rowErrors.quantite = t.quantityError;
    }

    if (Object.keys(rowErrors).length) {
      productErrors[row.rowId] = rowErrors;
    }
  });

  return {
    errors,
    productErrors,
    isValid:
      Object.keys(errors).length === 0 &&
      Object.keys(productErrors).length === 0,
  };
}