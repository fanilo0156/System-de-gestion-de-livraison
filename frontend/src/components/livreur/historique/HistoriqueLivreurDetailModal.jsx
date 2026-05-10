import AppIcon from "../../common/AppIcon";

import { getPriorityLabel } from "../../../utils/formatPriority";

import {
  formaterDateHeureLivreur,
} from "../../../utils/livreur/livreurLivraison.utils";

function afficherProduits(value, t) {
  if (!value) return t.unknown;

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item;

        const nom =
          item?.nom ||
          item?.nomProduit ||
          item?.name ||
          item?.produit ||
          t.unknown;

        const quantite = item?.quantite || item?.quantity;

        return quantite ? `${nom} x${quantite}` : nom;
      })
      .join(", ");
  }

  return String(value);
}

function LigneDetail({ label, value }) {
  return (
    <div className="livreur-modal-row">
      <strong>{label} :</strong>
      <span>{value || "—"}</span>
    </div>
  );
}

function HistoriqueLivreurDetailModal({ livraison, t, language, onClose }) {
  if (!livraison) return null;

  return (
    <div className="livreur-modal-overlay" onClick={onClose}>
      <section
        className="livreur-detail-modal"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="livreur-modal-header">
          <div>
            <h2>{t.detailsTitle}</h2>
            <p>#{livraison.id}</p>
          </div>

          <button
            type="button"
            className="livreur-modal-close"
            onClick={onClose}
            aria-label={t.close}
          >
            <AppIcon name="close" />
          </button>
        </div>

        <div className="livreur-modal-content">
          <LigneDetail
            label={t.deliveryName}
            value={livraison.nomLivraison || t.unknown}
          />

          <LigneDetail
            label={t.destination}
            value={livraison.destination || t.unknown}
          />

          <LigneDetail
            label={t.status}
            value={t.delivered}
          />

          <LigneDetail
            label={t.priority}
            value={`${getPriorityLabel(livraison.priorite)} (${livraison.priorite})`}
          />

          <LigneDetail
            label={t.date}
            value={formaterDateHeureLivreur(
              livraison.dateLivraison || livraison.datePrevueLivraison,
              language
            )}
          />

          <LigneDetail
            label={t.vehicleType}
            value={livraison.typeVehicule || t.unknown}
          />

          <LigneDetail
            label={t.products}
            value={afficherProduits(livraison.produits, t)}
          />

          <LigneDetail
            label={t.quantity}
            value={livraison.quantite || "—"}
          />

          <LigneDetail
            label={t.weight}
            value={livraison.poids ? `${livraison.poids}` : "—"}
          />

          <LigneDetail
            label={t.description}
            value={livraison.description || "—"}
          />
        </div>
      </section>
    </div>
  );
}

export default HistoriqueLivreurDetailModal;