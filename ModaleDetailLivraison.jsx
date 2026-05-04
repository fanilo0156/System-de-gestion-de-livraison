import AppIcon from "../common/AppIcon";

import {
  formaterDate,
  formaterDateHeure,
  obtenirLibellePriorite,
  obtenirLibelleVehicule,
  obtenirNomLivreur,
} from "../../utils/historiqueLivraison.utils";

function LigneDetail({ label, value }) {
  return (
    <div className="historique-modal-row">
      <strong>{label} :</strong>
      <span>{value || "—"}</span>
    </div>
  );
}

function ModaleDetailLivraison({ livraison, language, t, onClose }) {
  if (!livraison) return null;

  const labels = {
    modalTitle: t.modalTitle || "Détails de la livraison",
    close: t.close || "Fermer",

    deliveryName: t.deliveryName || "Nom livraison",
    destination: t.destination || "Destination",
    priority: t.priority || "Priorité",
    status: t.status || "Statut",
    plannedDate: t.plannedDate || "Date prévue",
    deliveryDate: t.deliveryDate || "Date de livraison",
    livreur: t.livreur || "Livreur",

    products: t.products || t.produits || "Produits",
    quantity: t.quantity || t.quantite || "Quantité",

    vehicleType: t.vehicleType || "Type véhicule",
    weight: t.weight || "Poids",
    description: t.description || "Description",

    delivered: t.delivered || "Livré",
    unknown: t.unknown || "Non renseigné",
    noDescription: t.noDescription || "Aucune description",
    kg: t.kg || "kg",
  };

  return (
    <div className="historique-modal-overlay" onClick={onClose}>
      <section
        className="historique-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="historique-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="historique-modal-header">
          <h2 id="historique-detail-title">{labels.modalTitle}</h2>

          <button
            type="button"
            className="historique-modal-close"
            onClick={onClose}
            aria-label={labels.close}
          >
            <AppIcon name="close" />
          </button>
        </div>

        <div className="historique-modal-content">
          <LigneDetail
            label={labels.deliveryName}
            value={livraison.nomLivraison || labels.unknown}
          />

          <LigneDetail
            label={labels.destination}
            value={livraison.destination || labels.unknown}
          />

          <LigneDetail
            label={labels.priority}
            value={`${obtenirLibellePriorite(livraison.priorite, language)}${
              livraison.priorite ? ` (${livraison.priorite})` : ""
            }`}
          />

          <LigneDetail
            label={labels.status}
            value={labels.delivered}
          />

          <LigneDetail
            label={labels.plannedDate}
            value={formaterDate(livraison.datePrevueLivraison, language)}
          />

          <LigneDetail
            label={labels.deliveryDate}
            value={formaterDateHeure(livraison.dateHeureLivraison, language)}
          />

          <LigneDetail
            label={labels.livreur}
            value={obtenirNomLivreur(livraison, labels)}
          />

          <LigneDetail
            label={labels.products}
            value={livraison.produits || labels.unknown}
          />

          <LigneDetail
            label={labels.quantity}
            value={
              livraison.quantite !== null && livraison.quantite !== undefined
                ? livraison.quantite
                : "—"
            }
          />

          <LigneDetail
            label={labels.vehicleType}
            value={obtenirLibelleVehicule(livraison.typeVehicule, labels)}
          />

          <LigneDetail
            label={labels.weight}
            value={
              livraison.poids !== null && livraison.poids !== undefined
                ? `${livraison.poids} ${labels.kg}`
                : "—"
            }
          />

          <LigneDetail
            label={labels.description}
            value={livraison.description || labels.noDescription}
          />
        </div>
      </section>
    </div>
  );
}

export default ModaleDetailLivraison;