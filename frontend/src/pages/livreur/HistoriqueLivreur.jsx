import Layout from "../../components/layout/Layout";

import HistoriqueLivreurHeader from "../../components/livreur/historique/HistoriqueLivreurHeader";
import HistoriqueLivreurStats from "../../components/livreur/historique/HistoriqueLivreurStats";
import HistoriqueLivreurToolbar from "../../components/livreur/historique/HistoriqueLivreurToolbar";
import HistoriqueLivreurTable from "../../components/livreur/historique/HistoriqueLivreurTable";
import HistoriqueLivreurDetailModal from "../../components/livreur/historique/HistoriqueLivreurDetailModal";

import {
  HistoriqueLivreurError,
  HistoriqueLivreurLoading,
} from "../../components/livreur/historique/HistoriqueLivreurState";

import { useLanguage } from "../../hooks/useLanguage";
import { useHistoriqueLivreur } from "../../hooks/livreur/useHistoriqueLivreur";

import historiqueLivreurTranslations from "../../i18n/livreur/historiqueLivreur.translations";

import "../../styles/admin.css";
import "../../styles/livreur/livreurCommon.css";
import "../../styles/livreur/historiqueLivreur.css";

function HistoriqueLivreur() {
  const languageContext = useLanguage();
  const language = languageContext?.language || languageContext?.lang || "fr";

  const t =
    historiqueLivreurTranslations[language] ||
    historiqueLivreurTranslations.fr;

  const {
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
  } = useHistoriqueLivreur(t);

  return (
    <Layout>
      <div className="admin-dashboard historique-livreur-page">
        <HistoriqueLivreurHeader
          t={t}
          language={language}
          derniereMiseAJour={derniereMiseAJour}
          chargement={chargement}
          onRefresh={chargerHistorique}
        />

        <HistoriqueLivreurStats statistiques={statistiques} t={t} />

        <div className="dashboard-card">
          <HistoriqueLivreurToolbar
            t={t}
            recherche={recherche}
            setRecherche={setRecherche}
            filtre={filtre}
            setFiltre={setFiltre}
            statistiques={statistiques}
          />
        </div>

        {chargement && <HistoriqueLivreurLoading t={t} />}
        <HistoriqueLivreurError message={erreur} />

        {!chargement && (
          <HistoriqueLivreurTable
            livraisons={livraisonsAffichees}
            t={t}
            language={language}
            chargement={chargement}
            onVoir={ouvrirDetail}
          />
        )}

        <HistoriqueLivreurDetailModal
          livraison={livraisonSelectionnee}
          t={t}
          language={language}
          onClose={fermerDetail}
        />
      </div>
    </Layout>
  );
}

export default HistoriqueLivreur;