import { useEffect, useMemo, useState } from "react";

import { getLivreursApi } from "../api/livreur.api";
import {
  getLivraisonsSansLivreurApi,
  assignLivreurApi,
} from "../api/livraison.api";

import { obtenirPayload, obtenirListe } from "../utils/reponseApi";

import {
  calculerStatistiquesLivreurs,
  filtrerEtTrierLivreurs,
  normaliserLivreur,
  normaliserLivraisonSansLivreur,
} from "../utils/gestionLivreur.utils";

export function useGestionLivreur(t) {
  const [livreurs, setLivreurs] = useState([]);
  const [livreurSelectionne, setLivreurSelectionne] = useState(null);
  const [recherche, setRecherche] = useState("");

  const [chargement, setChargement] = useState(true);
  const [messageErreur, setMessageErreur] = useState("");
  const [messageSucces, setMessageSucces] = useState("");

  const [livreurAssignation, setLivreurAssignation] = useState(null);
  const [livraisonsSansLivreur, setLivraisonsSansLivreur] = useState([]);
  const [idLivraisonSelectionnee, setIdLivraisonSelectionnee] = useState("");
  const [chargementAssignation, setChargementAssignation] = useState(false);
  const [assignationEnCours, setAssignationEnCours] = useState(false);

  async function actualiserLivreurs() {
    try {
      setChargement(true);
      setMessageErreur("");

      const response = await getLivreursApi();
      const payload = obtenirPayload(response);

      const liste = obtenirListe(payload, [
        "livreurs",
        "users",
        "utilisateurs",
      ])
        .map(normaliserLivreur)
        .filter((item) => {
          const role = String(item.role || "").toLowerCase();
          return role === "livreur" || role === "driver";
        });

      setLivreurs(liste);
    } catch (error) {
      console.log(
        "GESTION LIVREUR ERROR:",
        error.response?.data || error.message
      );

      setLivreurs([]);
      setMessageErreur(t.error);
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    actualiserLivreurs();
  }, []);

  const livreursAffiches = useMemo(() => {
    return filtrerEtTrierLivreurs(livreurs, recherche, t);
  }, [livreurs, recherche, t]);

  const statistiques = useMemo(() => {
    return calculerStatistiquesLivreurs(livreurs);
  }, [livreurs]);

  async function ouvrirAssignation(livreur) {
    setMessageErreur("");
    setMessageSucces("");

    if (livreur.disponible !== true) {
      setMessageErreur(t.driverUnavailableError);
      return;
    }

    try {
      setLivreurAssignation(livreur);
      setIdLivraisonSelectionnee("");
      setChargementAssignation(true);

      const response = await getLivraisonsSansLivreurApi();
      const payload = obtenirPayload(response);

      const liste = obtenirListe(payload, ["livraisons", "data", "result"])
        .map(normaliserLivraisonSansLivreur)
        .filter((livraison) => livraison.id);

      setLivraisonsSansLivreur(liste);
    } catch (error) {
      console.log(
        "LOAD LIVRAISONS SANS LIVREUR ERROR:",
        error.response?.data || error.message
      );

      setLivraisonsSansLivreur([]);
      setMessageErreur(t.loadDeliveriesError);
    } finally {
      setChargementAssignation(false);
    }
  }

  function fermerAssignation() {
    setLivreurAssignation(null);
    setIdLivraisonSelectionnee("");
    setLivraisonsSansLivreur([]);
    setChargementAssignation(false);
    setAssignationEnCours(false);
  }

  async function confirmerAssignation() {
    if (!livreurAssignation || !idLivraisonSelectionnee) {
      setMessageErreur(t.selectDeliveryError);
      return;
    }

    if (livreurAssignation.disponible !== true) {
      setMessageErreur(t.driverUnavailableError);
      return;
    }

    try {
      setAssignationEnCours(true);
      setMessageErreur("");
      setMessageSucces("");

      await assignLivreurApi(idLivraisonSelectionnee, livreurAssignation.id);

      setMessageSucces(t.assignSuccess);
      fermerAssignation();

      await actualiserLivreurs();
    } catch (error) {
      console.log(
        "ASSIGN LIVREUR ERROR:",
        error.response?.data || error.message
      );

      setMessageErreur(
        error.response?.data?.message ||
          error.response?.data?.error ||
          t.assignError
      );
    } finally {
      setAssignationEnCours(false);
    }
  }

  return {
    livreursAffiches,
    livreurSelectionne,
    recherche,
    chargement,
    messageErreur,
    messageSucces,

    statistiques,

    livreurAssignation,
    livraisonsSansLivreur,
    idLivraisonSelectionnee,
    chargementAssignation,
    assignationEnCours,

    setRecherche,
    ouvrirDetailLivreur: setLivreurSelectionne,
    fermerDetailLivreur: () => setLivreurSelectionne(null),

    actualiserLivreurs,

    ouvrirAssignation,
    fermerAssignation,
    confirmerAssignation,
    setIdLivraisonSelectionnee,
  };
}