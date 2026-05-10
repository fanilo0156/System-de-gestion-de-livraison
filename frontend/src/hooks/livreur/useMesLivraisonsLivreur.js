import { useCallback, useEffect, useMemo, useState } from "react";

import * as livraisonApi from "../../api/livraison.api";

import { getPayload, getList } from "../../utils/apiResponse";
import { normalizeStatus } from "../../utils/formatStatus";

import {
  estAujourdHui,
  estDateAvantAujourdhui,
  estLivraisonTerminee,
  normaliserLivraisonLivreur,
  obtenirDateValide,
} from "../../utils/livreur/livreurLivraison.utils";

function estLivraisonEnRetard(livraison) {
  return (
    !estLivraisonTerminee(livraison) &&
    estDateAvantAujourdhui(livraison?.datePrevueLivraison)
  );
}

function obtenirStatutSuivant(statutActuel) {
  const statutNormalise = normalizeStatus(statutActuel);

  if (statutNormalise === "pending") {
    return "en_cours";
  }

  if (statutNormalise === "transit") {
    return "livre";
  }

  return null;
}

function obtenirMessageSuccesStatut(nouveauStatut, t) {
  if (nouveauStatut === "en_cours") {
    return t.statusInProgressSuccess || "La livraison est maintenant en cours.";
  }

  if (nouveauStatut === "livre") {
    return t.statusDeliveredSuccess || "La livraison est marquée comme livrée.";
  }

  return t.statusUpdateSuccess || "Statut mis à jour avec succès.";
}

async function appelerUpdateStatutApi(idLivraison, statut) {
  const updateFn =
    livraisonApi.updateStatutLivraisonApi ||
    livraisonApi.updateLivraisonStatutApi ||
    livraisonApi.updateStatutApi;

  if (!updateFn) {
    throw new Error(
      "Fonction API introuvable: updateStatutLivraisonApi / updateLivraisonStatutApi / updateStatutApi"
    );
  }

  try {
    return await updateFn(idLivraison, statut);
  } catch (error) {
    /**
     * Fallback raha ny fonction API-nao mandray payload object:
     * updateFn(idLivraison, { statut })
     */
    if (error?.response?.status === 400 || error?.response?.status === 422) {
      return await updateFn(idLivraison, { statut });
    }

    throw error;
  }
}

export function useMesLivraisonsLivreur(t) {
  const [livraisons, setLivraisons] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState("all");

  const [livraisonSelectionnee, setLivraisonSelectionnee] = useState(null);

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [idMiseAJour, setIdMiseAJour] = useState(null);

  const [derniereMiseAJour, setDerniereMiseAJour] = useState(new Date());

  const chargerLivraisons = useCallback(
    async (options = {}) => {
      const silent = options?.silent === true;

      try {
        if (!silent) {
          setChargement(true);
        }

        setErreur("");

        if (!livraisonApi.getLivraisonsApi) {
          throw new Error("Fonction API introuvable: getLivraisonsApi");
        }

        const response = await livraisonApi.getLivraisonsApi();
        const payload = getPayload(response);

        const liste = getList(payload, ["livraisons", "data", "result"])
          .map(normaliserLivraisonLivreur)
          .filter((item) => item.id)
          /**
           * Mes livraisons = livraisons encore à traiter.
           * Les livraisons déjà livrées iront dans Historique.
           */
          .filter((item) => !estLivraisonTerminee(item));

        setLivraisons(liste);
        setDerniereMiseAJour(new Date());
      } catch (error) {
        console.log(
          "MES LIVRAISONS LIVREUR ERROR:",
          error.response?.data || error.message
        );

        if (!silent) {
          setLivraisons([]);
          setErreur(
            error.response?.data?.message ||
              error.response?.data?.error ||
              t.loadError ||
              "Impossible de charger vos livraisons."
          );
        }
      } finally {
        if (!silent) {
          setChargement(false);
        }
      }
    },
    [t]
  );

  useEffect(() => {
    chargerLivraisons();
  }, [chargerLivraisons]);

  const statistiques = useMemo(() => {
    return {
      total: livraisons.length,

      pending: livraisons.filter(
        (item) => normalizeStatus(item.statut) === "pending"
      ).length,

      transit: livraisons.filter(
        (item) => normalizeStatus(item.statut) === "transit"
      ).length,

      today: livraisons.filter((item) =>
        estAujourdHui(item.datePrevueLivraison)
      ).length,

      late: livraisons.filter((item) => estLivraisonEnRetard(item)).length,
    };
  }, [livraisons]);

  const livraisonsAffichees = useMemo(() => {
    const keyword = recherche.trim().toLowerCase();

    return livraisons
      .filter((livraison) => {
        const statutNormalise = normalizeStatus(livraison.statut);

        const matchFiltre =
          filtre === "all" ||
          statutNormalise === filtre ||
          (filtre === "today" &&
            estAujourdHui(livraison.datePrevueLivraison)) ||
          (filtre === "late" && estLivraisonEnRetard(livraison));

        const matchRecherche =
          !keyword ||
          String(livraison.id || "")
            .toLowerCase()
            .includes(keyword) ||
          String(livraison.nomLivraison || "")
            .toLowerCase()
            .includes(keyword) ||
          String(livraison.destination || "")
            .toLowerCase()
            .includes(keyword) ||
          String(livraison.produits || "")
            .toLowerCase()
            .includes(keyword) ||
          String(livraison.typeVehicule || "")
            .toLowerCase()
            .includes(keyword);

        return matchFiltre && matchRecherche;
      })
      .sort((a, b) => {
        /**
         * En retard: afficher d’abord les plus anciennes.
         */
        if (filtre === "late") {
          const dateA = obtenirDateValide(a.datePrevueLivraison)?.getTime() || 0;
          const dateB = obtenirDateValide(b.datePrevueLivraison)?.getTime() || 0;

          return dateA - dateB;
        }

        /**
         * Toutes: mettre les retards en haut, puis aujourd’hui,
         * puis le reste par date prévue.
         */
        const lateA = estLivraisonEnRetard(a) ? 1 : 0;
        const lateB = estLivraisonEnRetard(b) ? 1 : 0;

        if (lateA !== lateB) {
          return lateB - lateA;
        }

        const todayA = estAujourdHui(a.datePrevueLivraison) ? 1 : 0;
        const todayB = estAujourdHui(b.datePrevueLivraison) ? 1 : 0;

        if (todayA !== todayB) {
          return todayB - todayA;
        }

        const dateA = obtenirDateValide(a.datePrevueLivraison)?.getTime() || 0;
        const dateB = obtenirDateValide(b.datePrevueLivraison)?.getTime() || 0;

        return dateA - dateB;
      });
  }, [livraisons, filtre, recherche]);

  function ouvrirDetail(livraison) {
    setLivraisonSelectionnee(livraison);
  }

  function fermerDetail() {
    setLivraisonSelectionnee(null);
  }

  async function mettreAJourStatutRapide(livraison) {
    const idLivraison = livraison?.id;

    if (!idLivraison) {
      setErreur(t.invalidDelivery || "Livraison invalide.");
      return;
    }

    const nouveauStatut = obtenirStatutSuivant(livraison.statut);

    if (!nouveauStatut) {
      setErreur(
        t.statusNotAllowed ||
          "Aucune mise à jour rapide disponible pour ce statut."
      );
      return;
    }

    try {
      setIdMiseAJour(idLivraison);
      setErreur("");
      setSucces("");

      await appelerUpdateStatutApi(idLivraison, nouveauStatut);

      setLivraisons((prev) =>
        prev
          .map((item) =>
            String(item.id) === String(idLivraison)
              ? { ...item, statut: nouveauStatut }
              : item
          )
          .filter((item) => !estLivraisonTerminee(item))
      );

      setSucces(obtenirMessageSuccesStatut(nouveauStatut, t));

      await chargerLivraisons({ silent: true });
    } catch (error) {
      console.log(
        "UPDATE STATUT RAPIDE ERROR:",
        error.response?.data || error.message
      );

      setErreur(
        error.response?.data?.message ||
          error.response?.data?.error ||
          t.updateError ||
          "Impossible de mettre à jour le statut."
      );
    } finally {
      setIdMiseAJour(null);
    }
  }

  return {
    recherche,
    filtre,
    livraisons,
    livraisonsAffichees,
    livraisonSelectionnee,
    statistiques,
    chargement,
    erreur,
    succes,
    idMiseAJour,
    derniereMiseAJour,

    setRecherche,
    setFiltre,
    ouvrirDetail,
    fermerDetail,

    chargerLivraisons,
    mettreAJourStatutRapide,
  };
}