import AppIcon from "../../common/AppIcon";

import { getPriorityLabel } from "../../../utils/formatPriority";
import { formatStatusLabel, normalizeStatus } from "../../../utils/formatStatus";

import { formaterDateMesLivraisons } from "../../../utils/livreur/mesLivraisonsLivreur.utils";

function DetailRow({ label, value }) {
  return (
    <div className="livreur-modal-row">
      <strong>{label}</strong>
      <span>{value || "—"}</span>
    </div>
  );
}

function MesLivraisonsDetailModal({ livraison, t, language, onClose }) {
  if (!livraison) return null;

  return (
    <div className="livreur-modal-overlay" onClick={onClose}>
      <section
        className="livreur-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mes-livraisons-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="livreur-modal-header">
          <div>
            <h2 id="mes-livraisons-detail-title">{t.detailsTitle}</h2>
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
          <DetailRow
            label={t.deliveryName}
            value={livraison.nomLivraison || t.unknown}
          />

          <DetailRow
            label={t.destination}
            value={livraison.destination || t.unknown}
          />

          <DetailRow
            label={t.plannedDate}
            value={formaterDateMesLivraisons(
              livraison.datePrevueLivraison,
              language
            )}
          />

          <DetailRow
            label={t.status}
            value={formatStatusLabel(livraison.statut)}
          />

          <DetailRow
            label={t.priority}
            value={`${getPriorityLabel(livraison.priorite)} (${
              livraison.priorite
            })`}
          />

          <DetailRow
            label={t.vehicleType}
            value={livraison.typeVehicule || t.unknown}
          />

          <DetailRow
            label={t.weight}
            value={livraison.poids ? `${livraison.poids} kg` : "—"}
          />

          <DetailRow
            label={t.quantity}
            value={livraison.quantite ? String(livraison.quantite) : "—"}
          />

          <DetailRow
            label={t.products}
            value={livraison.produits || t.unknown}
          />

          <DetailRow
            label={t.description}
            value={livraison.description || t.noDescription}
          />

          <div className="livreur-modal-status-line">
            <span className={`status-badge ${normalizeStatus(livraison.statut)}`}>
              {formatStatusLabel(livraison.statut)}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MesLivraisonsDetailModal;