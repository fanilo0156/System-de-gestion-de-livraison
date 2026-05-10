import { useCallback, useEffect, useState } from "react";

import * as livraisonApi from "../api/livraison.api";

function extraireLivraisonPrioritaire(payload) {
  if (!payload) return null;

  if (Array.isArray(payload)) {
    return payload[0] || null;
  }

  if (Array.isArray(payload.data)) {
    return payload.data[0] || null;
  }

  if (payload.data && typeof payload.data === "object") {
    return payload.data;
  }

  if (payload.livraison && typeof payload.livraison === "object") {
    return payload.livraison;
  }

  if (payload.result && typeof payload.result === "object") {
    return payload.result;
  }

  return null;
}

function normaliserLivraisonPrioritaire(item) {
  if (!item) return null;

  return {
    id:
      item.id ??
      item.idlivraison ??
      item.idLivraison ??
      item.id_livraison ??
      "",

    idLivreur:
      item.idLivreur ??
      item.id_livreur ??
      item.idutilisateur ??
      item.idUtilisateur ??
      "",

    nomLivraison:
      item.nomLivraison ??
      item.nom_livraison ??
      item.nom ??
      item.titre ??
      "",

    destination: item.destination ?? "",
    statut: item.statut ?? "en_attente",
    priorite: item.priorite ?? 1,

    score:
      item.score ??
      item.priorityScore ??
      item.priority_score ??
      item.scorePriorite ??
      item.score_priorite ??
      null,

    poids:
      item.poids ??
      item.poidsTotal ??
      item.poids_total ??
      null,

    typeVehicule:
      item.typeVehicule ??
      item.type_vehicule ??
      item.vehicule ??
      item.vehicleType ??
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

    produits: item.produits ?? "",
    quantite: item.quantite ?? "",
    description: item.description ?? "",
  };
}

export function useLivraisonPrioritaire() {
  const [livraisonPrioritaire, setLivraisonPrioritaire] = useState(null);
  const [chargementPrioritaire, setChargementPrioritaire] = useState(false);
  const [erreurPrioritaire, setErreurPrioritaire] = useState("");

  const chargerLivraisonPrioritaire = useCallback(async () => {
    try {
      setChargementPrioritaire(true);
      setErreurPrioritaire("");

      if (!livraisonApi.getNextLivraisonApi) {
        throw new Error("Fonction API manquante: getNextLivraisonApi");
      }

      const response = await livraisonApi.getNextLivraisonApi();
      const payload = response.data;

      const rawLivraison = extraireLivraisonPrioritaire(payload);
      const livraison = normaliserLivraisonPrioritaire(rawLivraison);

      console.log("LIVRAISON PRIORITAIRE RAW:", rawLivraison);
      console.log("LIVRAISON PRIORITAIRE NORMALISÉE:", livraison);

      setLivraisonPrioritaire(livraison);
    } catch (error) {
      console.log(
        "LIVRAISON PRIORITAIRE ERROR:",
        error.response?.data || error.message
      );

      setLivraisonPrioritaire(null);

      if (error.response?.status === 404) {
        setErreurPrioritaire("");
      } else {
        setErreurPrioritaire(
          error.response?.data?.message ||
            "Impossible de charger la livraison prioritaire."
        );
      }
    } finally {
      setChargementPrioritaire(false);
    }
  }, []);

  useEffect(() => {
    chargerLivraisonPrioritaire();
  }, [chargerLivraisonPrioritaire]);

  return {
    livraisonPrioritaire,
    chargementPrioritaire,
    erreurPrioritaire,
    chargerLivraisonPrioritaire,
  };
}