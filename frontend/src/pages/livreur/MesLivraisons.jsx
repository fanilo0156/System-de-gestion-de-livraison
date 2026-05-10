import { useEffect } from "react";

import Layout from "../../components/layout/Layout";

import MesLivraisonsHeader from "../../components/livreur/mesLivraisons/MesLivraisonsHeader";
import MesLivraisonsToolbar from "../../components/livreur/mesLivraisons/MesLivraisonsToolbar";
import MesLivraisonsTable from "../../components/livreur/mesLivraisons/MesLivraisonsTable";
import MesLivraisonsDetailModal from "../../components/livreur/mesLivraisons/MesLivraisonsDetailModal";

import {
  MesLivraisonsError,
  MesLivraisonsLoading,
  MesLivraisonsSuccess,
} from "../../components/livreur/mesLivraisons/MesLivraisonsState";

import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { useMesLivraisonsLivreur } from "../../hooks/livreur/useMesLivraisonsLivreur";

import { marquerLivraisonsLivreurCommeVues } from "../../utils/livreur/livreurLivraison.utils";

import mesLivraisonsLivreurTranslations from "../../i18n/livreur/mesLivraisonsLivreur.translations";

import "../../styles/admin.css";
import "../../styles/livreur/livreurCommon.css";
import "../../styles/livreur/mesLivraisons.css";

function MesLivraisons() {
  const { user } = useAuth();

  const languageContext = useLanguage();
  const language = languageContext?.language || languageContext?.lang || "fr";

  const t =
    mesLivraisonsLivreurTranslations[language] ||
    mesLivraisonsLivreurTranslations.fr;

  const {
    recherche,
    filtre,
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
  } = useMesLivraisonsLivreur(t);

  useEffect(() => {
    if (
      !chargement &&
      !erreur &&
      Array.isArray(livraisonsAffichees) &&
      livraisonsAffichees.length > 0
    ) {
      marquerLivraisonsLivreurCommeVues(livraisonsAffichees, user);
    }
  }, [chargement, erreur, livraisonsAffichees, user]);

  return (
    <Layout>
      <div className="admin-dashboard livreur-deliveries-page">
        <MesLivraisonsHeader
          t={t}
          language={language}
          chargement={chargement}
          derniereMiseAJour={derniereMiseAJour}
          onRefresh={chargerLivraisons}
        />

        <div className="dashboard-card">
          <MesLivraisonsToolbar
            t={t}
            recherche={recherche}
            setRecherche={setRecherche}
            filtre={filtre}
            setFiltre={setFiltre}
            statistiques={statistiques}
          />
        </div>

        {chargement && <MesLivraisonsLoading t={t} />}

        <MesLivraisonsError message={erreur} />
        <MesLivraisonsSuccess message={succes} />

        {!chargement && (
          <MesLivraisonsTable
            livraisons={livraisonsAffichees}
            t={t}
            language={language}
            idMiseAJour={idMiseAJour}
            onVoir={ouvrirDetail}
            onUpdateStatut={mettreAJourStatutRapide}
          />
        )}

        <MesLivraisonsDetailModal
          livraison={livraisonSelectionnee}
          t={t}
          language={language}
          onClose={fermerDetail}
        />
      </div>
    </Layout>
  );
}

export default MesLivraisons;