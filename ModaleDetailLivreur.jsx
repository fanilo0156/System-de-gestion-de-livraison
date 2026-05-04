import AppIcon from "../common/AppIcon";

import {
  obtenirLibelleStatutLivreur,
  obtenirNomCompletLivreur,
} from "../../utils/gestionLivreur.utils";

function LigneDetailLivreur({ label, value }) {
  return (
    <div className="livreur-modal-row">
      <strong>{label} :</strong>
      <span>{value || "—"}</span>
    </div>
  );
}

function ModaleDetailLivreur({ livreur, t, onClose }) {
  if (!livreur) return null;

  return (
    <div className="livreur-modal-overlay" onClick={onClose}>
      <section
        className="livreur-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="livreur-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="livreur-modal-header">
          <h2 id="livreur-detail-title">{t.detailsTitle}</h2>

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
          <LigneDetailLivreur
            label={t.id}
            value={livreur.id ? `#${livreur.id}` : "—"}
          />

          <LigneDetailLivreur
            label={t.fullName}
            value={obtenirNomCompletLivreur(livreur, t)}
          />

          <LigneDetailLivreur
            label={t.name}
            value={livreur.nom || t.unknown}
          />

          <LigneDetailLivreur
            label={t.firstName}
            value={livreur.prenom || t.unknown}
          />

          <LigneDetailLivreur
            label={t.email}
            value={livreur.email || t.noEmail}
          />

          <LigneDetailLivreur
            label={t.role}
            value={livreur.role || t.livreur}
          />

          <LigneDetailLivreur
            label={t.currentStatus}
            value={obtenirLibelleStatutLivreur(livreur.disponible, t)}
          />
        </div>
      </section>
    </div>
  );
}

export default ModaleDetailLivreur;