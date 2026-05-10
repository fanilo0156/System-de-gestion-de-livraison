import { useNavigate } from "react-router-dom";

import Layout from "../../components/layout/Layout";

import LivreurDashboardHeader from "../../components/livreur/dashboard/LivreurDashboardHeader";
import LivreurDashboardStats from "../../components/livreur/dashboard/LivreurDashboardStats";
import LivreurDashboardPanels from "../../components/livreur/dashboard/LivreurDashboardPanels";

import LivraisonPrioritaireCard from "../../components/livraison/LivraisonPrioritaireCard";

import {
  LivreurDashboardEmpty,
  LivreurDashboardError,
  LivreurDashboardLoading,
} from "../../components/livreur/dashboard/LivreurDashboardState";

import { useLanguage } from "../../hooks/useLanguage";
import { useLivreurDashboard } from "../../hooks/livreur/useLivreurDashboard";
import { useLivraisonPrioritaire } from "../../hooks/useLivraisonPrioritaire";

import livreurDashboardTranslations from "../../i18n/livreur/livreurDashboard.translations";

import "../../styles/admin.css";
import "../../styles/livreur/livreurCommon.css";
import "../../styles/livreur/livreurDashboard.css";

function DashboardLivreur() {
  const navigate = useNavigate();

  const languageContext = useLanguage();
  const language = languageContext?.language || languageContext?.lang || "fr";

  const t =
    livreurDashboardTranslations[language] ||
    livreurDashboardTranslations.fr;

  const {
    livraisons,
    statistiques,
    livraisonsDuJour,
    derniereLivraison,
    alertesDashboard,
    chargement,
    erreur,
    derniereMiseAJour,
    chargerDashboard,
  } = useLivreurDashboard(t);

  const {
    livraisonPrioritaire,
    chargementPrioritaire,
    erreurPrioritaire,
    chargerLivraisonPrioritaire,
  } = useLivraisonPrioritaire();

  function refreshLivreurDashboard() {
    chargerDashboard();
    chargerLivraisonPrioritaire();
  }

  return (
    <Layout>
      <div className="admin-dashboard livreur-dashboard-page">
        <LivreurDashboardHeader
          t={t}
          language={language}
          derniereMiseAJour={derniereMiseAJour}
          chargement={chargement}
          alertesDashboard={alertesDashboard}
          onRefresh={refreshLivreurDashboard}
          onGoToDeliveries={() => navigate("/livreur/mes-livraisons")}
        />

        {chargement && <LivreurDashboardLoading t={t} />}

        {erreur && <LivreurDashboardError t={t} />}

        {!chargement && !erreur && livraisons.length === 0 ? (
          <LivreurDashboardEmpty t={t} />
        ) : (
          <>
            <LivreurDashboardStats statistiques={statistiques} t={t} />

            <LivraisonPrioritaireCard
              livraison={livraisonPrioritaire}
              loading={chargementPrioritaire}
              error={erreurPrioritaire}
              onRefresh={chargerLivraisonPrioritaire}
            />

            <LivreurDashboardPanels
              livraisonsDuJour={livraisonsDuJour}
              derniereLivraison={derniereLivraison}
              t={t}
              language={language}
              onRefresh={refreshLivreurDashboard}
            />
          </>
        )}
      </div>
    </Layout>
  );
}

export default DashboardLivreur;