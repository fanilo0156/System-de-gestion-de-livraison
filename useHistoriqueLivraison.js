import { useEffect, useMemo, useState } from "react";

import { getHistoriqueLivraisons } from "../api/livraison.api";
import { obtenirPayload, obtenirListe } from "../utils/reponseApi";

import {
  estStatutLivre,
  formaterDateHeure,
  normaliserLivraisonHistorique,
  obtenirLibelleVehicule,
  trierHistoriqueParDate,
} from "../utils/historiqueLivraison.utils";

export function useHistoriqueLivraison({ language, t }) {
  const [historique, setHistorique] = useState([]);
  const [livraisonSelectionnee, setLivraisonSelectionnee] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [messageErreur, setMessageErreur] = useState("");

  useEffect(() => {
    let mounted = true;

    async function chargerHistorique() {
      try {
        setChargement(true);
        setMessageErreur("");

        const response = await getHistoriqueLivraisons();
        const payload = obtenirPayload(response);

        const liste = obtenirListe(payload, ["livraisons"])
          .map(normaliserLivraisonHistorique)
          .filter((item) => estStatutLivre(item.statut));

        if (mounted) {
          setHistorique(liste);
        }
      } catch (error) {
        console.error("Erreur chargement historique:", error);

        if (mounted) {
          setHistorique([]);
          setMessageErreur(t.error);
        }
      } finally {
        if (mounted) {
          setChargement(false);
        }
      }
    }

    chargerHistorique();

    return () => {
      mounted = false;
    };
  }, [t.error]);

  const historiqueTrie = useMemo(() => {
    return trierHistoriqueParDate(historique);
  }, [historique]);

  const derniereDateLivraison = historiqueTrie[0]?.dateHeureLivraison
    ? formaterDateHeure(historiqueTrie[0].dateHeureLivraison, language)
    : "—";

  const dernierVehicule = historiqueTrie[0]?.typeVehicule
    ? obtenirLibelleVehicule(historiqueTrie[0].typeVehicule, t)
    : "—";

  return {
    historique: historiqueTrie,
    livraisonSelectionnee,
    chargement,
    messageErreur,
    derniereDateLivraison,
    dernierVehicule,

    ouvrirDetailLivraison: setLivraisonSelectionnee,
    fermerDetailLivraison: () => setLivraisonSelectionnee(null),
  };
}