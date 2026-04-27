export function normalizeLivraison(item) {
  const statut = String(
    item?.statut || item?.status || "en_attente"
  ).toLowerCase();

  const priorite = Number(
    item?.priorite ?? item?.priority ?? item?.niveauPriorite ?? 3
  );

  return {
    id: item?.idlivraison || item?.idLivraison || item?.id || item?.numero || "-",
    
    livreur:
    item?.nomLivreur ||
    item?.livreur ||
    item?.nom_livreur ||
    null,

    nomLivraison:
      item?.nomLivraison || item?.nom_livraison || item?.nom || "-",

    destination:
      item?.destination || item?.dest || item?.adresse_livraison || "-",

    produits: item?.produits || item?.nomProduit || "-",

    quantite: item?.quantite || item?.totalQuantite || "-",

    statut,
    priorite,

    date:
      item?.datePrevueLivraison ||
      item?.date_prevue_livraison ||
      item?.date_livraison ||
      item?.dateLivraison ||
      item?.created_at ||
      item?.date ||
      null,
  };


}