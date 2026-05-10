import { useCallback, useEffect, useMemo, useState } from "react";

import * as livraisonApi from "../../api/livraison.api";

import { getPayload, getList } from "../../utils/apiResponse";
import { normalizeStatus } from "../../utils/formatStatus";

import {
  estAujourdHui,
  estLivraisonTerminee,
  normaliserLivraisonLivreur,
  obtenirDateValide,
} from "../../utils/livreur/livreurLivraison.utils";

function obtenirDateReferenceHistorique(livraison) {
  return (
    livraison?.dateLivraison ||
    livraison?.datePrevueLivraison ||
    livraison?.dateCreation ||
    livraison?.createdAt ||
    ""
  );
}

function estCetteSemaine(value) {
  const date = obtenirDateValide(value);
  if (!date) return false;

  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const day = startOfToday.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfToday.getDate() + diffToMonday);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);

  return date >= startOfWeek && date < endOfWeek;
}

function estCeMois(value) {
  const date = obtenirDateValide(value);
  if (!date) return false;

  const now = new Date();

  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  );
}

async function appelerHistoriqueApi() {
  const fetchFn =
    livraisonApi.getHistoriqueLivreurApi ||
    livraisonApi.getLivraisonsHistoriqueApi ||
    livraisonApi.getHistoriqueApi ||
    livraisonApi.getLivraisonsApi;

  if (!fetchFn) {
    throw new Error("Fonction API introuvable pour charger l’historique.");
  }

  return await fetchFn();
}

export function useHistoriqueLivreur(t) {
  const [livraisons, setLivraisons] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState("all");

  const [livraisonSelectionnee, setLivraisonSelectionnee] = useState(null);

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [derniereMiseAJour, setDerniereMiseAJour] = useState(new Date());

  const chargerHistorique = useCallback(
    async (options = {}) => {
      const silent = options?.silent === true;

      try {
        if (!silent) {
          setChargement(true);
        }

        setErreur("");

        const response = await appelerHistoriqueApi();
        const payload = getPayload(response);

        const liste = getList(payload, ["livraisons", "historique", "data", "result"])
          .map(normaliserLivraisonLivreur)
          .filter((item) => item.id)
          .filter((item) => estLivraisonTerminee(item))
          .sort((a, b) => {
            const dateA =
              obtenirDateValide(obtenirDateReferenceHistorique(a))?.getTime() ||
              0;

            const dateB =
              obtenirDateValide(obtenirDateReferenceHistorique(b))?.getTime() ||
              0;

            return dateB - dateA;
          });

        setLivraisons(liste);
        setDerniereMiseAJour(new Date());
      } catch (error) {
        console.log(
          "HISTORIQUE LIVREUR ERROR:",
          error.response?.data || error.message
        );

        if (!silent) {
          setLivraisons([]);
          setErreur(
            error.response?.data?.message ||
              error.response?.data?.error ||
              t.loadError ||
              "Impossible de charger l’historique."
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
    chargerHistorique();
  }, [chargerHistorique]);

  const statistiques = useMemo(() => {
    return {
      total: livraisons.length,

      today: livraisons.filter((item) =>
        estAujourdHui(obtenirDateReferenceHistorique(item))
      ).length,

      week: livraisons.filter((item) =>
        estCetteSemaine(obtenirDateReferenceHistorique(item))
      ).length,

      month: livraisons.filter((item) =>
        estCeMois(obtenirDateReferenceHistorique(item))
      ).length,
    };
  }, [livraisons]);

  const livraisonsAffichees = useMemo(() => {
    const keyword = recherche.trim().toLowerCase();

    return livraisons.filter((livraison) => {
      const dateReference = obtenirDateReferenceHistorique(livraison);
      const statutNormalise = normalizeStatus(livraison.statut);

      const matchFiltre =
        filtre === "all" ||
        (filtre === "today" && estAujourdHui(dateReference)) ||
        (filtre === "week" && estCetteSemaine(dateReference)) ||
        (filtre === "month" && estCeMois(dateReference));

      const matchRecherche =
        !keyword ||
        String(livraison.id || "").toLowerCase().includes(keyword) ||
        String(livraison.nomLivraison || "").toLowerCase().includes(keyword) ||
        String(livraison.destination || "").toLowerCase().includes(keyword) ||
        String(livraison.produits || "").toLowerCase().includes(keyword) ||
        String(livraison.typeVehicule || "").toLowerCase().includes(keyword) ||
        String(statutNormalise || "").toLowerCase().includes(keyword);

      return matchFiltre && matchRecherche;
    });
  }, [livraisons, filtre, recherche]);

  function ouvrirDetail(livraison) {
    setLivraisonSelectionnee(livraison);
  }

  function fermerDetail() {
    setLivraisonSelectionnee(null);
  }

  return {
    livraisons,
    livraisonsAffichees,
    livraisonSelectionnee,
    recherche,
    filtre,
    statistiques,
    chargement,
    erreur,
    derniereMiseAJour,

    setRecherche,
    setFiltre,
    ouvrirDetail,
    fermerDetail,
    chargerHistorique,
  };
}