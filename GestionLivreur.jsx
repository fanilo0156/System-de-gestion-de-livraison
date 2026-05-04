import Layout from "../../components/layout/Layout";

import EnteteGestionLivreur from "../../components/livreur/EnteteGestionLivreur";
import CartesStatistiquesLivreur from "../../components/livreur/CartesStatistiquesLivreur";
import BarreRechercheLivreur from "../../components/livreur/BarreRechercheLivreur";
import TableauLivreurs from "../../components/livreur/TableauLivreurs";
import ModaleDetailLivreur from "../../components/livreur/ModaleDetailLivreur";
import ModaleAssignationLivreur from "../../components/livreur/ModaleAssignationLivreur";

import {
  AlerteLivreur,
  ChargementLivreurs,
  MessageSuccesLivreur,
} from "../../components/livreur/EtatsGestionLivreur";

import { useLanguage } from "../../hooks/useLanguage";
import { useGestionLivreur } from "../../hooks/useGestionLivreur";

import livreurTranslations from "../../i18n/gestion_livreur";

import { obtenirLangueGestionLivreur } from "../../utils/gestionLivreur.utils";

import "../../styles/gestion_livreur.css";

function GestionLivreur() {
  const languageContext = useLanguage();
  const language = obtenirLangueGestionLivreur(
    languageContext,
    livreurTranslations
  );

  const t = livreurTranslations[language] || livreurTranslations.fr;

  const {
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
    ouvrirDetailLivreur,
    fermerDetailLivreur,

    actualiserLivreurs,

    ouvrirAssignation,
    fermerAssignation,
    confirmerAssignation,
    setIdLivraisonSelectionnee,
  } = useGestionLivreur(t);

  return (
    <Layout>
      <main className="gestion-livreur-page">
        <EnteteGestionLivreur
          t={t}
          chargement={chargement}
          onActualiser={actualiserLivreurs}
        />

        <CartesStatistiquesLivreur statistiques={statistiques} t={t} />

        <BarreRechercheLivreur
          recherche={recherche}
          setRecherche={setRecherche}
          t={t}
        />

        <AlerteLivreur message={messageErreur} />
        <MessageSuccesLivreur message={messageSucces} />

        {chargement ? (
          <ChargementLivreurs />
        ) : (
          <TableauLivreurs
            livreurs={livreursAffiches}
            t={t}
            onVoir={ouvrirDetailLivreur}
            onAssigner={ouvrirAssignation}
          />
        )}

        <ModaleDetailLivreur
          livreur={livreurSelectionne}
          t={t}
          onClose={fermerDetailLivreur}
        />

        <ModaleAssignationLivreur
          livreur={livreurAssignation}
          livraisons={livraisonsSansLivreur}
          idLivraisonSelectionnee={idLivraisonSelectionnee}
          setIdLivraisonSelectionnee={setIdLivraisonSelectionnee}
          chargement={chargementAssignation}
          assignationEnCours={assignationEnCours}
          t={t}
          onAssigner={confirmerAssignation}
          onClose={fermerAssignation}
        />
      </main>
    </Layout>
  );
}

export default GestionLivreur;