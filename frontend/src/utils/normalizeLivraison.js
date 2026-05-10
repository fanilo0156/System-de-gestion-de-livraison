export function normalizeLivraison(item = {}) {
  const id =
    item.id ??
    item.idlivraison ??
    item.idLivraison ??
    item.id_livraison ??
    "";

  return {
    id,

    idlivraison: id,

    nomLivraison:
      item.nomLivraison ??
      item.nom_livraison ??
      item.nom ??
      item.titre ??
      "",

    destination: item.destination ?? "",

    produits: item.produits ?? item.produit ?? "",

    quantite:
      item.quantite ??
      item.quantites ??
      item.totalQuantite ??
      item.total_quantite ??
      "",

    poids:
      item.poids ??
      item.poidsTotal ??
      item.poids_total ??
      "",

    priorite:
      item.priorite ??
      item.priority ??
      1,

    statut:
      item.statut ??
      item.status ??
      "en_attente",

    score:
      item.score ??
      item.priorityScore ??
      item.priority_score ??
      item.scorePriorite ??
      item.score_priorite ??
      "",

    typeVehicule:
      item.typeVehicule ??
      item.type_vehicule ??
      item.vehicule ??
      item.vehicleType ??
      item.type_transport ??
      "",

    date:
      item.datePrevueLivraison ??
      item.date_prevue_livraison ??
      item.datePrevue ??
      item.date ??
      "",

    datePrevueLivraison:
      item.datePrevueLivraison ??
      item.date_prevue_livraison ??
      item.datePrevue ??
      item.date ??
      "",

    dateCreation:
      item.dateCreation ??
      item.date_creation ??
      item.createdAt ??
      item.created_at ??
      "",

    dateHeureLivraison:
      item.dateHeureLivraison ??
      item.date_heure_livraison ??
      "",

    description: item.description ?? "",

    idLivreur:
      item.idLivreur ??
      item.id_livreur ??
      item.idutilisateur ??
      item.idUtilisateur ??
      "",

    nomLivreur:
      item.nomLivreur ??
      item.livreurNom ??
      item.nom_livreur ??
      "",
  };
}