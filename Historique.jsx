import Layout from "../../components/layout/Layout";

import EnteteHistorique from "../../components/livraison/EnteteHistorique";
import CartesStatistiquesHistorique from "../../components/livraison/CartesStatistiquesHistorique";
import TableauHistorique from "../../components/livraison/TableauHistorique";
import ModaleDetailLivraison from "../../components/livraison/ModaleDetailLivraison";
import {
  AlerteHistorique,
  ChargementHistorique,
} from "../../components/livraison/EtatHistorique";

import { useLanguage } from "../../hooks/useLanguage";
import { useHistoriqueLivraison } from "../../hooks/useHistoriqueLivraison";

import historiqueTranslations from "../../i18n/historique.translate";

import "../../styles/historique.css";

function getLanguage(languageContext) {
  const language = languageContext?.language || languageContext?.lang;

  if (historiqueTranslations[language]) {
    return language;
  }

  try {
    const savedLanguage =
      localStorage.getItem("language") ||
      localStorage.getItem("delivery_admin_language");

    if (historiqueTranslations[savedLanguage]) {
      return savedLanguage;
    }
  } catch {
    return "fr";
  }

  return "fr";
}

function Historique() {
  const languageContext = useLanguage();
  const language = getLanguage(languageContext);
  const t = historiqueTranslations[language] || historiqueTranslations.fr;

  const {
    historique,
    livraisonSelectionnee,
    chargement,
    messageErreur,
    derniereDateLivraison,
    dernierVehicule,
    ouvrirDetailLivraison,
    fermerDetailLivraison,
  } = useHistoriqueLivraison({ language, t });

  return (
    <Layout>
      <main className="historique-page">
        <EnteteHistorique t={t} />

        <CartesStatistiquesHistorique
          total={historique.length}
          derniereDateLivraison={derniereDateLivraison}
          dernierVehicule={dernierVehicule}
          t={t}
        />

        <AlerteHistorique message={messageErreur} />

        {chargement ? (
          <ChargementHistorique />
        ) : (
          <TableauHistorique
            historique={historique}
            language={language}
            t={t}
            onVoirDetails={ouvrirDetailLivraison}
          />
        )}

        <ModaleDetailLivraison
          livraison={livraisonSelectionnee}
          language={language}
          t={t}
          onClose={fermerDetailLivraison}
        />
      </main>
    </Layout>
  );
}

export default Historique;