import { useCallback, useEffect, useMemo, useState } from "react";

import { getLivraisonsApi } from "../../api/livraison.api";
import { getPayload, getList } from "../../utils/apiResponse";
import { useAuth } from "../useAuth";

import {
  calculerStatistiquesLivreur,
  creerAlertesDashboardLivreur,
  normaliserLivraisonLivreur,
  obtenirDerniereLivraison,
  obtenirLivraisonsDuJour,
} from "../../utils/livreur/livreurLivraison.utils";

export function useLivreurDashboard(t) {
  const { user } = useAuth();

  const [livraisons, setLivraisons] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [derniereMiseAJour, setDerniereMiseAJour] = useState(new Date());

  const chargerDashboard = useCallback(async (options = {}) => {
    const silent = options?.silent === true;

    try {
      if (!silent) {
        setChargement(true);
      }

      setErreur(false);

      const response = await getLivraisonsApi();
      const payload = getPayload(response);

      const liste = getList(payload, ["livraisons", "data", "result"])
        .map(normaliserLivraisonLivreur)
        .filter((item) => item.id);

      console.log("DASHBOARD LIVREUR LISTE:", liste);
      console.log(
        "DASHBOARD LIVREUR ALERT CHECK:",
        liste.map((item) => ({
          id: item.id,
          nom: item.nomLivraison,
          statut: item.statut,
          datePrevueLivraison: item.datePrevueLivraison,
        }))
      );

      setLivraisons(liste);
      setDerniereMiseAJour(new Date());
    } catch (error) {
      console.log(
        "DASHBOARD LIVREUR ERROR:",
        error.response?.data || error.message
      );

      if (!silent) {
        setLivraisons([]);
        setErreur(true);
      }
    } finally {
      if (!silent) {
        setChargement(false);
      }
    }
  }, []);

  useEffect(() => {
    chargerDashboard();
  }, [chargerDashboard]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      chargerDashboard({ silent: true });
    }, 30000);

    return () => clearInterval(intervalId);
  }, [chargerDashboard]);

  const statistiques = useMemo(() => {
    return calculerStatistiquesLivreur(livraisons);
  }, [livraisons]);

  const livraisonsDuJour = useMemo(() => {
    return obtenirLivraisonsDuJour(livraisons);
  }, [livraisons]);

  const derniereLivraison = useMemo(() => {
    return obtenirDerniereLivraison(livraisons);
  }, [livraisons]);

  const alertesDashboard = useMemo(() => {
    const alertes = creerAlertesDashboardLivreur(livraisons, user, t);

    console.log("DASHBOARD LIVREUR ALERTES:", alertes);

    return alertes;
  }, [livraisons, user, t]);

  return {
    livraisons,
    statistiques,
    livraisonsDuJour,
    derniereLivraison,
    alertesDashboard,
    chargement,
    erreur,
    derniereMiseAJour,
    chargerDashboard,
  };
}